BEGIN;
-- Only the trusted server, after provider API verification, may record this evidence.
CREATE FUNCTION public.zenithrx_provider_event(p_id uuid,p_action text,p_event jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE payment public.pos_payment_intents%ROWTYPE;refund public.pos_refunds%ROWTYPE;claimed boolean:=false;v_event_key text;
BEGIN
 IF p_action LIKE 'refund_%' THEN
  SELECT * INTO STRICT refund FROM public.pos_refunds WHERE id=p_id FOR UPDATE;
  SELECT * INTO STRICT payment FROM public.pos_payment_intents WHERE id=refund.intent_id FOR UPDATE;
  IF p_action='refund_claim' THEN
   IF refund.status='prepared' THEN UPDATE public.pos_refunds SET status='initiating' WHERE id=p_id;claimed:=true; END IF;
   RETURN jsonb_build_object('claimed',claimed,'refund',to_jsonb(refund),'payment',to_jsonb(payment));
  ELSIF p_action='refund_started' THEN
   IF refund.status NOT IN ('initiating','pending','review_required') THEN RETURN to_jsonb(refund); END IF;
   IF NULLIF(p_event->>'refundId','') IS NULL THEN RAISE EXCEPTION 'Provider refund identifier required'; END IF;
   IF refund.provider_refund_id IS NOT NULL AND refund.provider_refund_id<>p_event->>'refundId' THEN RAISE EXCEPTION 'Refund identifier mismatch'; END IF;
   UPDATE public.pos_refunds SET status='pending',provider_refund_id=p_event->>'refundId' WHERE id=p_id;
  ELSIF p_action='refund_verified' THEN
   IF refund.provider_refund_id IS DISTINCT FROM p_event->>'refundId' OR payment.provider_transaction_id IS DISTINCT FROM p_event->>'transactionId' OR refund.amount IS DISTINCT FROM (p_event->>'amount')::numeric OR COALESCE(p_event->>'status','') NOT IN ('completed-bank-transfer','completed-momo','completed-mpgs','completed-offline','completed-preauth') THEN RAISE EXCEPTION 'Refund verification mismatch or refund not disbursed'; END IF;
   IF refund.status='committed' THEN RETURN to_jsonb(refund); END IF;
   UPDATE public.pos_refunds SET status=CASE WHEN sale_id IS NULL THEN 'committed' ELSE 'verified' END,committed_at=CASE WHEN sale_id IS NULL THEN now() END WHERE id=p_id;
   IF refund.sale_id IS NULL THEN UPDATE public.pos_payment_intents SET status='refunded',updated_at=now() WHERE id=payment.id; END IF;
  ELSIF p_action='refund_uncertain' THEN
   UPDATE public.pos_refunds SET status='review_required' WHERE id=p_id AND status='initiating';
  ELSE RAISE EXCEPTION 'Unsupported refund provider event'; END IF;
  v_event_key:=p_action||':'||p_id::text||':'||COALESCE(p_event->>'refundId','');
  INSERT INTO public.pos_provider_events(intent_id,refund_id,event_key,kind,evidence) VALUES(payment.id,p_id,v_event_key,p_action,p_event) ON CONFLICT(event_key) DO NOTHING;
  SELECT * INTO STRICT refund FROM public.pos_refunds WHERE id=p_id;RETURN to_jsonb(refund);
 END IF;
 SELECT * INTO STRICT payment FROM public.pos_payment_intents WHERE id=p_id FOR UPDATE;
 IF p_action='claim' THEN
  IF payment.status='prepared' THEN UPDATE public.pos_payment_intents SET status='initiating',updated_at=now() WHERE id=p_id;claimed:=true; END IF;
  RETURN jsonb_build_object('claimed',claimed,'payment',to_jsonb(payment));
 ELSIF p_action='checkout' THEN
  IF payment.status NOT IN ('initiating','pending','review_required') THEN RETURN to_jsonb(payment); END IF;
  IF p_event->>'url' NOT LIKE 'https://%' THEN RAISE EXCEPTION 'HTTPS checkout required'; END IF;
  UPDATE public.pos_payment_intents SET checkout_url=p_event->>'url',status='pending',updated_at=now() WHERE id=p_id;
 ELSIF p_action='verify' THEN
  IF payment.provider_reference IS DISTINCT FROM p_event->>'reference' OR payment.amount IS DISTINCT FROM (p_event->>'amount')::numeric OR payment.currency IS DISTINCT FROM p_event->>'currency' OR p_event->>'status' IS DISTINCT FROM 'successful' OR NULLIF(p_event->>'transactionId','') IS NULL THEN RAISE EXCEPTION 'Provider payment verification mismatch'; END IF;
  IF payment.provider_transaction_id IS NOT NULL AND payment.provider_transaction_id<>p_event->>'transactionId' THEN RAISE EXCEPTION 'Payment already bound to another provider transaction'; END IF;
  IF payment.status='refunded' THEN RAISE EXCEPTION 'Payment was refunded'; END IF;
  UPDATE public.pos_payment_intents SET provider_transaction_id=p_event->>'transactionId',status='verified',updated_at=now() WHERE id=p_id;
 ELSIF p_action='failed' THEN
  IF payment.provider_reference IS DISTINCT FROM p_event->>'reference' OR p_event->>'status' IS DISTINCT FROM 'failed' THEN RAISE EXCEPTION 'Verified failure reference required'; END IF;
  UPDATE public.pos_payment_intents SET status='failed',updated_at=now() WHERE id=p_id AND status NOT IN ('verified','refunded');
 ELSIF p_action='uncertain' THEN
  UPDATE public.pos_payment_intents SET status='review_required',updated_at=now() WHERE id=p_id AND status='initiating';
 ELSE RAISE EXCEPTION 'Unsupported provider event'; END IF;
 v_event_key:=p_action||':'||p_id::text||':'||COALESCE(p_event->>'transactionId','');
 INSERT INTO public.pos_provider_events(intent_id,event_key,kind,evidence) VALUES(p_id,v_event_key,p_action,p_event) ON CONFLICT(event_key) DO NOTHING;
 SELECT * INTO STRICT payment FROM public.pos_payment_intents WHERE id=p_id;RETURN to_jsonb(payment);
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_provider_event(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.zenithrx_provider_event(uuid,text,jsonb) TO service_role;
COMMIT;
