ALTER TABLE public.simulation_trades ADD COLUMN tier_terms jsonb;
COMMENT ON COLUMN public.simulation_trades.tier_terms IS 'Frozen Scalping Management terms for virtual fixed-return scalps; NULL preserves legacy simulation behavior.';
CREATE INDEX simulation_trades_tier_expiry ON public.simulation_trades ((tier_terms->>'id'),expires_at) WHERE tier_terms IS NOT NULL;
DO $$
DECLARE definition text;
BEGIN
 SELECT pg_get_functiondef('public.simulation_command(uuid,text,jsonb)'::regprocedure) INTO definition;
 IF position('quote jsonb; reason text;' in definition)=0 OR position('now()+interval ''60 seconds''' in definition)=0 OR position('pnl:=round(greatest(-t.margin,pnl),8);' in definition)=0 THEN RAISE EXCEPTION 'Unexpected simulation engine definition'; END IF;
 definition:=replace(definition,'quote jsonb; reason text;','quote jsonb; reason text; r public.scalping_tier_rules%ROWTYPE; terms jsonb; fee numeric:=0; reserved numeric; expiry timestamptz;');
 definition:=replace(definition,'INSERT INTO public.simulation_accounts(user_id) VALUES(u) ON CONFLICT DO NOTHING;' || chr(10) || '  SELECT * INTO a FROM public.simulation_accounts WHERE user_id=u FOR UPDATE;', $patch$
  IF p_data->>'kind'='scalp' THEN
   SELECT * INTO r FROM public.scalping_tier_rules WHERE id=(p_data->>'tierId')::uuid FOR UPDATE;
   IF NOT FOUND OR NOT r.active OR r.deleted_at IS NOT NULL THEN RAISE EXCEPTION 'This duration tier is no longer available'; END IF;
   IF r.updated_at IS DISTINCT FROM (p_data->>'tierVersion')::timestamptz THEN RAISE EXCEPTION 'Trade configuration changed. Review the current terms'; END IF;
   IF stake<r.min_trade_amount OR (r.max_trade_amount IS NOT NULL AND stake>r.max_trade_amount) THEN RAISE EXCEPTION 'Investment is outside the tier limits'; END IF;
   IF cardinality(r.allowed_pairs)>0 AND NOT (p_data->>'symbol'=ANY(r.allowed_pairs)) THEN RAISE EXCEPTION 'This trading pair is not eligible for the selected tier'; END IF;
   expiry:=now()+r.duration_seconds*interval '1 second';
   terms:=jsonb_build_object('id',r.id,'version',r.updated_at,'label',r.label,'duration_seconds',r.duration_seconds,'roi_pct',r.roi_pct,'commission_pct',r.commission_pct,'min_trade_amount',r.min_trade_amount,'max_trade_amount',r.max_trade_amount,'allowed_pairs',r.allowed_pairs,'daily_payout_cap',r.daily_payout_cap);
   fee:=round(stake*r.commission_pct/100,8);
   IF r.daily_payout_cap IS NOT NULL THEN
    SELECT coalesce(sum(CASE WHEN status='open' THEN margin*(1+(tier_terms->>'roi_pct')::numeric/100) ELSE payout END),0) INTO reserved FROM public.simulation_trades WHERE tier_terms->>'id'=r.id::text AND (expires_at AT TIME ZONE 'UTC')::date=(expiry AT TIME ZONE 'UTC')::date;
    IF reserved+stake*(1+r.roi_pct/100)>r.daily_payout_cap THEN RAISE EXCEPTION 'Daily virtual payout capacity reached'; END IF;
   END IF;
  END IF;
  INSERT INTO public.simulation_accounts(user_id) VALUES(u) ON CONFLICT DO NOTHING;
  SELECT * INTO a FROM public.simulation_accounts WHERE user_id=u FOR UPDATE;
$patch$);
 IF position('terms:=jsonb_build_object' in definition)=0 THEN RAISE EXCEPTION 'Tier validation patch failed'; END IF;
 definition:=replace(definition,'a.balance<stake','a.balance<stake+fee');
 definition:=replace(definition,'entry_price,market_entry,expires_at)','entry_price,market_entry,expires_at,tier_terms)');
 definition:=replace(definition,'CASE WHEN p_data->>''kind''=''scalp'' THEN now()+interval ''60 seconds'' ELSE NULL END)','expiry,terms)');
 definition:=replace(definition,'balance=balance-stake WHERE user_id=u','balance=balance-stake-fee WHERE user_id=u');
 definition:=replace(definition,'pnl:=round(greatest(-t.margin,pnl),8); credit:=round(t.margin+pnl,8);',$patch$
  IF t.tier_terms IS NOT NULL THEN
   fee:=round(t.margin*(t.tier_terms->>'commission_pct')::numeric/100,8);
   IF t.payout_override IS NOT NULL THEN
    credit:=round(t.payout_override,8); pnl:=credit-t.margin;
   ELSE
    IF t.exit_override IS NOT NULL OR m='normal' THEN
     pnl:=CASE WHEN pnl>0 THEN t.margin*(t.tier_terms->>'roi_pct')::numeric/100 WHEN pnl<0 THEN -t.margin ELSE 0 END;
    ELSE
     pnl:=CASE WHEN m='force_win' THEN t.margin*(t.tier_terms->>'roi_pct')::numeric/100 ELSE -t.margin END;
     px:=t.entry_price;
    END IF;
    credit:=round(t.margin+pnl,8);
   END IF;
   pnl:=round(pnl-fee,8);
  ELSE
   pnl:=round(greatest(-t.margin,pnl),8); credit:=round(t.margin+pnl,8);
  END IF;
$patch$);
 EXECUTE definition;
