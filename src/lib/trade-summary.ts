import { formatMoney, formatPrice } from "@/lib/instruments";

export type SummarySection = { title: string; rows: [string, string][] };

export type TimelineEvent = { at: string; label: string; detail?: string };

export type TradeSummary = {
  tradeId: string;
  orderId: string;
  positionId: string;
  symbol: string;
  pair: string;
  status: "Closed" | "Canceled" | "Liquidated";
  closeReason: string;
  classification: "Winning" | "Losing" | "Break-even" | "Liquidated" | "Manual Close";
  side: string;
  currency: string;
  entryPrice: number;
  exitPrice: number;
  grossPnl: number;
  netPnl: number;
  profitPct: number;
  roiPct: number;
  reconciliationRequired: boolean;
  settledAmount: number;
  leverage: number;
  totalFees: number;
  openedAt: string;
  closedAt: string;
  /** Normalised price trajectory used by the summary chart. */
  path: number[];
  sections: SummarySection[];
  timeline: TimelineEvent[];
};

/** Authoritative settlement evidence recorded by the atomic linear engine. */
export type SettlementRecord = {
  leverage: number;
  initialMargin: number;
  quantity: number;
  notional: number;
  averageEntry: number;
  averageExit: number | null;
  openingFee: number;
  closingFee: number;
  fundingFee: number;
  adjustments: number;
  grossPnl: number | null;
  netPnl: number | null;
  roiPct: number | null;
  walletCredit: number | null;
  balanceBeforeOpen: number;
  balanceAfterOpen: number;
  balanceBeforeClose: number | null;
  balanceAfterClose: number | null;
  priceSource: string;
  closeReason: string | null;
  settledAt: string | null;
};

export function mapSettlement(row: any): SettlementRecord | null {
  if (!row) return null;
  const n = (v: unknown) => (v == null ? null : Number(v));
  return {
    leverage: Number(row.leverage), initialMargin: Number(row.initial_margin), quantity: Number(row.quantity),
    notional: Number(row.notional), averageEntry: Number(row.average_entry), averageExit: n(row.average_exit),
    openingFee: Number(row.opening_fee), closingFee: Number(row.closing_fee), fundingFee: Number(row.funding_fee),
    adjustments: Number(row.adjustments), grossPnl: n(row.gross_pnl), netPnl: n(row.net_pnl), roiPct: n(row.roi_pct),
    walletCredit: n(row.wallet_credit), balanceBeforeOpen: Number(row.balance_before_open), balanceAfterOpen: Number(row.balance_after_open),
    balanceBeforeClose: n(row.balance_before_close), balanceAfterClose: n(row.balance_after_close),
    priceSource: String(row.price_source), closeReason: row.close_reason ?? null, settledAt: row.settled_at ?? null,
  };
}

/** Linear gross P&L: quantity x (exit - entry) x direction. */
export function linearGrossPnl(quantity: number, entry: number, exit: number, isLong: boolean) {
  return quantity * (exit - entry) * (isLong ? 1 : -1);
}

/** Straight entry-to-exit path; intra-trade prices are not recorded, so none are invented. */
function buildPath(entry: number, exit: number, steps = 12) {
  return Array.from({ length: steps + 1 }, (_, i) => entry + ((exit - entry) * i) / steps);
}

