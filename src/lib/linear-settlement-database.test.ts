import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

// Exercises the applied linear engine SQL (0080 + 0081) against minimal stand-in tables.
const db = new PGlite();
const userId = "bcb48f8e-1f83-46e4-a492-9f63ba39c15a";
const tierId = "ce4e4ee3-68b3-4c8e-98a4-19ae6dd1c2d3";
const version = "2026-11-05T05:23:00Z";
const m80 = readFileSync("drizzle/migrations/0080_linear_trading_integrity.sql", "utf8");
const m81 = readFileSync("drizzle/migrations/0081_complete_linear_settlement_guards.sql", "utf8");
const cut = (src: string, from: string, to: string) => {
  const start = src.indexOf(from); const end = src.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error(`Migration marker missing: ${from}`);
  return src.slice(start, end);
};

beforeAll(async () => {
  await db.exec(`
    CREATE TYPE asset_class AS ENUM('crypto','stock','forex','commodity');
    CREATE TYPE trade_side AS ENUM('long','short');
    CREATE TABLE profiles(id uuid PRIMARY KEY,account_frozen boolean DEFAULT false,trading_frozen boolean DEFAULT false,margin_restricted boolean DEFAULT false);
    CREATE TABLE wallets(user_id uuid,currency text,balance numeric,PRIMARY KEY(user_id,currency));
    CREATE FUNCTION wallet_adjust(p_user uuid,p_currency text,p_delta numeric) RETURNS numeric LANGUAGE plpgsql AS $$ DECLARE b numeric; BEGIN UPDATE wallets SET balance=balance+p_delta WHERE user_id=p_user AND currency=p_currency RETURNING balance INTO b; IF b IS NULL OR b<0 THEN RAISE EXCEPTION 'Insufficient balance'; END IF; RETURN b; END $$;
    CREATE TABLE scalping_tier_rules(id uuid PRIMARY KEY,active boolean,deleted_at timestamptz,updated_at timestamptz,duration_seconds integer,roi_pct numeric,min_trade_amount numeric,max_trade_amount numeric,allowed_pairs text[],commission_pct numeric,daily_payout_cap numeric);
    CREATE TABLE contracts(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid,symbol text,display_symbol text,direction text,stake numeric,currency text,duration_seconds integer,payout_pct numeric,tier_id uuid,tier_version timestamptz,entry_price numeric,fee_paid numeric,leverage numeric,engine_version text NOT NULL DEFAULT 'legacy',status text DEFAULT 'open',opened_at timestamptz,expires_at timestamptz,protocol_fee_pct numeric,exit_price numeric,result text,payout numeric,settled_at timestamptz,outcome_override text);
    CREATE TABLE positions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid,symbol text,display_symbol text,asset_class asset_class,side trade_side,quantity numeric,entry_price numeric,leverage numeric,currency text,fees_paid numeric,engine_version text NOT NULL DEFAULT 'legacy',status text DEFAULT 'open',opened_at timestamptz DEFAULT now(),exit_price numeric,realized_pnl numeric,closed_at timestamptz);
    CREATE TABLE trade_executions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid,ref_type text,ref_id uuid,symbol text,side text,requested_qty numeric,filled_qty numeric,submitted_at timestamptz,acknowledged_at timestamptz,filled_at timestamptz,status text);`);
  await db.exec(cut(m80, "CREATE TABLE public.trade_settlements", "GRANT SELECT ON public.trade_settlements"));
  await db.exec(cut(m80, "CREATE TABLE public.execution_fills", "GRANT SELECT ON public.execution_fills"));
  await db.exec(cut(m80, "CREATE TABLE public.trade_reconciliation", "GRANT SELECT ON public.trade_reconciliation"));
  await db.exec(cut(m80, "CREATE FUNCTION public.reject_financial_evidence_mutation()", "-- Preserve tier eligibility"));
  await db.exec(cut(m80, "CREATE OR REPLACE FUNCTION public.validate_contract_tier()", "CREATE FUNCTION public.validate_execution_quote"));
  await db.exec("CREATE TRIGGER enforce_contract_tier BEFORE INSERT ON contracts FOR EACH ROW EXECUTE FUNCTION validate_contract_tier();");
  await db.exec(cut(m81, "CREATE OR REPLACE FUNCTION public.validate_execution_quote", "CREATE OR REPLACE FUNCTION public.settle_linear_trade"));
  await db.exec(cut(m80, "CREATE FUNCTION public.open_linear_trade", "CREATE FUNCTION public.settle_linear_trade"));
  await db.exec(cut(m81, "CREATE OR REPLACE FUNCTION public.settle_linear_trade", "CREATE OR REPLACE FUNCTION public.flag_trade_reconciliation"));
  await db.exec(cut(m81, "CREATE OR REPLACE FUNCTION public.flag_trade_reconciliation", "REVOKE EXECUTE ON FUNCTION public.flag_trade_reconciliation"));
}, 30000);

