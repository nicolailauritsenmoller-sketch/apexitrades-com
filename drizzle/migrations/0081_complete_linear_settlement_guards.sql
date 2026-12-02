CREATE OR REPLACE FUNCTION public.validate_execution_quote(p_quote jsonb,p_earliest timestamptz DEFAULT NULL) RETURNS void LANGUAGE plpgsql SET search_path=public AS $$
DECLARE observed timestamptz:=(p_quote->>'observedAt')::timestamptz; price numeric:=(p_quote->>'price')::numeric;
BEGIN
 IF price IS NULL OR price<=0 OR price::text IN ('NaN','Infinity','-Infinity') OR coalesce(p_quote->>'source','') NOT IN ('binance_trade','coinbase_trade','yahoo_regular_market') OR coalesce(p_quote->>'reference','')='' OR observed IS NULL OR observed>clock_timestamp()+interval '5 seconds' THEN RAISE EXCEPTION 'Fresh verifiable execution price required'; END IF;
 IF p_earliest IS NULL THEN
  IF observed<clock_timestamp()-interval '60 seconds' THEN RAISE EXCEPTION 'Fresh verifiable execution price required'; END IF;
 ELSIF observed<p_earliest OR observed>p_earliest+interval '60 seconds' THEN RAISE EXCEPTION 'Expiry execution price unavailable; reconciliation required'; END IF;
END $$;
CREATE OR REPLACE FUNCTION public.settle_linear_trade(p_id uuid,p_user uuid,p_quote jsonb,p_close_rate numeric) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE t public.trade_settlements; entry_qty numeric; exit_qty numeric; entry_avg numeric; exit_avg numeric; opening numeric; closing numeric; gross numeric; net numeric; credit numeric; before_balance numeric; after_balance numeric; at_time timestamptz; trade_result text;
BEGIN
 SELECT * INTO t FROM trade_settlements WHERE trade_id=p_id AND user_id=p_user FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Priced execution data missing; reconciliation required'; END IF;
 IF t.status='settled' THEN RETURN jsonb_build_object('settled',false,'trade_id',t.trade_id,'net_pnl',t.net_pnl::text); END IF;
 IF p_quote->>'symbol' IS DISTINCT FROM t.symbol THEN RAISE EXCEPTION 'Execution symbol mismatch'; END IF;
 IF p_close_rate IS NULL OR abs(p_close_rate)>100 THEN RAISE EXCEPTION 'Invalid closing fee'; END IF;
 IF t.kind='contract' THEN
  IF clock_timestamp()<t.expires_at THEN RAISE EXCEPTION 'Contract has not expired'; END IF;
  PERFORM public.validate_execution_quote(p_quote,t.expires_at);
 ELSE PERFORM public.validate_execution_quote(p_quote); END IF;
 SELECT sum(quantity),sum(quantity*price)/sum(quantity),sum(fee) INTO entry_qty,entry_avg,opening FROM execution_fills WHERE trade_id=p_id AND leg='entry';
 IF entry_qty IS NULL OR entry_qty<>t.quantity OR abs(entry_avg-t.average_entry)>0.000000000001 OR opening<>t.opening_fee THEN RAISE EXCEPTION 'Entry fills do not reconcile; review required'; END IF;
 PERFORM set_config('app.linear_write',p_id::text,true);
 INSERT INTO execution_fills(trade_id,user_id,leg,quantity,price,fee,currency,source,source_reference,observed_at)
 VALUES(p_id,p_user,'exit',entry_qty,(p_quote->>'price')::numeric,round(entry_qty*(p_quote->>'price')::numeric*p_close_rate/100,8),t.currency,p_quote->>'source',p_quote->>'reference',(p_quote->>'observedAt')::timestamptz);
 SELECT sum(quantity),sum(quantity*price)/sum(quantity),sum(fee) INTO exit_qty,exit_avg,closing FROM execution_fills WHERE trade_id=p_id AND leg='exit';
 IF exit_qty<>entry_qty THEN RAISE EXCEPTION 'Exit quantity mismatch; reconciliation required'; END IF;
 gross:=entry_qty*(exit_avg-entry_avg)*CASE WHEN t.side='long' THEN 1 ELSE -1 END;
 net:=gross-opening-closing-t.funding_fee+t.adjustments;
 credit:=t.initial_margin+gross-closing-t.funding_fee+t.adjustments;
 IF credit<0 THEN RAISE EXCEPTION 'Loss exceeds isolated margin; liquidation reconciliation required'; END IF;
 SELECT balance INTO before_balance FROM wallets WHERE user_id=p_user AND currency=t.currency FOR UPDATE;
 IF before_balance IS NULL THEN RAISE EXCEPTION 'Wallet missing'; END IF;
 after_balance:=public.wallet_adjust(p_user,t.currency,credit); at_time:=clock_timestamp(); trade_result:=CASE WHEN net>0 THEN 'win' WHEN net<0 THEN 'loss' ELSE 'draw' END;
 UPDATE trade_settlements SET average_entry=entry_avg,average_exit=exit_avg,opening_fee=opening,closing_fee=closing,gross_pnl=gross,net_pnl=net,roi_pct=net/t.initial_margin*100,wallet_credit=credit,balance_before_close=before_balance,balance_after_close=after_balance,settled_at=at_time,status='settled',close_reason=CASE WHEN t.kind='contract' THEN 'Scheduled timed settlement' ELSE 'Manual close' END,price_source=p_quote->>'source',price_observed_at=(p_quote->>'observedAt')::timestamptz WHERE trade_id=p_id;
 IF t.kind='contract' THEN
  UPDATE contracts SET status='settled',exit_price=exit_avg,result=trade_result,payout=credit,settled_at=at_time WHERE id=p_id;
 ELSE
  UPDATE positions SET status='closed',exit_price=exit_avg,realized_pnl=net,fees_paid=opening+closing,closed_at=at_time WHERE id=p_id;
 END IF;
 INSERT INTO trade_executions(user_id,ref_type,ref_id,symbol,side,requested_qty,filled_qty,submitted_at,acknowledged_at,filled_at,status) VALUES(p_user,CASE WHEN t.kind='contract' THEN 'contract_close' ELSE 'position_close' END,p_id,t.symbol,t.side,entry_qty,entry_qty,at_time,at_time,at_time,'filled');
 RETURN jsonb_build_object('settled',true,'trade_id',p_id,'net_pnl',net::text);
END $$;
CREATE OR REPLACE FUNCTION public.flag_trade_reconciliation(p_id uuid,p_user uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO trade_reconciliation(trade_id,user_id,kind,reason)
 SELECT id,user_id,'contract','Expiry price or fill evidence unavailable; settlement held for reconciliation.' FROM contracts WHERE id=p_id AND user_id=p_user AND status='open' AND expires_at<=clock_timestamp()
 ON CONFLICT(trade_id) DO NOTHING;
END $$;
REVOKE EXECUTE ON FUNCTION public.flag_trade_reconciliation(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.flag_trade_reconciliation(uuid,uuid) TO service_role;
CREATE INDEX IF NOT EXISTS trade_settlements_user_idx ON public.trade_settlements(user_id);
CREATE INDEX IF NOT EXISTS execution_fills_trade_leg_idx ON public.execution_fills(trade_id,leg);
CREATE INDEX IF NOT EXISTS trade_reconciliation_user_idx ON public.trade_reconciliation(user_id);