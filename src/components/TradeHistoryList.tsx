import { useEffect, useMemo, useRef, useState } from "react";
import { Clock, Search } from "lucide-react";

const PAGE = 20;
import { AssetIcon } from "@/lib/asset-icons";
import { formatMoney, formatPrice } from "@/lib/instruments";
import { TradeCloseSummary } from "@/components/TradeCloseSummary";
import {
  buildContractSummary,
  buildPositionSummary,
  type TradeSummary,
} from "@/lib/trade-summary";
import type { PositionRow } from "@/components/PositionsTable";
import type { ContractRow } from "@/lib/contracts.functions";

export type HistoryEntry = {
  key: string;
  kind: "position" | "contract";
  symbol: string;
  displaySymbol: string;
  sideLabel: string;
  isLong: boolean;
  leverage: number;
  entryPrice: number;
  exitPrice: number;
  size: number;
  currency: string;
  pnl: number;
  pnlPct: number;
  openedAt: string;
  closedAt: string;
  summary: TradeSummary;
};

function durationLabel(openedAt: string, closedAt: string) {
  const s = Math.max(0, Math.round((new Date(closedAt).getTime() - new Date(openedAt).getTime()) / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s % 60}s`;
  return `${s}s`;
}

function formatExchangeDate(dateString: string): string {
  const date = new Date(dateString);
  const datePart = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timePart = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${datePart} \u2022 ${timePart}`;
}

/** Merges closed leveraged positions and settled scalp contracts into one report list. */
export function buildHistory(positions: PositionRow[], contracts: ContractRow[]): HistoryEntry[] {
  const fromPositions = positions
    .filter((p) => p.status === "closed" && p.exitPrice != null)
    .map<HistoryEntry>((p) => {
      const pnl = p.settlement?.netPnl ?? p.realizedPnl ?? 0;
      const margin = p.settlement?.initialMargin ?? (p.entryPrice * p.quantity) / Math.max(p.leverage, 1);
      return {
        key: `pos-${p.id}`,
        kind: "position",
        symbol: p.symbol,
        displaySymbol: p.displaySymbol,
        sideLabel: p.side === "long" ? "Buy / Long" : "Sell / Short",
        isLong: p.side === "long",
        leverage: p.leverage,
        entryPrice: p.entryPrice,
        exitPrice: p.exitPrice ?? 0,
        size: margin,
        currency: p.currency,
        pnl,
        pnlPct: margin > 0 ? (pnl / margin) * 100 : 0,
        openedAt: p.openedAt,
        closedAt: p.closedAt ?? p.openedAt,
        summary: buildPositionSummary({
          id: p.id,
          symbol: p.symbol,
          displaySymbol: p.displaySymbol,
          side: p.side,
          quantity: p.quantity,
          entryPrice: p.entryPrice,
          exitPrice: p.exitPrice ?? p.entryPrice,
          leverage: p.leverage,
          currency: p.currency,
          pnl,
          feesPaid: p.feesPaid,
          settlement: p.settlement,
          openedAt: p.openedAt,
          closedAt: p.closedAt ?? p.openedAt,
        }),
      };
    });

  const fromContracts = contracts
    .filter((c) => c.status === "settled" && c.exitPrice != null)
    .map<HistoryEntry>((c) => {
      const pnl = c.settlement?.netPnl ?? (c.payout ?? 0) - c.stake - c.feePaid;
      return {
        key: `ctr-${c.id}`,
        kind: "contract",
        symbol: c.symbol,
        displaySymbol: c.displaySymbol,
        sideLabel: c.direction === "up" ? "Buy / Long" : "Sell / Short",
        isLong: c.direction === "up",
        leverage: c.leverage,
        entryPrice: c.entryPrice,
        exitPrice: c.exitPrice ?? 0,
        size: c.stake,
        currency: c.currency,
        pnl,
        pnlPct: c.stake > 0 ? (pnl / c.stake) * 100 : 0,
        openedAt: c.openedAt,
        closedAt: c.settledAt ?? c.expiresAt,
        summary: buildContractSummary({
          id: c.id,
          symbol: c.symbol,
          displaySymbol: c.displaySymbol,
          direction: c.direction,
          stake: c.stake,
          leverage: c.leverage,
          feePaid: c.feePaid,
          settlement: c.settlement,
          currency: c.currency,
          entryPrice: c.entryPrice,
          exitPrice: c.exitPrice ?? c.entryPrice,
          payout: c.payout ?? 0,
          result: (c.result ?? "draw") as "win" | "loss" | "draw",
          openedAt: c.openedAt,
          closedAt: c.settledAt ?? c.expiresAt,
        }),
      };
    });

  return [...fromPositions, ...fromContracts].sort((a, b) => (a.closedAt < b.closedAt ? 1 : -1));
}

export function TradeHistoryList({
  positions,
  contracts,
  isLoading,
  hidden = false,
}: {
  positions: PositionRow[];
  contracts: ContractRow[];
  isLoading?: boolean;
  hidden?: boolean;
}) {
  const all = useMemo(() => buildHistory(positions, contracts), [positions, contracts]);
  const [active, setActive] = useState<TradeSummary | null>(null);
  const [kind, setKind] = useState<"all" | "contract" | "position">("all");
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [limit, setLimit] = useState(PAGE);

  const entries = useMemo(() => {
    const term = q.trim().toLowerCase();
    const fromMs = from ? new Date(`${from}T00:00:00`).getTime() : -Infinity;
    const toMs = to ? new Date(`${to}T23:59:59`).getTime() : Infinity;
    return all.filter((e) => {
      if (kind !== "all" && e.kind !== kind) return false;
      if (term && !e.displaySymbol.toLowerCase().includes(term) && !e.symbol.toLowerCase().includes(term)) return false;
      const t = new Date(e.closedAt).getTime();
      return t >= fromMs && t <= toMs;
    });
  }, [all, kind, q, from, to]);

  useEffect(() => setLimit(PAGE), [kind, q, from, to]);

  const sentinel = useRef<HTMLDivElement>(null);
  const hasMore = entries.length > limit;
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore) return;
    const io = new IntersectionObserver((obs) => {
      if (obs[0]?.isIntersecting) setLimit((l) => l + PAGE);
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, limit]);

  const counts = {
    all: all.length,
    contract: all.filter((e) => e.kind === "contract").length,
    position: all.filter((e) => e.kind === "position").length,
  };
  const tabs = [
    { id: "all", label: "All" },
    { id: "contract", label: "Scalp Contracts" },
    { id: "position", label: "Margin Trades" },
  ] as const;
  const filtered = Boolean(q.trim() || from || to || kind !== "all");

  const toolbar = (
    <div className="space-y-2.5 border-b border-border/60 p-3">
      <div className="flex gap-1.5 overflow-x-auto" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={kind === t.id}
            onClick={() => setKind(t.id)}
            className={`touch-manipulation whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              kind === t.id ? "bg-foreground text-background" : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label} <span className="num opacity-70">{counts[t.id]}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[160px] flex-1">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search symbol"
            className="h-9 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-xs outline-none focus:border-primary"
          />
        </div>
        <input
          type="date"
          value={from}
          max={to || undefined}
          onChange={(e) => setFrom(e.target.value)}
          aria-label="From date"
          className="num h-9 rounded-lg border border-border bg-background px-2 text-xs outline-none focus:border-primary"
        />
        <span className="text-xs text-muted-foreground">-</span>
        <input
          type="date"
          value={to}
          min={from || undefined}
          onChange={(e) => setTo(e.target.value)}
          aria-label="To date"
          className="num h-9 rounded-lg border border-border bg-background px-2 text-xs outline-none focus:border-primary"
        />
        {filtered && (
          <button
            onClick={() => { setKind("all"); setQ(""); setFrom(""); setTo(""); }}
            className="h-9 rounded-lg px-2 text-xs font-semibold text-primary"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );

  if (!isLoading && entries.length === 0) {
    return (
      <>
        {all.length > 0 && toolbar}
        <p className="px-4 py-10 text-center text-sm text-muted-foreground">
          {all.length > 0
            ? "No trades match these filters."
            : "No closed trades yet. Executed trades appear here with a full performance report."}
        </p>
      </>
    );
  }

  return (
    <div>
      {toolbar}
    <div className="divide-y divide-border/60">
      {active && <TradeCloseSummary summary={active} onClose={() => setActive(null)} />}
      {entries.slice(0, limit).map((e) => {
        const positive = e.pnl >= 0;
        return (
          <button
            key={e.key}
            onClick={() => setActive(e.summary)}
            className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary/40"
          >
            <AssetIcon symbol={e.symbol} currency={e.symbol} size={30} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate text-sm font-semibold">{e.displaySymbol}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    e.isLong ? "bg-bull/15 text-bull" : "bg-bear/15 text-bear"
                  }`}
                >
                  {e.sideLabel}
                </span>
                {e.leverage > 1 && (
                  <span className="num rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold">
                    {e.leverage}x
                  </span>
                )}
                <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                  {e.kind === "contract" ? "Scalp contract" : "Position"}
                </span>
              </div>
              <div className="num mt-0.5 truncate text-[11px] text-muted-foreground">
                {hidden ? "•••• → •••• · ••••" : `${formatPrice(e.entryPrice, e.symbol)} → ${formatPrice(e.exitPrice, e.symbol)} · ${formatMoney(e.size, e.currency)}`} ·{" "}
                <Clock className="inline size-3 -translate-y-px" />{" "}
                {durationLabel(e.openedAt, e.closedAt)} · {formatExchangeDate(e.closedAt)}
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div
                className={`num rounded-md px-2 py-1 text-sm font-bold ${
                  positive ? "bg-bull/15 text-bull" : "bg-bear/15 text-bear"
                }`}
              >
                {hidden ? "••••" : `${positive ? "+" : "-"}${formatMoney(Math.abs(e.pnl), e.currency)}`}
              </div>
              <div className={`num text-[11px] ${positive ? "text-bull" : "text-bear"}`}>
                {hidden ? "••••" : `${positive ? "+" : "-"}${Math.abs(e.pnlPct).toFixed(2)}%`}
              </div>
            </div>
          </button>
        );
      })}
    </div>
      <div ref={sentinel} className="px-4 py-3 text-center text-[11px] text-muted-foreground">
        {hasMore ? (
          <button onClick={() => setLimit((l) => l + PAGE)} className="font-semibold text-primary">
            Load more
          </button>
        ) : (
          <span className="num">{entries.length} trades</span>
        )}
      </div>
    </div>
  );
}
