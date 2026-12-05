CREATE OR REPLACE FUNCTION public.guard_simulation_trade() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE q jsonb; observed timestamptz; pnl numeric; px numeric;
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Simulated trade evidence cannot be deleted'; END IF;
 IF TG_OP='UPDATE' AND OLD.status='settled' THEN RAISE EXCEPTION 'Settled simulation evidence is immutable'; END IF;
 IF TG_OP='INSERT' THEN q:=NEW.market_entry;
 ELSIF NEW.status='settled' AND NEW.applied_mode='normal' AND NEW.applied_source NOT IN ('trade_exit','trade_payout') THEN q:=NEW.market_exit;
 END IF;
 IF TG_OP='INSERT' OR (NEW.status='settled' AND NEW.applied_mode='normal' AND NEW.applied_source NOT IN ('trade_exit','trade_payout')) THEN
  IF q IS NULL OR jsonb_typeof(q)<>'object' OR nullif(q->>'observedAt','') IS NULL OR nullif(q->>'reference','') IS NULL OR q->>'source' NOT IN ('binance_trade','coinbase_trade','yahoo_regular_market') OR q->>'source' IS NULL OR q->>'symbol' IS DISTINCT FROM NEW.symbol OR (q->>'price') IS NULL THEN RAISE EXCEPTION 'Verifiable simulation quote required'; END IF;
  observed:=(q->>'observedAt')::timestamptz;
  IF observed<now()-interval '60 seconds' OR observed>now()+interval '5 seconds' OR (q->>'price')::numeric<=0 THEN RAISE EXCEPTION 'Fresh simulation quote required'; END IF;
 END IF;
 IF NEW.exit_override IS NOT NULL AND NEW.payout_override IS NOT NULL THEN RAISE EXCEPTION 'Choose either a simulated exit or payout'; END IF;
 IF NEW.status='settled' THEN
  pnl:=round(NEW.quantity*(NEW.exit_price-NEW.entry_price)*CASE WHEN NEW.side='long' THEN 1 ELSE -1 END,8);
  IF pnl < -NEW.margin THEN
   px:=NEW.entry_price+CASE WHEN NEW.side='long' THEN -NEW.margin/NEW.quantity ELSE NEW.margin/NEW.quantity END;
   NEW.exit_price:=round(px,8);
   NEW.applied_source:=NEW.applied_source||'_limited_loss';
  END IF;
  IF NEW.exit_price<=0 OR NEW.net_pnl IS NULL OR NEW.payout IS NULL OR NEW.roi_pct IS NULL OR NEW.settled_at IS NULL OR NEW.payout<>round(NEW.margin+NEW.net_pnl,8) OR NEW.roi_pct<>round(NEW.net_pnl/NEW.margin*100,8) THEN RAISE EXCEPTION 'Invalid simulation settlement evidence'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER simulation_trade_evidence_guard BEFORE INSERT OR UPDATE OR DELETE ON public.simulation_trades FOR EACH ROW EXECUTE FUNCTION public.guard_simulation_trade();
REVOKE ALL ON FUNCTION public.guard_simulation_trade() FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.guard_simulation_trade() TO service_role;
COMMENT ON COLUMN public.simulation_accounts.outcome_mode IS 'NULL inherits global; normal explicitly selects market settlement.';
COMMENT ON COLUMN public.simulation_trades.outcome_override IS 'NULL (Keep) inherits account/global; normal explicitly selects market settlement.';