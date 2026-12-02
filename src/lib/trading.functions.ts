import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const openInput = z.object({
  symbol: z.string().max(20),
  side: z.enum(["long", "short"]),
  quantity: z.number().positive().max(1_000_000),
  leverage: z.number().min(1).max(100),
});

const closeInput = z.object({ id: z.string().uuid() });

export const getPortfolio = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [profile, wallets, positions] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("wallets").select("*").eq("user_id", userId).order("currency"),
      supabase
        .from("positions")
        .select("*")
        .eq("user_id", userId)
        .order("opened_at", { ascending: false })
        .limit(100),
    ]);

    if (positions.error || wallets.error || profile.error) throw new Error("Portfolio could not be loaded.");
    const { settlementMap } = await import("./trade-evidence.server");
    const evidence = await settlementMap(supabase, userId, (positions.data ?? []).map(p => p.id));
    return {
      profile: profile.data,
      wallets: (wallets.data ?? []).map((w) => ({
        currency: w.currency,
        balance: Number(w.balance),
      })),
      positions: (positions.data ?? []).map((p) => ({
        id: p.id,
        symbol: p.symbol,
        displaySymbol: p.display_symbol,
        assetClass: p.asset_class,
        side: p.side,
        settlement: evidence.get(p.id) ?? null,
        feesPaid: Number(p.fees_paid),
        quantity: Number(p.quantity),
        entryPrice: Number(p.entry_price),
        exitPrice: p.exit_price == null ? null : Number(p.exit_price),
        leverage: Number(p.leverage),
        currency: p.currency,
        status: p.status,
        realizedPnl: p.realized_pnl == null ? null : Number(p.realized_pnl),
        openedAt: p.opened_at,
        closedAt: p.closed_at,
      })),
    };
  });

export const openPosition = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => openInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { INSTRUMENT_MAP, displaySymbol } = await import("./instruments");
    const { fetchExecutionQuote } = await import("./market.server");
    // Clients cannot write wallets/positions directly; all values are derived here.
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
    if (guard.marginRestricted && data.leverage > 1) {
      throw new Error("Margin trading is restricted on this account. Use 1× leverage.");
    }

    const { assertTradingAllowed } = await import("./risk-controls.server");
    await assertTradingAllowed(data.leverage, userId);

    const quote = await fetchExecutionQuote(inst.symbol);
    const { resolveFeeRate, productFor } = await import("./vip-fees.server");
    const feeRate = await resolveFeeRate(db, userId, productFor(inst.assetClass, data.leverage), "taker");
    // Atomic engine: locks the wallet, debits margin + opening fee, records the priced entry fill.
    const { data: id, error } = await db.rpc("open_linear_trade", {
      p_user: userId, p_kind: "position", p_symbol: inst.symbol, p_display: displaySymbol(inst.symbol),
      p_asset: inst.assetClass, p_currency: inst.currency, p_side: data.side, p_size: data.quantity,
      p_leverage: data.leverage, p_fee_rate: feeRate, p_quote: quote,
    });
    if (error) throw new Error(error.message);
    const margin = (quote.price * data.quantity) / data.leverage;
    return { id: id as string, entryPrice: quote.price, margin, currency: inst.currency };
  });

export const closePosition = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => closeInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { fetchExecutionQuote } = await import("./market.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;

    const { data: position } = await supabase
      .from("positions")
      .select("*")
      .eq("id", data.id)
      .eq("user_id", userId)
      .maybeSingle();

    if (!position) throw new Error("Position not found.");
    if (position.status !== "closed") {

    const quote = await fetchExecutionQuote(position.symbol);
    const { resolveFeeRate, productFor } = await import("./vip-fees.server");
    const closeRate = await resolveFeeRate(db, userId, productFor(position.asset_class, Number(position.leverage)), "taker");
    const { data: r, error } = await db.rpc("settle_linear_trade", {
      p_id: position.id, p_user: userId, p_quote: quote, p_close_rate: closeRate,
    });
    if (error) throw new Error(error.message);
    }
    const { settlementMap } = await import("./trade-evidence.server");
    const settlement = (await settlementMap(supabase, userId, [position.id])).get(position.id);
    if (!settlement || settlement.netPnl == null || settlement.averageExit == null) throw new Error("Settlement evidence unavailable; reconciliation required.");
    return { exitPrice: settlement.averageExit, pnl: settlement.netPnl, currency: position.currency, settlement, closedAt: settlement.settledAt };
  });

export const getWatchlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("watchlist")
      .select("symbol")
      .eq("user_id", context.userId);
    return (data ?? []).map((r) => r.symbol);
  });

export const toggleWatchlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ symbol: z.string().max(20) }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: existing } = await supabase
      .from("watchlist")
      .select("id")
      .eq("user_id", userId)
      .eq("symbol", data.symbol)
      .maybeSingle();

    if (existing) {
      await supabase.from("watchlist").delete().eq("id", existing.id);
      return { watching: false };
    }
    await supabase.from("watchlist").insert({ user_id: userId, symbol: data.symbol });
    return { watching: true };
  });
