import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const db = new PGlite();
const user = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const admin = "33333333-3333-4333-8333-333333333333";
const quote = (price = 100) => ({ symbol: "BTCUSDT", price, source: "binance_trade", reference: "binance:test:1", observedAt: new Date().toISOString() });
const command = async (actor: string, action: string, data: unknown) => {
  const result = await db.query<{ result: any }>("select simulation_command($1,$2,$3::jsonb) result", [actor, action, JSON.stringify(data)]);
  const row = result.rows[0]; if (!row) throw new Error("Missing RPC result"); return row.result;
};
const open = (side = "long", leverage = 1, kind = "position") => command(user, "open", { symbol: "BTCUSDT", side, leverage, margin: 100, kind, quote: quote() });
const control = (action: string, data: object) => command(admin, action, { ...data, reason: "Simulation regression check" });
const balance = async () => Number((await db.query<{ balance: string }>("select balance from simulation_accounts where user_id=$1", [user])).rows[0]?.balance);

beforeAll(async () => {
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE SCHEMA auth; CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT null::uuid $$;
    CREATE TYPE app_role AS ENUM ('admin','user'); CREATE TYPE outcome_mode AS ENUM ('normal','force_win','force_loss');
    CREATE TABLE profiles(id uuid PRIMARY KEY); CREATE TABLE user_roles(user_id uuid,role app_role);
    CREATE FUNCTION has_role(uuid,app_role) RETURNS boolean LANGUAGE sql AS $$ SELECT EXISTS(SELECT 1 FROM user_roles WHERE user_id=$1 AND role=$2) $$;
    CREATE TABLE admin_audit_logs(actor_id uuid,action text,target_user_id uuid,details jsonb);
    CREATE TABLE wallets(user_id uuid,balance numeric); CREATE TABLE transactions(id uuid,amount numeric);
    INSERT INTO profiles VALUES('${user}'),('${other}'),('${admin}'); INSERT INTO user_roles VALUES('${admin}','admin');
    INSERT INTO wallets VALUES('${user}',1234);`);
  await db.exec(readFileSync("drizzle/migrations/0082_isolated_simulated_trade_outcomes.sql", "utf8"));
  await db.exec(readFileSync("drizzle/migrations/0083_simulation_evidence_guards.sql", "utf8"));
  await db.exec(readFileSync("drizzle/migrations/0084_repair_simulation_expiry_interval.sql", "utf8"));
}, 30000);
beforeEach(async () => {
  await db.exec("TRUNCATE simulation_trades,simulation_accounts,admin_audit_logs; UPDATE simulation_settings SET outcome_mode='normal';");
});
afterAll(() => db.close());

describe("isolated virtual settlement", () => {
  for (const side of ["long", "short"]) for (const leverage of [1, 2]) {
    it(`${side} ${leverage}x sizes margin, notional and executed quantity separately`, async () => {
      const trade = await open(side, leverage);
      expect(Number(trade.margin)).toBe(100); expect(Number(trade.quantity)).toBe(leverage);
      expect(await balance()).toBe(99900);
    });
    it(`${side} ${leverage}x normal settlement uses market quantity exactly once`, async () => {
      const trade = await open(side, leverage);
      const settled = await command(user, "settle", { tradeId: trade.id, quote: quote(110) });
      const expected = side === "long" ? 10 * leverage : -10 * leverage;
      expect(Number(settled.net_pnl)).toBe(expected); expect(Number(settled.roi_pct)).toBe(expected);
      expect(await balance()).toBe(100000 + expected);
    });
  }
  it("inherits global forced win only for virtual trades", async () => {
    await control("global", { mode: "force_win" }); const t = await open();
    const r = await command(user, "settle", { tradeId: t.id });
    expect(Number(r.net_pnl)).toBe(1); expect(r.applied_source).toBe("global"); expect(await balance()).toBe(100001);
    expect((await db.query<{ balance: string }>("select balance from wallets")).rows[0]?.balance).toBe("1234");
    expect((await db.query("select * from transactions")).rows).toHaveLength(0);
  });
  it("account forced loss overrides global win", async () => {
    await control("global", { mode: "force_win" }); await control("account", { userId: user, mode: "force_loss" });
    const t = await open(); const r = await command(user, "settle", { tradeId: t.id });
    expect(Number(r.net_pnl)).toBe(-1); expect(r.applied_source).toBe("account");
  });
  it("trade forced win overrides account loss and global loss", async () => {
    await control("global", { mode: "force_loss" }); await control("account", { userId: user, mode: "force_loss" });
    const t = await open(); await control("override", { tradeId: t.id, mode: "force_win" });
    const r = await command(user, "settle", { tradeId: t.id }); expect(Number(r.net_pnl)).toBe(1); expect(r.applied_source).toBe("trade");
  });
  it("explicit trade Normal bypasses forced account/global settings", async () => {
    await control("global", { mode: "force_win" }); await control("account", { userId: user, mode: "force_loss" });
    const t = await open(); await control("override", { tradeId: t.id, mode: "normal" });
    const r = await command(user, "settle", { tradeId: t.id, quote: quote(100) }); expect(Number(r.net_pnl)).toBe(0); expect(r.applied_source).toBe("trade");
  });
  it("account Normal is explicit; resetting it restores inheritance", async () => {
    await control("global", { mode: "force_loss" }); await control("account", { userId: user, mode: "normal" });
    const t = await open(); const normal = await command(user, "settle", { tradeId: t.id, quote: quote(105) }); expect(Number(normal.net_pnl)).toBe(5);
    await control("account", { userId: user, mode: null }); const second = await open();
    const inherited = await command(user, "settle", { tradeId: second.id }); expect(Number(inherited.net_pnl)).toBe(-1);
  });
  it("Keep resets a trade override instead of forcing Normal", async () => {
    await control("global", { mode: "force_win" }); const t = await open();
    await control("override", { tradeId: t.id, mode: "force_loss" }); await control("override", { tradeId: t.id, mode: null });
    expect(Number((await command(user, "settle", { tradeId: t.id })).net_pnl)).toBe(1);
  });
  it("exit override calculates actual simulated quantity P&L", async () => {
    const t = await open("short", 2); await control("override", { tradeId: t.id, exitPrice: 90 });
    const r = await command(user, "settle", { tradeId: t.id }); expect(Number(r.net_pnl)).toBe(20); expect(Number(r.payout)).toBe(120); expect(r.applied_source).toBe("trade_exit");
  });
  it("payout override includes margin and persists coherent P&L and exit", async () => {
    const t = await open(); await control("override", { tradeId: t.id, payout: 125 });
    const r = await command(user, "settle", { tradeId: t.id }); expect(Number(r.net_pnl)).toBe(25); expect(Number(r.exit_price)).toBe(125); expect(Number(r.roi_pct)).toBe(25);
  });
  it("rejects conflicting exit and payout overrides", async () => {
    const t = await open(); await expect(control("override", { tradeId: t.id, exitPrice: 110, payout: 120 })).rejects.toThrow("Choose either");
  });
  it("caps losses at virtual margin and preserves liquidation evidence", async () => {
    const t = await open("short", 2); const r = await command(user, "settle", { tradeId: t.id, quote: quote(500) });
    expect(Number(r.net_pnl)).toBe(-100); expect(Number(r.payout)).toBe(0); expect(Number(r.exit_price)).toBe(150); expect(await balance()).toBe(99900);
  });
  it("duplicate settlement returns the original record without duplicate virtual credits or audit", async () => {
    const t = await open(); const first = await command(user, "settle", { tradeId: t.id, quote: quote(110) });
    const second = await command(user, "settle", { tradeId: t.id, quote: quote(120) });
    expect(second).toEqual(first); expect(await balance()).toBe(100010);
    expect((await db.query("select * from admin_audit_logs where action='simulation.settle'")).rows).toHaveLength(1);
  });
  it("settled evidence cannot be changed or deleted", async () => {
    const t = await open(); await command(user, "settle", { tradeId: t.id, quote: quote() });
    await expect(db.query("update simulation_trades set net_pnl=999 where id=$1", [t.id])).rejects.toThrow("immutable");
    await expect(db.query("delete from simulation_trades where id=$1", [t.id])).rejects.toThrow("cannot be deleted");
  });
  it("rejects insufficient virtual funds atomically", async () => {
    await expect(command(user, "open", { symbol: "BTCUSDT", side: "long", leverage: 1, margin: 100001, kind: "position", quote: quote() })).rejects.toThrow("Insufficient virtual balance");
    expect((await db.query("select * from simulation_trades")).rows).toHaveLength(0);
  });
  it("rejects missing timestamp evidence on open", async () => {
    await expect(command(user, "open", { symbol: "BTCUSDT", side: "long", leverage: 1, margin: 100, kind: "position", quote: { symbol: "BTCUSDT", price: 100, reference: "ref" } })).rejects.toThrow("Verifiable simulation quote");
  });
  it("rejects stale quotes on normal settlement without releasing margin", async () => {
    const t = await open(); await expect(command(user, "settle", { tradeId: t.id, quote: { ...quote(), observedAt: "2020-01-01T00:00:00Z" } })).rejects.toThrow("Fresh simulation market quote"); expect(await balance()).toBe(99900);
  });
  it("scalps cannot settle early and expired scalps reconcile virtual balances", async () => {
    const t = await open("long", 1, "scalp"); await expect(command(user, "settle", { tradeId: t.id, quote: quote() })).rejects.toThrow("has not expired");
    await db.query("update simulation_trades set expires_at=now()-interval '1 second' where id=$1", [t.id]);
    const r = await command(user, "settle", { tradeId: t.id, quote: quote(102) }); expect(Number(r.net_pnl)).toBe(2); expect(await balance()).toBe(100002);
  });
  it("customer cannot alter any global, account or trade outcome", async () => {
    for (const action of ["global", "account", "override"]) await expect(command(user, action, { mode: "force_win", userId: user })).rejects.toThrow("Administrator access required");
  });
  it("customer cannot settle another customer's virtual position", async () => {
    const t = await open(); await expect(command(other, "settle", { tradeId: t.id, quote: quote() })).rejects.toThrow("Forbidden");
  });
  it("audit reason is mandatory and stays in private audit records", async () => {
    await expect(command(admin, "global", { mode: "force_win", reason: "no" })).rejects.toThrow("Audit reason");
    await control("global", { mode: "force_win" });
    const audit = (await db.query<{ details: any }>("select details from admin_audit_logs")).rows[0];
    expect(audit?.details.reason).toBe("Simulation regression check");
    expect((await db.query("select * from simulation_settings")).rows[0]).not.toHaveProperty("reason");
  });
  it("authenticated users cannot invoke the service-only simulation RPC", async () => {
    const r = await db.query<{ allowed: boolean }>("select has_function_privilege('authenticated','simulation_command(uuid,text,jsonb)','execute') allowed");
    expect(r.rows[0]?.allowed).toBe(false);
  });
});
