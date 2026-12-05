import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { TradingViewChart } from "@/components/trading/TradingViewChart";
import { AssetIcon } from "@/lib/asset-icons";
import { INSTRUMENTS, displaySymbol } from "@/lib/instruments";
import { useCandles, useQuotes } from "@/hooks/useMarket";
import { type Timeframe } from "@/lib/market-types";
import { getSimulation, openSimulationTrade, settleSimulationTrade } from "@/lib/simulation.functions";

export const Route = createFileRoute("/_authenticated/simulation")({
  head: () => ({ meta: [
    { title: "Simulation terminal - Velocity Trade" },
    { name: "description", content: "Virtual-only positions, scalp scenarios and simulated settlement history." },
    { property: "og:title", content: "Simulation terminal - Velocity Trade" },
    { property: "og:description", content: "A separate virtual trading workspace. No funded wallet movements." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: SimulationTerminal,
});
const money = (v: number | null) => v == null ? "-" : Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function SimulationTerminal() {
  const read = useServerFn(getSimulation);
  const open = useServerFn(openSimulationTrade);
  const settle = useServerFn(settleSimulationTrade);
  const [symbol, setSymbol] = useState("BTCUSDT");
  const [margin, setMargin] = useState("100");
  const [leverage, setLeverage] = useState(1);
  const [kind, setKind] = useState<"position" | "scalp">("position");
  const [timeframe, setTimeframe] = useState<Timeframe>("1m");
  const [autoError, setAutoError] = useState("");
  const inFlight = useRef(new Set<string>());
  const retryAfter = useRef(new Map<string, number>());
  const account = useQuery({ queryKey: ["simulation-account"], queryFn: () => read(), refetchInterval: 5000 });
  const { quotes } = useQuotes([symbol], 5000);
  const candles = useCandles(symbol, timeframe);
  const create = useMutation({ mutationFn: (side: "long" | "short") => open({ data: { symbol, margin: Number(margin), leverage, side, kind } }),
    onSuccess: () => { toast.success("Virtual trade opened."); void account.refetch(); }, onError: (e: Error) => toast.error(e.message) });
  const close = useMutation({ mutationFn: (tradeId: string) => settle({ data: { tradeId } }),
    onSuccess: () => { toast.success("Virtual trade settled."); void account.refetch(); }, onError: (e: Error) => toast.error(e.message) });
  useEffect(() => {
    const expired = account.data?.trades.filter(t => t.status === "open" && t.kind === "scalp" && Date.parse(t.expires_at ?? "") <= Date.now()) ?? [];
    for (const t of expired) {
      if (inFlight.current.has(t.id) || (retryAfter.current.get(t.id) ?? 0) > Date.now()) continue;
      inFlight.current.add(t.id);
      void settle({ data: { tradeId: t.id } }).then(() => { setAutoError(""); void account.refetch(); }).catch((e: Error) => {
        setAutoError(e.message); retryAfter.current.set(t.id, Date.now() + 30000);
      }).finally(() => inFlight.current.delete(t.id));
    }
  }, [account.data, settle]);
  const trades = account.data?.trades ?? [];
  const valid = Number.isFinite(Number(margin)) && Number(margin) > 0 && Number(margin) <= (account.data?.balance ?? 0);
  return <AppShell><div className="space-y-5 touch-manipulation">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-xl font-semibold">Simulation terminal</h1><p className="text-sm text-muted-foreground">Virtual USDT only - not withdrawable. Separate from funded trading.</p></div><Button variant="outline" asChild><Link to="/terminal/$symbol" params={{ symbol }}>Funded terminal</Link></Button></header>
    {account.error && <p role="alert" className="text-destructive">{account.error.message}</p>}
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="min-w-0 space-y-3"><div className="flex items-center gap-2"><AssetIcon symbol={symbol} size={28} /><select aria-label="Simulation instrument" value={symbol} onChange={e => setSymbol(e.target.value)} className="h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm">{INSTRUMENTS.filter(i => i.currency === "USDT").map(i => <option key={i.symbol} value={i.symbol}>{displaySymbol(i.symbol)}</option>)}</select></div><TradingViewChart symbol={symbol} candles={candles.data ?? []} quote={quotes[symbol]} timeframe={timeframe} onTimeframeChange={setTimeframe} isLoading={candles.isLoading} height={360} /></section>
      <section className="space-y-4 border border-border bg-card p-4 rounded-md"><div><p className="text-xs text-muted-foreground">Available virtual balance</p><p className="text-xl font-semibold tabular-nums">{account.data ? money(account.data.balance) : "-"} USDT</p></div>
        <div className="flex gap-2">{(["position", "scalp"] as const).map(k => <Button key={k} size="sm" variant={kind === k ? "default" : "outline"} onClick={() => setKind(k)}>{k === "position" ? "Position" : "Scalp - 60s"}</Button>)}</div>
        <label className="block text-sm">Margin (virtual USDT)<input aria-label="Simulation margin" type="number" min="0.00000001" step="any" value={margin} onChange={e => setMargin(e.target.value)} className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3" /></label>
        <label className="block text-sm">Leverage<select aria-label="Simulation leverage" value={leverage} onChange={e => setLeverage(Number(e.target.value))} className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3">{[1, 2, 5, 10, 20, 50, 100].map(v => <option key={v} value={v}>{v}x</option>)}</select></label>
        <div className="text-sm"><span className="text-muted-foreground">Notional </span>{money(Number(margin) * leverage)} virtual USDT</div>
        <div className="sticky bottom-20 grid grid-cols-2 gap-2 bg-card py-2"><Button disabled={!valid || create.isPending} onClick={() => create.mutate("long")}>Long</Button><Button variant="destructive" disabled={!valid || create.isPending} onClick={() => create.mutate("short")}>Short</Button></div>
      </section>
    </div>
    {autoError && <p role="status" className="text-sm text-destructive">{autoError} Automatic settlement will retry.</p>}
    <section><h2 className="mb-3 text-base font-semibold">Virtual positions and settlement history</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="border-b border-border text-left text-xs text-muted-foreground"><tr>{["Instrument", "Type / side", "Margin / notional", "Qty / leverage", "Entry / exit", "Net P&L / ROI", "Status"].map(h => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody>{trades.map(t => <tr key={t.id} className="border-b border-border"><td className="px-3 py-3"><div className="flex items-center gap-2"><AssetIcon symbol={t.symbol} size={22} />{displaySymbol(t.symbol)}</div><span className="text-xs text-muted-foreground">{t.id.slice(0, 8)}</span></td><td className="px-3 py-3">{t.kind} / {t.side}</td><td className="px-3 py-3 tabular-nums">{money(t.margin)} / {money(Number(t.margin) * Number(t.leverage))}</td><td className="px-3 py-3 tabular-nums">{Number(t.quantity).toFixed(8)} / {t.leverage}x</td><td className="px-3 py-3 tabular-nums">{money(t.entry_price)} / {money(t.exit_price)}</td><td className={`px-3 py-3 tabular-nums ${Number(t.net_pnl) > 0 ? "text-bull" : Number(t.net_pnl) < 0 ? "text-bear" : ""}`}>{money(t.net_pnl)} / {t.roi_pct == null ? "-" : `${money(t.roi_pct)}%`}</td><td className="px-3 py-3">{t.status === "settled" ? "Settled (simulated)" : t.kind === "scalp" ? `Expires ${new Date(t.expires_at ?? "").toLocaleTimeString()}` : <Button size="sm" variant="outline" disabled={close.isPending} onClick={() => close.mutate(t.id)}>Close virtual position</Button>}</td></tr>)}</tbody></table>{!trades.length && <p className="py-6 text-center text-sm text-muted-foreground">No virtual trades yet.</p>}</div></section>
  </div></AppShell>;
}