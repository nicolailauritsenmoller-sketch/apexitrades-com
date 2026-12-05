import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { simulationControl, simulationOrder, type SimulationTrade } from "./simulation.schemas";

const columns = "id,user_id,symbol,kind,side,margin,leverage,quantity,entry_price,exit_price,status,net_pnl,payout,roi_pct,opened_at,expires_at,settled_at,outcome_override,exit_override,payout_override";

export const getSimulation = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = context.supabase as any;
  const [account, trades] = await Promise.all([
    db.from("simulation_accounts").select("balance").eq("user_id", context.userId).maybeSingle(),
    db.from("simulation_trades").select(columns).eq("user_id", context.userId).order("opened_at", { ascending: false }).limit(200),
  ]);
  if (account.error || trades.error) throw new Error("Simulation could not be loaded.");
  return { balance: Number(account.data?.balance ?? 100000), trades: (trades.data ?? []) as SimulationTrade[] };
});

export const getSimulationDesk = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { assertAdmin } = await import("./desk.server");
  await assertAdmin(context);
  const db = context.supabase as any;
  const [settings, accounts, trades, profiles] = await Promise.all([
    db.from("simulation_settings").select("outcome_mode").eq("id", true).single(),
    db.from("simulation_accounts").select("user_id,balance,outcome_mode").order("created_at", { ascending: false }).limit(500),
    db.from("simulation_trades").select(columns).order("opened_at", { ascending: false }).limit(200),
    db.from("profiles").select("id,display_name,uid").order("created_at", { ascending: false }).limit(500),
  ]);
  if ([settings, accounts, trades, profiles].some(r => r.error)) throw new Error("Simulation controls could not be loaded.");
  return { mode: settings.data.outcome_mode as string, accounts: accounts.data as { user_id: string; balance: number; outcome_mode: string | null }[],
    trades: trades.data as SimulationTrade[], profiles: profiles.data as { id: string; display_name: string | null; uid: string | null }[] };
});

export const updateSimulationControl = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => simulationControl.parse(input)).handler(async ({ context, data }) => {
    const { assertAdmin, privileged } = await import("./desk.server");
    await assertAdmin(context);
    const db = await privileged();
    const { error } = await db.rpc("simulation_command", { p_actor: context.userId, p_action: data.action, p_data: data });
    if (error) throw new Error("Simulation control was not saved. Check the trade is still open and try again.");
    return { saved: true };
  });

export const openSimulationTrade = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => simulationOrder.parse(input)).handler(async ({ context, data }) => {
    const { INSTRUMENT_MAP } = await import("./instruments");
    if (!INSTRUMENT_MAP[data.symbol]) throw new Error("Unsupported simulation instrument.");
    const { fetchExecutionQuote } = await import("./market.server");
    const quote = await fetchExecutionQuote(data.symbol);
    const { privileged } = await import("./desk.server");
    const db = await privileged();
    const { data: trade, error } = await db.rpc("simulation_command", { p_actor: context.userId, p_action: "open", p_data: { ...data, quote } });
    if (error) throw new Error("Simulation order rejected. Check your virtual balance and try again.");
    return { id: String(trade.id) };
  });

export const settleSimulationTrade = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ tradeId: z.string().uuid() }).parse(input)).handler(async ({ context, data }) => {
    const { data: trade, error: readError } = await (context.supabase as any).from("simulation_trades")
      .select("id,user_id,symbol,status,kind,expires_at").eq("id", data.tradeId).maybeSingle();
    if (readError || !trade) throw new Error("Simulated trade not found.");
    if (trade.user_id !== context.userId) {
      const { assertAdmin } = await import("./desk.server"); await assertAdmin(context);
    }
    if (trade.status === "settled") return { id: trade.id };
    if (trade.kind === "scalp" && Date.parse(trade.expires_at) > Date.now()) throw new Error("Simulated scalp has not expired.");
    const { privileged } = await import("./desk.server");
    const db = await privileged();
    const { settleVirtualTrade } = await import("./simulation-settle.server");
    return settleVirtualTrade(db, context.userId, trade);
  });
