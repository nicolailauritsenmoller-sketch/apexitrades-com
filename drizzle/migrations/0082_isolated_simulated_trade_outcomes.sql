CREATE TABLE public.simulation_accounts (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id), balance numeric(28,8) NOT NULL DEFAULT 100000 CHECK(balance>=0), outcome_mode public.outcome_mode, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.simulation_accounts TO authenticated;
GRANT ALL ON public.simulation_accounts TO service_role;
ALTER TABLE public.simulation_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY simulation_accounts_read ON public.simulation_accounts FOR SELECT TO authenticated USING(user_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin'::public.app_role)));
CREATE TABLE public.simulation_settings (
 id boolean PRIMARY KEY DEFAULT true CHECK(id), outcome_mode public.outcome_mode NOT NULL DEFAULT 'normal', updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.simulation_settings TO authenticated;
GRANT ALL ON public.simulation_settings TO service_role;
ALTER TABLE public.simulation_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY simulation_settings_read ON public.simulation_settings FOR SELECT TO authenticated USING(true);
INSERT INTO public.simulation_settings(id) VALUES(true);
CREATE TABLE public.simulation_trades (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.simulation_accounts(user_id), symbol text NOT NULL, kind text NOT NULL CHECK(kind IN ('position','scalp')), side text NOT NULL CHECK(side IN ('long','short')), margin numeric(28,8) NOT NULL CHECK(margin>0), leverage numeric(12,4) NOT NULL CHECK(leverage>=1 AND leverage<=100), quantity numeric(36,16) NOT NULL CHECK(quantity>0), entry_price numeric(28,8) NOT NULL CHECK(entry_price>0), market_entry jsonb NOT NULL, outcome_override public.outcome_mode, exit_override numeric(28,8) CHECK(exit_override>0), payout_override numeric(28,8) CHECK(payout_override>=0), status text NOT NULL DEFAULT 'open' CHECK(status IN ('open','settled')), exit_price numeric(28,8), market_exit jsonb, net_pnl numeric(28,8), payout numeric(28,8), roi_pct numeric(28,8), applied_mode public.outcome_mode, applied_source text, opened_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz, settled_at timestamptz
);
GRANT SELECT ON public.simulation_trades TO authenticated;
GRANT ALL ON public.simulation_trades TO service_role;
ALTER TABLE public.simulation_trades ENABLE ROW LEVEL SECURITY;
CREATE POLICY simulation_trades_read ON public.simulation_trades FOR SELECT TO authenticated USING(user_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin'::public.app_role)));
CREATE INDEX simulation_trades_user_opened ON public.simulation_trades(user_id,opened_at DESC);
CREATE INDEX simulation_trades_open_expiry ON public.simulation_trades(expires_at) WHERE status='open';
CREATE FUNCTION public.simulation_command(p_actor uuid,p_action text,p_data jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid; t public.simulation_trades%ROWTYPE; a public.simulation_accounts%ROWTYPE; m public.outcome_mode; g public.outcome_mode; is_admin boolean; prev jsonb; out_json jsonb; px numeric; pnl numeric; credit numeric; stake numeric; lev numeric; source text; quote jsonb; reason text;
BEGIN
 is_admin:=EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_actor AND role='admin');
 IF p_action IN ('global','account','override') AND NOT is_admin THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 reason:=nullif(trim(p_data->>'reason'),'');
 IF p_action IN ('global','account','override') AND (reason IS NULL OR length(reason)<5 OR length(reason)>400) THEN RAISE EXCEPTION 'Audit reason must contain 5 to 400 characters'; END IF;
 IF p_action='global' THEN
  m:=(p_data->>'mode')::public.outcome_mode; IF m IS NULL THEN RAISE EXCEPTION 'Outcome required'; END IF;
  SELECT to_jsonb(s) INTO prev FROM public.simulation_settings s WHERE id=true FOR UPDATE;
  UPDATE public.simulation_settings SET outcome_mode=m,updated_at=now() WHERE id=true;
  out_json:=jsonb_build_object('mode',m);
 ELSIF p_action='account' THEN
  u:=(p_data->>'userId')::uuid; m:=(p_data->>'mode')::public.outcome_mode;
  INSERT INTO public.simulation_accounts(user_id) VALUES(u) ON CONFLICT DO NOTHING;
  SELECT to_jsonb(s) INTO prev FROM public.simulation_accounts s WHERE user_id=u FOR UPDATE;
  UPDATE public.simulation_accounts SET outcome_mode=m WHERE user_id=u;
  out_json:=jsonb_build_object('mode',m);
 ELSIF p_action='override' THEN
  SELECT * INTO t FROM public.simulation_trades WHERE id=(p_data->>'tradeId')::uuid FOR UPDATE;
  IF NOT FOUND OR t.status<>'open' THEN RAISE EXCEPTION 'Open simulated trade required'; END IF;
  u:=t.user_id; prev:=to_jsonb(t); m:=(p_data->>'mode')::public.outcome_mode;
  UPDATE public.simulation_trades SET outcome_override=m,exit_override=(p_data->>'exitPrice')::numeric,payout_override=(p_data->>'payout')::numeric WHERE id=t.id;
  out_json:=jsonb_build_object('id',t.id,'mode',m);
 ELSIF p_action='open' THEN
  u:=p_actor; stake:=(p_data->>'margin')::numeric; lev:=(p_data->>'leverage')::numeric; quote:=p_data->'quote'; px:=(quote->>'price')::numeric;
  IF stake IS NULL OR stake<=0 OR stake>100000000 OR lev IS NULL OR lev<1 OR lev>100 OR px IS NULL OR px<=0 OR quote->>'symbol' IS DISTINCT FROM p_data->>'symbol' OR quote->>'reference' IS NULL OR (quote->>'observedAt')::timestamptz<now()-interval '60 seconds' OR (quote->>'observedAt')::timestamptz>now()+interval '5 seconds' THEN RAISE EXCEPTION 'Invalid simulated order or quote'; END IF;
  INSERT INTO public.simulation_accounts(user_id) VALUES(u) ON CONFLICT DO NOTHING;
  SELECT * INTO a FROM public.simulation_accounts WHERE user_id=u FOR UPDATE;
  stake:=round(stake,8); IF stake<=0 OR a.balance<stake THEN RAISE EXCEPTION 'Insufficient virtual balance'; END IF;
  INSERT INTO public.simulation_trades(user_id,symbol,kind,side,margin,leverage,quantity,entry_price,market_entry,expires_at)
  VALUES(u,p_data->>'symbol',p_data->>'kind',p_data->>'side',stake,lev,stake*lev/px,px,quote,CASE WHEN p_data->>'kind'='scalp' THEN now()+make_interval(secs=60) ELSE NULL END) RETURNING * INTO t;
  UPDATE public.simulation_accounts SET balance=balance-stake WHERE user_id=u;
  out_json:=to_jsonb(t);
 ELSIF p_action='settle' THEN
  SELECT * INTO t FROM public.simulation_trades WHERE id=(p_data->>'tradeId')::uuid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Simulated trade not found'; END IF;
  IF t.user_id<>p_actor AND NOT is_admin THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF t.status='settled' THEN RETURN to_jsonb(t); END IF;
  IF t.kind='scalp' AND t.expires_at>now() THEN RAISE EXCEPTION 'Simulated scalp has not expired'; END IF;
  u:=t.user_id; SELECT * INTO a FROM public.simulation_accounts WHERE user_id=u FOR UPDATE;
  SELECT outcome_mode INTO g FROM public.simulation_settings WHERE id=true;
  m:=coalesce(t.outcome_override,a.outcome_mode,g,'normal'::public.outcome_mode);
  source:=CASE WHEN t.outcome_override IS NOT NULL THEN 'trade' WHEN a.outcome_mode IS NOT NULL THEN 'account' ELSE 'global' END;
  IF t.payout_override IS NOT NULL THEN credit:=t.payout_override; pnl:=credit-t.margin; px:=t.entry_price+CASE WHEN t.side='long' THEN pnl/t.quantity ELSE -pnl/t.quantity END; source:='trade_payout';
  ELSIF t.exit_override IS NOT NULL THEN px:=t.exit_override; pnl:=t.quantity*(px-t.entry_price)*CASE WHEN t.side='long' THEN 1 ELSE -1 END; source:='trade_exit';
  ELSIF m<>'normal' THEN pnl:=t.margin*CASE WHEN m='force_win' THEN 0.01 ELSE -0.01 END; px:=t.entry_price+CASE WHEN t.side='long' THEN pnl/t.quantity ELSE -pnl/t.quantity END;
  ELSE
   quote:=p_data->'quote'; px:=(quote->>'price')::numeric;
   IF px IS NULL OR px<=0 OR quote->>'symbol' IS DISTINCT FROM t.symbol OR quote->>'reference' IS NULL OR (quote->>'observedAt')::timestamptz<now()-interval '60 seconds' OR (quote->>'observedAt')::timestamptz>now()+interval '5 seconds' THEN RAISE EXCEPTION 'Fresh simulation market quote required'; END IF;
   pnl:=t.quantity*(px-t.entry_price)*CASE WHEN t.side='long' THEN 1 ELSE -1 END;
  END IF;
  pnl:=round(greatest(-t.margin,pnl),8); credit:=round(t.margin+pnl,8);
  IF px<=0 THEN RAISE EXCEPTION 'Simulated exit must remain positive'; END IF;
  UPDATE public.simulation_trades SET status='settled',exit_price=round(px,8),market_exit=quote,net_pnl=pnl,payout=credit,roi_pct=round(pnl/t.margin*100,8),applied_mode=m,applied_source=source,settled_at=now() WHERE id=t.id RETURNING * INTO t;
  UPDATE public.simulation_accounts SET balance=balance+credit WHERE user_id=u;
  out_json:=to_jsonb(t);
 ELSE RAISE EXCEPTION 'Unknown simulation command'; END IF;
 INSERT INTO public.admin_audit_logs(actor_id,action,target_user_id,details) VALUES(p_actor,'simulation.'||p_action,u,jsonb_build_object('simulation',true,'reason',reason,'before',prev,'after',out_json));
 RETURN out_json;
END $$;
REVOKE EXECUTE ON FUNCTION public.simulation_command(uuid,text,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.simulation_command(uuid,text,jsonb) TO service_role;
COMMENT ON TABLE public.simulation_trades IS 'Explicitly simulated trades; never connects to funded wallets or financial ledgers.';