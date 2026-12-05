import { fetchExecutionQuote } from "./market.server";

/** Only the isolated simulation RPC is reachable from this helper. */
export async function settleVirtualTrade(db: any, actorId: string, trade: { id: string; symbol: string }) {
  let quote = null;
  try { quote = await fetchExecutionQuote(trade.symbol); } catch { /* Explicit scenarios need no fabricated market quote. */ }
  const { data, error } = await db.rpc("simulation_command", { p_actor: actorId, p_action: "settle", p_data: { tradeId: trade.id, quote } });
  if (error) throw new Error("Simulation settlement unavailable. A fresh market quote is required for Normal execution.");
  return { id: String(data.id) };
}