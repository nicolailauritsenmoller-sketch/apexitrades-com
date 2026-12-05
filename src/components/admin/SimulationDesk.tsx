import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AdminActionConfirm } from "./AdminActionConfirm";
import { getSimulationDesk, updateSimulationControl, settleSimulationTrade } from "@/lib/simulation.functions";
import { type SimulationControl, type SimulationTrade } from "@/lib/simulation.schemas";
import { AssetIcon } from "@/lib/asset-icons";

const modes = [{ id: "normal", label: "Normal" }, { id: "force_win", label: "Force win" }, { id: "force_loss", label: "Force loss" }];
function ModeButtons({ value, inherit, disabled, onChange }: { value: string | null; inherit?: boolean; disabled: boolean; onChange: (value: string | null) => void }) {
  return <div className="flex flex-wrap gap-1">{[...(inherit ? [{ id: "", label: "Keep / inherit" }] : []), ...modes].map(m =>
    <Button key={m.id} variant={value === (m.id || null) ? "default" : "outline"} size="sm" disabled={disabled} onClick={() => onChange(m.id || null)}>{m.label}</Button>)}</div>;
}
type PendingControl = Omit<Extract<SimulationControl, { action: "global" }>, "reason"> | Omit<Extract<SimulationControl, { action: "account" }>, "reason"> | Omit<Extract<SimulationControl, { action: "override" }>, "reason">;