function pct(n: number) {
  return `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
}

function duration(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m ${sec}s`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

function time(iso: string) {
  return new Date(iso).toLocaleString("en-US", { hour12: false });
}

type Common = {
  seed: string;
  symbol: string;
  pair: string;
  side: string;
  isLong: boolean;
  currency: string;
  marketType: string;
  openedAt: string;
  closedAt: string;
  closeReason: string;
  entryOrderType: string;
  exitOrderType: string;
  /** Values recorded on the legacy trade row, used only when no settlement evidence exists. */
  legacy: { entryPrice: number; exitPrice: number; quantity: number; margin: number; leverage: number; fees: number; netPnl: number };
  settlement?: SettlementRecord | null;
};

const NOT_RECORDED = "Not recorded";

function assemble(c: Common): TradeSummary {
  const s = c.settlement && c.settlement.averageExit != null && c.settlement.netPnl != null ? c.settlement : null;
  const entryPrice = s ? s.averageEntry : c.legacy.entryPrice;
  const exitPrice = s ? (s.averageExit as number) : c.legacy.exitPrice;
  const quantity = s ? s.quantity : c.legacy.quantity;
  const leverage = s ? s.leverage : c.legacy.leverage;
  const margin = s ? s.initialMargin : c.legacy.margin;
  const notional = s ? s.notional : entryPrice * quantity;
  const grossPnl = s ? (s.grossPnl as number) : linearGrossPnl(quantity, entryPrice, exitPrice, c.isLong);
  const totalFees = s ? s.openingFee + s.closingFee + s.fundingFee : c.legacy.fees;
  const netPnl = s ? (s.netPnl as number) : c.legacy.netPnl;
  const roi = s && s.roiPct != null ? s.roiPct : margin > 0 ? (netPnl / margin) * 100 : 0;
  const profitPct = notional > 0 ? (netPnl / notional) * 100 : 0;
  const path = buildPath(entryPrice, exitPrice);
  const holdMs = new Date(c.closedAt).getTime() - new Date(c.openedAt).getTime();
  const priceChange = exitPrice - entryPrice;
  const pricePct = entryPrice > 0 ? (priceChange / entryPrice) * 100 : 0;

  const classification: TradeSummary["classification"] =
    Math.abs(netPnl) < 1e-8 ? "Break-even" : netPnl > 0 ? "Winning" : "Losing";

  const money = (n: number) => formatMoney(n, c.currency);
  const optMoney = (n: number | null | undefined) => (n == null ? NOT_RECORDED : money(n));
  const price = (n: number) => formatPrice(n, c.symbol);
  const base = c.pair.split("/")[0] ?? "";

  const sections: SummarySection[] = [
    {
      title: "Trade status",
      rows: [
        ["Status", "Closed"],
        ["Close reason", s?.closeReason ?? c.closeReason],
        ["Settlement record", s ? "Verified linear settlement" : "Legacy record - reconciliation required"],
        ["Trade ID", c.seed],
        ["Order ID", `ORD-${c.seed.slice(0, 8).toUpperCase()}`],
        ["Position ID", `POS-${c.seed.slice(-8).toUpperCase()}`],
      ],
    },
    {
      title: "Instrument",
      rows: [
        ["Trading pair", c.pair],
        ["Market type", c.marketType],
        ["Position type", c.side],
        ["Leverage used", `${leverage}x`],
        ["Margin mode", "Isolated"],
      ],
    },
    {
      title: "Position",
      rows: [
        ["Position size", `${quantity} ${base}`.trim()],
        ["Quantity", String(quantity)],
        ["Notional value", money(notional)],
        ["Initial margin", money(margin)],
      ],
    },
    {
      title: "Entry",
      rows: [
        ["Average entry price", price(entryPrice)],
        ["Entry time", time(c.openedAt)],
        ["Entry order type", c.entryOrderType],
      ],
    },
    {
      title: "Exit",
      rows: [
        ["Average exit price", price(exitPrice)],
        ["Exit time", time(c.closedAt)],
        ["Exit order type", c.exitOrderType],
        ["Trade duration", duration(holdMs)],
      ],
    },
    {
      title: "Profit & loss",
      rows: [
        ["Gross P&L", money(grossPnl)],
        ["Net P&L", money(netPnl)],
        ["Adjustments", s ? money(s.adjustments) : NOT_RECORDED],
        ["Profit % of notional", pct(profitPct)],
        ["ROI % on margin", pct(roi)],
      ],
    },
    {
      title: "Fees",
      rows: [
        ["Opening fee", s ? money(s.openingFee) : NOT_RECORDED],
        ["Closing fee", s ? money(s.closingFee) : NOT_RECORDED],
        ["Funding fee", s ? money(s.fundingFee) : NOT_RECORDED],
        ["Total fees paid", money(totalFees)],
      ],
    },
    {
      title: "Price movement",
      rows: [
        ["Absolute price change", price(Math.abs(priceChange))],
        ["Percentage price change", pct(pricePct)],
        ["Price source", s ? s.priceSource : NOT_RECORDED],
      ],
    },
    {
      title: "Account impact",
      rows: [
        ["Balance before open", s ? money(s.balanceBeforeOpen) : NOT_RECORDED],
        ["Balance after open", s ? money(s.balanceAfterOpen) : NOT_RECORDED],
        ["Wallet credit at settlement", optMoney(s?.walletCredit)],
        ["Balance before settlement", optMoney(s?.balanceBeforeClose)],
        ["Balance after settlement", optMoney(s?.balanceAfterClose)],
        ["Wallet affected", `${c.currency} wallet`],
      ],
    },
  ];

  const timeline: TimelineEvent[] = [
    { at: time(c.openedAt), label: "Position opened", detail: `${c.side} ${quantity} @ ${price(entryPrice)}` },
    { at: time(c.closedAt), label: `Final close - ${s?.closeReason ?? c.closeReason}`, detail: `Net ${money(netPnl)}` },
  ];

  return {
    tradeId: c.seed,
    orderId: `ORD-${c.seed.slice(0, 8).toUpperCase()}`,
    positionId: `POS-${c.seed.slice(-8).toUpperCase()}`,
    symbol: c.symbol,
    pair: c.pair,
    status: "Closed",
    closeReason: s?.closeReason ?? c.closeReason,
    classification,
    side: c.side,
    currency: c.currency,
    entryPrice,
    exitPrice,
    grossPnl,
    netPnl,
    profitPct,
    roiPct: roi,
    reconciliationRequired: !s,
    settledAmount: margin,
    leverage,
    totalFees,
    openedAt: c.openedAt,
    closedAt: s?.settledAt ?? c.closedAt,
    path,
    sections,
    timeline,
  };
}

export function buildPositionSummary(args: {
  id: string;
  symbol: string;
  displaySymbol: string;
  side: string;
  quantity: number;
  entryPrice: number;
  exitPrice: number;
  leverage: number;
  currency: string;
  pnl: number;
  feesPaid?: number;
  openedAt: string;
  closedAt: string;
  settlement?: SettlementRecord | null;
}): TradeSummary {
  const notional = args.entryPrice * args.quantity;
  return assemble({
    seed: args.id,
    symbol: args.symbol,
    pair: args.displaySymbol,
    side: args.side === "long" ? "Long" : "Short",
    isLong: args.side === "long",
    currency: args.currency,
    marketType: "Linear margin",
    openedAt: args.openedAt,
    closedAt: args.closedAt,
    closeReason: "Manual Close",
    entryOrderType: "Market",
    exitOrderType: "Market",
    legacy: {
      entryPrice: args.entryPrice, exitPrice: args.exitPrice, quantity: args.quantity,
      margin: notional / Math.max(args.leverage, 1), leverage: args.leverage, fees: args.feesPaid ?? 0, netPnl: args.pnl,
    },
    settlement: args.settlement ?? null,
  });
}

export function buildContractSummary(args: {
  id: string;
  symbol: string;
  displaySymbol: string;
  direction: "up" | "down";
  stake: number;
  leverage?: number;
  feePaid?: number;
  currency: string;
  entryPrice: number;
  exitPrice: number;
  payout: number;
  result: "win" | "loss" | "draw";
  openedAt: string;
  closedAt: string;
  settlement?: SettlementRecord | null;
}): TradeSummary {
  const leverage = Math.max(args.leverage ?? 1, 1);
  const quantity = args.entryPrice > 0 ? (args.stake * leverage) / args.entryPrice : 0;
  return assemble({
    seed: args.id,
    symbol: args.symbol,
    pair: args.displaySymbol,
    side: args.direction === "up" ? "Long" : "Short",
    isLong: args.direction === "up",
    currency: args.currency,
    marketType: "Timed linear",
    openedAt: args.openedAt,
    closedAt: args.closedAt,
    closeReason: "Scheduled timed settlement",
    entryOrderType: "Market",
    exitOrderType: "Auto settlement",
    legacy: {
      entryPrice: args.entryPrice, exitPrice: args.exitPrice, quantity, margin: args.stake, leverage,
      fees: args.feePaid ?? 0, netPnl: args.payout - args.stake - (args.feePaid ?? 0),
    },
    settlement: args.settlement ?? null,
  });
}
