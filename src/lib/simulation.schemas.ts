import { z } from "zod";

export const simulationMode = z.enum(["normal", "force_win", "force_loss"]);
const reason = z.string().trim().min(5).max(400);
export const simulationOrder = z.object({
  symbol: z.string().min(1).max(30), kind: z.enum(["position", "scalp"]),
  side: z.enum(["long", "short"]), margin: z.number().finite().positive().max(100000000),
  leverage: z.number().finite().min(1).max(100),
});
export const simulationControl = z.discriminatedUnion("action", [
  z.object({ action: z.literal("global"), mode: simulationMode, reason }),
  z.object({ action: z.literal("account"), userId: z.string().uuid(), mode: simulationMode.nullable(), reason }),
  z.object({ action: z.literal("override"), tradeId: z.string().uuid(), mode: simulationMode.nullable(),
    exitPrice: z.number().finite().positive().max(1000000000).nullable(),
    payout: z.number().finite().nonnegative().max(100000000).nullable(), reason }),
]).refine(d => d.action !== "override" || d.exitPrice === null || d.payout === null, "Choose either an exit price or payout");
export type SimulationControl = z.infer<typeof simulationControl>;
export type SimulationTrade = {
  id: string; user_id: string; symbol: string; kind: string; side: string; margin: number;
  leverage: number; quantity: number; entry_price: number; exit_price: number | null;
  status: string; net_pnl: number | null; payout: number | null; roi_pct: number | null;
  opened_at: string; expires_at: string | null; settled_at: string | null;
  outcome_override: string | null; exit_override: number | null; payout_override: number | null;
};