beforeEach(async () => {
  await db.exec(`ALTER TABLE execution_fills DISABLE TRIGGER fills_immutable; ALTER TABLE trade_settlements DISABLE TRIGGER settlements_guard;
    ALTER TABLE contracts DISABLE TRIGGER a_contract_financial_guard; ALTER TABLE positions DISABLE TRIGGER a_position_financial_guard; ALTER TABLE trade_reconciliation DISABLE TRIGGER reconciliation_immutable;
    DELETE FROM execution_fills; DELETE FROM trade_settlements; DELETE FROM trade_reconciliation; DELETE FROM contracts; DELETE FROM positions; DELETE FROM trade_executions; DELETE FROM wallets; DELETE FROM profiles; DELETE FROM scalping_tier_rules;
    ALTER TABLE execution_fills ENABLE TRIGGER fills_immutable; ALTER TABLE trade_settlements ENABLE TRIGGER settlements_guard;
    ALTER TABLE contracts ENABLE TRIGGER a_contract_financial_guard; ALTER TABLE positions ENABLE TRIGGER a_position_financial_guard; ALTER TABLE trade_reconciliation ENABLE TRIGGER reconciliation_immutable;`);
  await db.query("INSERT INTO profiles(id) VALUES($1)", [userId]);
  await db.query("INSERT INTO wallets VALUES($1,'USDT',10000)", [userId]);
  await db.query("INSERT INTO scalping_tier_rules VALUES($1,true,NULL,$2,60,0,10,100000,ARRAY[]::text[],0,NULL)", [tierId, version]);
});
afterAll(async () => { await db.close(); });

let ref = 0;
const quote = (price: number | string, at = new Date(), symbol = "COSTUSDT") =>
  JSON.stringify({ symbol, price: String(price), source: "binance_trade", reference: `binance:${symbol}:${++ref}`, observedAt: at.toISOString() });
const balance = async () => Number((await db.query<{ balance: string }>("SELECT balance FROM wallets")).rows[0]?.balance);

async function open(kind: "contract" | "position", side: "long" | "short", size: number, leverage: number, price: number, feeRate = 0) {
  const { rows } = await db.query<{ id: string }>(
    "SELECT open_linear_trade($1,$2,'COSTUSDT','COST/USDT','crypto','USDT',$3,$4,$5,$6,$7::jsonb,$8,$9) AS id",
    [userId, kind, side, size, leverage, feeRate, quote(price), kind === "contract" ? tierId : null, kind === "contract" ? version : null]);
  return rows[0]!.id;
}
/** Moves a contract's scheduled expiry into the past (test-only, through the engine's write guard). */
async function expire(id: string) {
  await db.query("SELECT set_config('app.linear_write',$1,false)", [id]);
  const { rows } = await db.query<{ expires_at: Date }>("UPDATE trade_settlements SET expires_at=now()-interval '120 seconds' WHERE trade_id=$1 RETURNING expires_at", [id]);
  await db.query("SELECT set_config('app.linear_write','',false)");
  return rows[0]!.expires_at;
}
async function settle(id: string, price: number | string, closeRate = 0, at = new Date()) {
  const { rows } = await db.query<{ r: { settled: boolean } }>("SELECT settle_linear_trade($1,$2,$3::jsonb,$4) AS r", [id, userId, quote(price, at), closeRate]);
  return rows[0]!.r;
}
const record = async (id: string) => (await db.query<Record<string, string>>("SELECT * FROM trade_settlements WHERE trade_id=$1", [id])).rows[0]!;
async function settleContract(id: string, price: number, closeRate = 0) {
  const expiry = await expire(id);
  return settle(id, price, closeRate, new Date(expiry.getTime() + 1000));
}

