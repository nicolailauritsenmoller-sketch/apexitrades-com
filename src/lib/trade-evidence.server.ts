import { mapSettlement } from "./trade-summary";

/** Queries remain caller-scoped; receipts never use privileged reads. */
export async function settlementMap(db: any, userId: string, ids: string[]) {
  if (!ids.length) return new Map<string, ReturnType<typeof mapSettlement>>();
  const { data, error } = await db.from("trade_settlements").select("*").eq("user_id", userId).in("trade_id", ids);
  if (error) throw new Error("Settlement evidence could not be loaded.");
  return new Map<string, ReturnType<typeof mapSettlement>>((data ?? []).map((row: any) => [row.trade_id, mapSettlement(row)]));
}