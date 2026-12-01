import { fetchExecutionQuote } from "./market.server";

/**
 * Settles one expired timed contract through the atomic linear engine:
 * P&L = quantity x (exit - entry) x direction, minus recorded fees.
 * Payouts are never caller-calculated.
 */
export async function settleContractRow(_supabase: any, db: any, userId: string, contract: any) {
  const quote = await fetchExecutionQuote(contract.symbol);
  const { resolveFeeRate } = await import("./vip-fees.server");
  const closeRate = await resolveFeeRate(db, userId, "scalp", "taker");
  const { error } = await db.rpc("settle_linear_trade", {
    p_id: contract.id, p_user: userId, p_quote: quote, p_close_rate: closeRate,
  });
  if (error) throw new Error(error.message);
  const { data: row } = await db.from("contracts").select("result, exit_price, payout, currency").eq("id", contract.id).maybeSingle();
  return {
    result: (row?.result ?? "draw") as "win" | "loss" | "draw",
    exitPrice: Number(row?.exit_price ?? quote.price),
    payout: Number(row?.payout ?? 0),
    currency: (row?.currency ?? contract.currency) as string,
  };
}