describe("Linear position sizing", () => {
  it("1x contract: notional = margin, quantity = notional / entry", async () => {
    const r = await record(await open("contract", "long", 5000, 1, 1000));
    expect([Number(r.initial_margin), Number(r.notional), Number(r.quantity), Number(r.leverage)]).toEqual([5000, 5000, 5, 1]);
  });
  it("2x contract: notional = margin x 2 and quantity doubles; margin stays 5,000", async () => {
    const r = await record(await open("contract", "long", 5000, 2, 1000));
    expect([Number(r.initial_margin), Number(r.notional), Number(r.quantity), Number(r.leverage)]).toEqual([5000, 10000, 10, 2]);
  });
  it("2x position: margin = notional / leverage", async () => {
    const r = await record(await open("position", "long", 4, 2, 1250));
    expect([Number(r.notional), Number(r.initial_margin)]).toEqual([5000, 2500]);
    expect(await balance()).toBe(7500);
  });
  it("rejects insufficient margin without creating a trade or moving funds", async () => {
    await db.exec("UPDATE wallets SET balance=100");
    await expect(open("contract", "long", 5000, 1, 1000)).rejects.toThrow("Insufficient margin");
    expect(await balance()).toBe(100);
    expect((await db.query("SELECT * FROM trade_settlements")).rows).toHaveLength(0);
    expect((await db.query("SELECT * FROM contracts")).rows).toHaveLength(0);
  });
});

describe("Linear P&L settlement", () => {
  it("long 1x win: gross = qty x (exit - entry), ROI = net / margin", async () => {
    const id = await open("contract", "long", 5000, 1, 1000);
    await settleContract(id, 1010);
    const r = await record(id);
    expect([Number(r.gross_pnl), Number(r.net_pnl), Number(r.roi_pct), Number(r.wallet_credit)]).toEqual([50, 50, 1, 5050]);
    expect(await balance()).toBe(10050);
  });
  it("long 2x win doubles P&L through quantity, not by multiplying again", async () => {
    const id = await open("contract", "long", 5000, 2, 1000);
    await settleContract(id, 1010);
    const r = await record(id);
    expect([Number(r.gross_pnl), Number(r.net_pnl), Number(r.roi_pct)]).toEqual([100, 100, 2]);
  });
  it("short 1x win when price falls", async () => {
    const id = await open("contract", "short", 5000, 1, 1000);
    await settleContract(id, 990);
    expect(Number((await record(id)).gross_pnl)).toBe(50);
    expect((await db.query<{ result: string }>("SELECT result FROM contracts")).rows[0]!.result).toBe("win");
  });
  it("short 2x loss when price rises", async () => {
    const id = await open("contract", "short", 5000, 2, 1000);
    await settleContract(id, 1010);
    const r = await record(id);
    expect([Number(r.gross_pnl), Number(r.roi_pct), Number(r.wallet_credit)]).toEqual([-100, -2, 4900]);
    expect(await balance()).toBe(9900);
  });
  it("COST evidence: short 4.536588 from 1,102.33 to 1,102.15 earns 0.81658584 gross, not 800", async () => {
    const id = await open("position", "short", 4.536588, 1, 1102.33);
    await settle(id, 1102.15);
    expect((await record(id)).gross_pnl).toMatch(/^0\.81658584/);
  });
  it("flat exit records a draw with zero gross P&L", async () => {
    const id = await open("contract", "long", 5000, 1, 1000);
    await settleContract(id, 1000);
    expect(Number((await record(id)).gross_pnl)).toBe(0);
    expect((await db.query<{ result: string }>("SELECT result FROM contracts")).rows[0]!.result).toBe("draw");
  });
  it("fees exceeding gross profit produce a net loss", async () => {
    const id = await open("contract", "long", 5000, 1, 1000, 0.1); // opening fee 5
    await settleContract(id, 1001, 0.1); // gross 5, closing fee 5.005
    const r = await record(id);
    expect([Number(r.gross_pnl), Number(r.opening_fee), Number(r.closing_fee), Number(r.net_pnl)]).toEqual([5, 5, 5.005, -5.005]);
    expect((await db.query<{ result: string }>("SELECT result FROM contracts")).rows[0]!.result).toBe("loss");
  });
  it("partial fills settle on the quantity-weighted average entry", async () => {
    const id = "9d7ae0a5-3b2c-4bc9-9d0b-0e7f3d1f0a01";
    await db.query(`INSERT INTO trade_settlements(trade_id,user_id,kind,product_type,symbol,currency,side,leverage,initial_margin,quantity,notional,average_entry,opening_fee,balance_before_open,balance_after_open,opened_at,price_source,price_observed_at)
      VALUES($1,$2,'position','Linear margin','COSTUSDT','USDT','long',1,306,3,306,102,0,10306,10000,now(),'binance_trade',now())`, [id, userId]);
    await db.query("INSERT INTO execution_fills(trade_id,user_id,leg,quantity,price,fee,currency,source,source_reference,observed_at) VALUES($1,$2,'entry',1,100,0,'USDT','binance_trade','f1',now()),($1,$2,'entry',2,103,0,'USDT','binance_trade','f2',now())", [id, userId]);
    await settle(id, 110);
    const r = await record(id);
    expect([Number(r.average_entry), Number(r.gross_pnl), Number(r.wallet_credit)]).toEqual([102, 24, 330]);
  });
  it("loss beyond isolated margin is held for reconciliation, not clamped", async () => {
    const id = await open("contract", "short", 1000, 10, 1000);
    await expect(settleContract(id, 1200)).rejects.toThrow("liquidation reconciliation");
    expect((await record(id)).status).toBe("open");
  });
});