export function SimulationDesk() {
  const read = useServerFn(getSimulationDesk);
  const update = useServerFn(updateSimulationControl);
  const settle = useServerFn(settleSimulationTrade);
  const desk = useQuery({ queryKey: ["simulation-desk"], queryFn: () => read(), refetchInterval: 5000 });
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<PendingControl | null>(null);
  const [settling, setSettling] = useState<SimulationTrade | null>(null);
  const save = useMutation({ mutationFn: (reason: string) => {
    if (!pending) throw new Error("Select a simulation control.");
    return update({ data: { ...pending, reason } });
  }, onSuccess: () => { toast.success("Simulation outcome control saved."); void desk.refetch(); }, onError: (e: Error) => toast.error(e.message) });
  const close = useMutation({ mutationFn: () => {
    if (!settling) throw new Error("Select a simulated trade.");
    return settle({ data: { tradeId: settling.id } });
  }, onSuccess: () => { toast.success("Virtual settlement completed."); void desk.refetch(); }, onError: (e: Error) => toast.error(e.message) });
  if (desk.error) return <p role="alert" className="text-destructive">{desk.error.message}</p>;
  if (!desk.data) return <p className="text-muted-foreground">Loading simulation controls...</p>;
  const data = desk.data;
  const accounts = new Map(data.accounts.map(a => [a.user_id, a]));
  return <div className="space-y-5 border-t border-border pt-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">Simulation outcome controls</h2><p className="text-sm text-muted-foreground">Virtual USDT only. Funded wallets, withdrawals and live execution are excluded.</p></div><Button variant="outline" asChild><Link to="/simulation">Open simulation terminal</Link></Button></div>
    <section className="space-y-3"><h3 className="text-sm font-semibold">Global default trade outcome</h3><ModeButtons value={data.mode} disabled={save.isPending} onChange={mode => { if (mode) setPending({ action: "global", mode: mode as "normal" | "force_win" | "force_loss" }); }} /><p className="text-xs text-muted-foreground">Trade override, then account override, then global default. Normal uses market prices; forced scenarios use a simulated 1% margin gain or loss.</p></section>
    <section className="space-y-3"><h3 className="text-sm font-semibold">Account-level outcome control</h3><input aria-label="Search simulation accounts" placeholder="Search name or UID" value={query} onChange={e => setQuery(e.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" />
      <div className="max-h-80 overflow-y-auto divide-y divide-border">{data.profiles.filter(p => `${p.display_name} ${p.uid} ${p.id}`.toLowerCase().includes(query.toLowerCase())).map(p => <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-medium">{p.display_name ?? p.uid ?? p.id.slice(0, 8)}</p><p className="text-xs text-muted-foreground">#{p.uid ?? p.id.slice(0, 8)} - {Number(accounts.get(p.id)?.balance ?? 100000).toLocaleString()} virtual USDT</p></div><ModeButtons inherit value={accounts.get(p.id)?.outcome_mode ?? null} disabled={save.isPending} onChange={mode => setPending({ action: "account", userId: p.id, mode: mode as "normal" | "force_win" | "force_loss" | null })} /></div>)}</div>
    </section>
    <section className="space-y-3"><h3 className="text-sm font-semibold">Simulated trades and positions</h3>{!data.trades.length && <p className="text-sm text-muted-foreground">No simulated trades yet.</p>}
      <div className="divide-y divide-border">{data.trades.map(t => <div key={t.id} className="space-y-3 py-3"><div className="flex flex-wrap items-center gap-3"><AssetIcon symbol={t.symbol} size={28} /><div><p className="text-sm font-semibold">{t.symbol} - {t.side} {t.leverage}x - {t.kind}</p><p className="text-xs text-muted-foreground">{t.id.slice(0, 8)} / account {data.profiles.find(p => p.id === t.user_id)?.uid ?? t.user_id.slice(0, 8)}</p></div><span className="ml-auto text-sm">{t.status === "open" ? `${t.margin} virtual USDT margin` : `${Number(t.net_pnl).toFixed(2)} virtual USDT P&L`}</span></div>{t.status === "open" && <>
        <ModeButtons inherit value={t.outcome_override} disabled={save.isPending} onChange={mode => setPending({ action: "override", tradeId: t.id, mode: mode as "normal" | "force_win" | "force_loss" | null, exitPrice: null, payout: null })} />
        <TradeOverride trade={t} disabled={save.isPending} onSave={(exitPrice, payout) => setPending({ action: "override", tradeId: t.id, mode: null, exitPrice, payout })} />
        <Button size="sm" variant="outline" disabled={close.isPending || (t.kind === "scalp" && Date.parse(t.expires_at ?? "") > Date.now())} onClick={() => setSettling(t)}>Settle virtual trade</Button>
      </>}</div>)}</div>
    </section>
    <AdminActionConfirm open={pending !== null} title="Save simulation outcome" description="Only virtual trades are affected. Your reason remains in the private operator audit history." pending={save.isPending} destructive={false} onClose={() => setPending(null)} onConfirm={reason => save.mutateAsync(reason)} />
    <AdminActionConfirm open={settling !== null} title="Settle simulated trade" description="This releases virtual margin and records the simulated result permanently. No real funds move." pending={close.isPending} noReason destructive={false} onClose={() => setSettling(null)} onConfirm={() => close.mutateAsync()} />
  </div>;
}
function TradeOverride({ trade, disabled, onSave }: { trade: SimulationTrade; disabled: boolean; onSave: (exitPrice: number | null, payout: number | null) => void }) {
  const [type, setType] = useState("exit");
  const [value, setValue] = useState("");
  const number = Number(value);
  return <div className="flex flex-wrap items-end gap-2"><label className="text-xs">Override type<select aria-label={`Override type ${trade.id.slice(0, 8)}`} value={type} onChange={e => setType(e.target.value)} className="mt-1 block h-9 rounded-md border border-input bg-background px-2"><option value="exit">Exit price</option><option value="payout">Total virtual payout</option></select></label><label className="text-xs">{type === "exit" ? "Exit price" : "Payout (includes margin)"}<input aria-label={`Override value ${trade.id.slice(0, 8)}`} value={value} onChange={e => setValue(e.target.value)} type="number" min={type === "exit" ? "0.00000001" : "0"} step="any" className="mt-1 block h-9 w-40 rounded-md border border-input bg-background px-2" /></label><Button size="sm" variant="outline" disabled={disabled || !value || !Number.isFinite(number) || (type === "exit" ? number <= 0 : number < 0)} onClick={() => onSave(type === "exit" ? number : null, type === "payout" ? number : null)}>Apply override</Button><span className="text-xs text-muted-foreground">{trade.exit_override != null ? `Saved exit: ${trade.exit_override}` : trade.payout_override != null ? `Saved payout: ${trade.payout_override}` : "No exit / payout override"}</span></div>;
}