import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildContractSummary, buildPositionSummary } from "./trade-summary";

export const getTradeReceipt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const db = context.supabase;
    const [p, c] = await Promise.all([
      db.from("positions").select("*").eq("id", data.id).eq("user_id", context.userId).maybeSingle(),
      db.from("contracts").select("*").eq("id", data.id).eq("user_id", context.userId).maybeSingle(),
    ]);
    if (p.error || c.error) throw new Error("Order could not be loaded.");
    const { settlementMap } = await import("./trade-evidence.server");
    const settlement = (await settlementMap(db, context.userId, [data.id])).get(data.id) ?? null;
    const position = p.data;
    if (position?.status === "closed" && position.exit_price != null) return buildPositionSummary({
      id: position.id, symbol: position.symbol, displaySymbol: position.display_symbol, side: position.side,
      quantity: Number(position.quantity), entryPrice: Number(position.entry_price), exitPrice: Number(position.exit_price),
      leverage: Number(position.leverage), currency: position.currency, pnl: Number(position.realized_pnl), feesPaid: Number(position.fees_paid),
      openedAt: position.opened_at, closedAt: position.closed_at ?? position.opened_at, settlement,
    });
    const contract = c.data;
    if (contract?.status === "settled" && contract.exit_price != null) return buildContractSummary({
      id: contract.id, symbol: contract.symbol, displaySymbol: contract.display_symbol, direction: contract.direction as "up" | "down",
      stake: Number(contract.stake), leverage: Number(contract.leverage), feePaid: Number(contract.fee_paid), currency: contract.currency,
      entryPrice: Number(contract.entry_price), exitPrice: Number(contract.exit_price), payout: Number(contract.payout), result: contract.result as "win" | "loss" | "draw",
      openedAt: contract.opened_at, closedAt: contract.settled_at ?? contract.expires_at, settlement,
    });
    return null;
  });