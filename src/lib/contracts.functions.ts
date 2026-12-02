import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { validateScalpingOrder, SCALPING_RULE_COLUMNS } from "./scalping-rules";

const placeInput = z.object({
  symbol: z.string().max(20),
  direction: z.enum(["up", "down"]),
  stake: z.number().positive().max(100_000_000),
  durationSeconds: z.number().int().positive(),
  tierId: z.string().uuid(),
  tierVersion: z.string().datetime({ offset: true }),
  leverage: z.union([z.literal(1), z.literal(2), z.literal(5), z.literal(10)]).default(1),
});

const settleInput = z.object({ id: z.string().uuid() });

export const getContracts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // Server-side sweep: settle any contract that expired while the user was away.
    const { data: expired } = await context.supabase
      .from("contracts")
      .select("*")
      .eq("user_id", context.userId)
      .eq("status", "open")
      .eq("engine_version", "linear_v1")
      .lt("expires_at", new Date(Date.now() - 5000).toISOString())
      .limit(20);
    if (expired && expired.length > 0) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { settleContractRow } = await import("./contracts-settle.server");
      for (const c of expired) {
        try {
          await settleContractRow(context.supabase, supabaseAdmin, context.userId, c);
        } catch {
          /* already settled concurrently */
        }
      }
    }

    const { data, error } = await context.supabase
      .from("contracts")
      .select("*")
      .eq("user_id", context.userId)
      .order("opened_at", { ascending: false })
      .limit(60);

    if (error) throw new Error("Contracts could not be loaded.");
    const { settlementMap } = await import("./trade-evidence.server");
    const evidence = await settlementMap(context.supabase, context.userId, (data ?? []).map(c => c.id));
    const { data: reconciliation, error: reviewError } = await context.supabase.from("trade_reconciliation").select("trade_id").eq("user_id", context.userId);
    if (reviewError) throw new Error("Reconciliation status could not be loaded.");
    const reviewIds = new Set((reconciliation ?? []).map(r => r.trade_id));
    return (data ?? []).map((c) => ({
      settlement: evidence.get(c.id) ?? null,
      reconciliationRequired: reviewIds.has(c.id),
      feePaid: Number(c.fee_paid),
      id: c.id,
      symbol: c.symbol,
      displaySymbol: c.display_symbol,
      direction: c.direction as "up" | "down",
      stake: Number(c.stake),
      currency: c.currency,
      durationSeconds: c.duration_seconds,
      payoutPct: Number(c.payout_pct),
      leverage: Number(c.leverage),
      entryPrice: Number(c.entry_price),
      exitPrice: c.exit_price == null ? null : Number(c.exit_price),
      status: c.status as "open" | "settled",
      result: c.result as "win" | "loss" | "draw" | null,
      payout: c.payout == null ? null : Number(c.payout),
      openedAt: c.opened_at,
      expiresAt: c.expires_at,
      settledAt: c.settled_at,
    }));
  });

export type ContractRow = Awaited<ReturnType<typeof getContracts>>[number];

export const placeContract = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => placeInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { INSTRUMENT_MAP, displaySymbol } = await import("./instruments");
    const { CONTRACT_CURRENCY } = await import("./contract-tiers");
    const { fetchExecutionQuote } = await import("./market.server");
    // Financial writes bypass the caller's token: clients have no write access
    // to wallets/contracts, so every value here is derived server-side.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;

    const inst = INSTRUMENT_MAP[data.symbol];
    if (!inst) throw new Error("Unknown instrument.");

    const { assertAccountUsable } = await import("./account-status.functions");
    const guard = await assertAccountUsable(supabase, userId);
    if (guard.tradingFrozen) {
      throw new Error("Trading is frozen on this account. Contact support.");
    }
    if (guard.verificationRequired) {
      throw new Error("Additional verification is required before trading. Complete verification in your profile.");
    }

    const { assertTradingAllowed } = await import("./risk-controls.server");
    await assertTradingAllowed(data.leverage, userId);

    const tierResult = await supabase.from("scalping_tier_rules")
      .select(SCALPING_RULE_COLUMNS)
      .eq("id", data.tierId).maybeSingle();
    if (tierResult.error) throw new Error("Unable to load current trading terms.");
    const tier = validateScalpingOrder(tierResult.data, data);

    const { resolveFeeRate } = await import("./vip-fees.server");
    const feeRate = await resolveFeeRate(db, userId, "scalp", "taker");
    const quote = await fetchExecutionQuote(inst.symbol);
    // Margin = stake; notional = stake x leverage; quantity = notional / entry fill.
    const { data: id, error } = await db.rpc("open_linear_trade", {
      p_user: userId, p_kind: "contract", p_symbol: inst.symbol, p_display: displaySymbol(inst.symbol),
      p_asset: inst.assetClass, p_currency: CONTRACT_CURRENCY, p_side: data.direction === "up" ? "long" : "short",
      p_size: data.stake, p_leverage: data.leverage, p_fee_rate: feeRate, p_quote: quote,
      p_tier: tier.id, p_version: tier.updated_at,
    });
    if (error) throw new Error(error.message);
    const { data: contract } = await db.from("contracts").select("expires_at").eq("id", id).maybeSingle();

    return {
      id: id as string,
      entryPrice: quote.price,
      expiresAt: contract?.expires_at as string,
      expectedProfit: null as number | null,
      leverage: data.leverage,
      currency: CONTRACT_CURRENCY,
    };
  });

export const settleContract = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => settleInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;

    const { data: contract } = await supabase
      .from("contracts")
      .select("*")
      .eq("id", data.id)
      .eq("user_id", userId)
      .maybeSingle();

    if (!contract) throw new Error("Contract not found.");
    if (contract.status === "settled") {
      const { readContractSettlement } = await import("./contracts-settle.server");
      return readContractSettlement(supabase, userId, contract);
    }
    const remaining = new Date(contract.expires_at).getTime() - Date.now();
    if (remaining > 5000) {
      throw new Error("Contract has not expired yet.");
    }
    // Absorb small client/server clock drift: wait out the last moments server-side
    // so the client never has to re-poll.
    if (remaining > 0) await new Promise((r) => setTimeout(r, remaining));

    const { settleContractRow } = await import("./contracts-settle.server");
    return settleContractRow(supabase, db, userId, contract);
  });