describe("Automatic settlement safeguards", () => {
  it("settles an expired contract only with a trade printed within 60s after expiry", async () => {
    const id = await open("contract", "long", 5000, 1, 1000);
    const expiry = await expire(id);
    await expect(settle(id, 1010, 0, new Date(expiry.getTime() - 5000))).rejects.toThrow("Expiry execution price unavailable");
    await expect(settle(id, 1010, 0, new Date(expiry.getTime() + 61000))).rejects.toThrow("Expiry execution price unavailable");
    expect((await settle(id, 1010, 0, new Date(expiry.getTime() + 2000))).settled).toBe(true);
    expect((await record(id)).close_reason).toBe("Scheduled timed settlement");
  });
  it("refuses to settle before scheduled expiry", async () => {
    const id = await open("contract", "long", 5000, 1, 1000);
    await expect(settle(id, 1010)).rejects.toThrow("has not expired");
  });
  it("rejects stale provider prices", async () => {
    const id = await open("position", "long", 1, 1, 1000);
    await expect(settle(id, 1010, 0, new Date(Date.now() - 120000))).rejects.toThrow("Fresh verifiable execution price required");
  });
  it("duplicate settlement credits the wallet once and records one exit fill", async () => {
    const id = await open("contract", "long", 5000, 1, 1000);
    const expiry = await expire(id);
    const at = new Date(expiry.getTime() + 1000);
    const [a, b] = await Promise.all([settle(id, 1010, 0, at), settle(id, 1020, 0, at)]);
    expect([a.settled, b.settled].filter(Boolean)).toHaveLength(1);
    expect(await balance()).toBe(10050);
    expect((await db.query("SELECT * FROM execution_fills WHERE leg='exit'")).rows).toHaveLength(1);
  });
  it("flags an expired contract for reconciliation once", async () => {
    const id = await open("contract", "long", 5000, 1, 1000);
    await expire(id);
    await db.exec("ALTER TABLE contracts DISABLE TRIGGER a_contract_financial_guard");
    await db.query("UPDATE contracts SET expires_at=now()-interval '30 seconds' WHERE id=$1", [id]);
    await db.exec("ALTER TABLE contracts ENABLE TRIGGER a_contract_financial_guard");
    await db.query("SELECT flag_trade_reconciliation($1,$2)", [id, userId]);
    await db.query("SELECT flag_trade_reconciliation($1,$2)", [id, userId]);
    expect((await db.query("SELECT * FROM trade_reconciliation")).rows).toHaveLength(1);
  });
});

describe("Wallet reconciliation and immutability", () => {
  it("wallet change equals net P&L, and recorded balances chain open to close", async () => {
    const id = await open("contract", "short", 2000, 2, 500, 0.05);
    await settleContract(id, 495, 0.05);
    const r = await record(id);
    expect(Number(r.balance_after_open)).toBe(Number(r.balance_before_open) - Number(r.initial_margin) - Number(r.opening_fee));
    expect(Number(r.balance_after_close)).toBe(Number(r.balance_before_close) + Number(r.wallet_credit));
    expect(await balance()).toBeCloseTo(10000 + Number(r.net_pnl), 8);
  });
  it("blocks rewriting a settled trade or its fills", async () => {
    const id = await open("contract", "long", 5000, 1, 1000);
    await settleContract(id, 1010);
    await expect(db.query("UPDATE contracts SET payout=9999 WHERE id=$1", [id])).rejects.toThrow("historical records cannot be rewritten");
    await expect(db.query("UPDATE execution_fills SET price=1 WHERE trade_id=$1", [id])).rejects.toThrow("immutable");
    await expect(db.query("UPDATE trade_settlements SET net_pnl=1 WHERE trade_id=$1", [id])).rejects.toThrow("immutable");
  });
});