END $$;
CREATE OR REPLACE FUNCTION public.guard_simulation_trade() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE q jsonb; observed timestamptz; pnl numeric; px numeric; fee numeric;
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Simulated trade evidence cannot be deleted'; END IF;
 IF TG_OP='UPDATE' AND OLD.status='settled' THEN RAISE EXCEPTION 'Settled simulation evidence is immutable'; END IF;
 IF TG_OP='UPDATE' AND NEW.tier_terms IS DISTINCT FROM OLD.tier_terms THEN RAISE EXCEPTION 'Accepted virtual tier terms are immutable'; END IF;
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
  IF NEW.tier_terms IS NOT NULL THEN
   fee:=round(NEW.margin*(NEW.tier_terms->>'commission_pct')::numeric/100,8);
   IF NEW.kind<>'scalp' OR NEW.exit_price<=0 OR NEW.net_pnl IS NULL OR NEW.payout IS NULL OR NEW.roi_pct IS NULL OR NEW.settled_at IS NULL OR NEW.payout<>round(NEW.margin+NEW.net_pnl+fee,8) OR NEW.roi_pct<>round(NEW.net_pnl/NEW.margin*100,8) THEN RAISE EXCEPTION 'Invalid virtual tier settlement evidence'; END IF;
   RETURN NEW;
  END IF;
  pnl:=round(NEW.quantity*(NEW.exit_price-NEW.entry_price)*CASE WHEN NEW.side='long' THEN 1 ELSE -1 END,8);
  IF pnl < -NEW.margin THEN
   px:=NEW.entry_price+CASE WHEN NEW.side='long' THEN -NEW.margin/NEW.quantity ELSE NEW.margin/NEW.quantity END;
   NEW.exit_price:=round(px,8); NEW.applied_source:=NEW.applied_source||'_limited_loss';
  END IF;
  IF NEW.exit_price<=0 OR NEW.net_pnl IS NULL OR NEW.payout IS NULL OR NEW.roi_pct IS NULL OR NEW.settled_at IS NULL OR NEW.payout<>round(NEW.margin+NEW.net_pnl,8) OR NEW.roi_pct<>round(NEW.net_pnl/NEW.margin*100,8) THEN RAISE EXCEPTION 'Invalid simulation settlement evidence'; END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.simulation_command(uuid,text,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.simulation_command(uuid,text,jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.guard_simulation_trade() FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.guard_simulation_trade() TO service_role;