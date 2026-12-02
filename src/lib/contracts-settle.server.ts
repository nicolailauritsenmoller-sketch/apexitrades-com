import { fetchExecutionQuote } from "./market.server";
import { settlementMap } from "./trade-evidence.server";

export async function readContractSettlement(db: any, userId: string, contract: any) {
  const settlement = (await settlementMap(db, userId, [contract.id])).get(contract.id);
  if (!settlement || settlement.averageExit == null || settlement.netPnl == null || settlement.walletCredit == null) {
    throw new Error("Priced settlement evidence missing; reconciliation required.");
  }
  return {
    result: (settlement.netPnl > 0 ? "win" : settlement.netPnl < 0 ? "loss" : "draw") as "win" | "loss" | "draw",
    exitPrice: settlement.averageExit, payout: settlement.walletCredit, currency: contract.currency as string,
    settlement, settledAt: settlement.settledAt,
  };
}

/**
 * Settles one expired timed contract through the atomic linear engine:
 * P&L = quantity x (exit - entry) x direction, minus recorded fees.
 * Payouts are never caller-calculated.
 */
export async function settleContractRow(_supabase: any, db: any, userId: string, contract: any) {
  try {
  if (contract.engine_version !== "linear_v1") throw new Error("Legacy execution evidence missing; reconciliation required.");
  const quote = await fetchExecutionQuote(contract.symbol, contract.expires_at);
  const { resolveFeeRate } = await import("./vip-fees.server");
  const closeRate = await resolveFeeRate(db, userId, "scalp", "taker");
  const { error } = await db.rpc("settle_linear_trade", {
    p_id: contract.id, p_user: userId, p_quote: quote, p_close_rate: closeRate,
  });
  if (error) throw new Error(error.message);
  return await readContractSettlement(_supabase, userId, contract);
  } catch (error) {
    if (Date.parse(contract.expires_at) <= Date.now()) {
      const { error: reviewError } = await db.rpc("flag_trade_reconciliation", { p_id: contract.id, p_user: userId });
      if (reviewError) console.error("Trade reconciliation flag failed", contract.id);
    }
    throw error;
  }
}
