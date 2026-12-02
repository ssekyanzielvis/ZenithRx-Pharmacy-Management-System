BEGIN;
CREATE TABLE public.pos_cash_sessions(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES public.tenants(id),actor_id uuid NOT NULL REFERENCES auth.users(id),
 till text NOT NULL CHECK(length(trim(till))>0),opening_float numeric(14,2) NOT NULL CHECK(opening_float>=0),opened_at timestamptz NOT NULL DEFAULT now(),
 closed_at timestamptz,counted_cash numeric(14,2),expected_cash numeric(14,2),variance numeric(14,2),close_reason text,UNIQUE(id,tenant_id)
);
CREATE UNIQUE INDEX pos_one_open_drawer ON public.pos_cash_sessions(tenant_id,actor_id) WHERE closed_at IS NULL;
CREATE TABLE public.pos_payment_intents(
 id uuid PRIMARY KEY,tenant_id uuid NOT NULL REFERENCES public.tenants(id),actor_id uuid NOT NULL REFERENCES auth.users(id),
 quote jsonb NOT NULL,amount numeric(14,2) NOT NULL CHECK(amount>0),currency text NOT NULL DEFAULT 'UGX' CHECK(currency='UGX'),
 method text NOT NULL CHECK(method IN ('Mobile Money','Card')),provider text NOT NULL DEFAULT 'flutterwave',
 provider_reference text NOT NULL UNIQUE,provider_transaction_id text UNIQUE,checkout_url text,
 status text NOT NULL DEFAULT 'prepared' CHECK(status IN ('prepared','initiating','pending','verified','failed','review_required','refunded')),
 sale_id uuid REFERENCES public.pos_transactions(id),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(id,tenant_id)
);
CREATE TABLE public.pos_refunds(
 id uuid PRIMARY KEY,tenant_id uuid NOT NULL REFERENCES public.tenants(id),sale_id uuid REFERENCES public.pos_transactions(id),intent_id uuid REFERENCES public.pos_payment_intents(id),
 actor_id uuid NOT NULL REFERENCES auth.users(id),action text NOT NULL CHECK(action IN ('refund','void')),
 amount numeric(14,2) NOT NULL CHECK(amount>=0),disposition text NOT NULL CHECK(disposition IN ('return_to_saleable_stock','quarantine','destruction')),
 reason text NOT NULL CHECK(length(trim(reason))>=3),status text NOT NULL CHECK(status IN ('prepared','initiating','pending','verified','review_required','committed')),
 provider_refund_id text UNIQUE,created_at timestamptz NOT NULL DEFAULT now(),committed_at timestamptz,
 UNIQUE(sale_id),UNIQUE(intent_id),UNIQUE(id,tenant_id)
);
CREATE TABLE public.pos_provider_events(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),intent_id uuid REFERENCES public.pos_payment_intents(id),refund_id uuid REFERENCES public.pos_refunds(id),
 event_key text NOT NULL UNIQUE,kind text NOT NULL,evidence jsonb NOT NULL,recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.pos_financial_entries(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES public.tenants(id),operation_id uuid NOT NULL,
 sale_id uuid REFERENCES public.pos_transactions(id),refund_id uuid REFERENCES public.pos_refunds(id),session_id uuid,
 actor_id uuid NOT NULL REFERENCES auth.users(id),kind text NOT NULL CHECK(kind IN ('sale','refund','void','opening_float','cash_in','cash_out','expense')),
 channel text NOT NULL CHECK(channel IN ('Cash','Mobile Money','Card')),amount numeric(14,2) NOT NULL,cost_amount numeric(14,2) NOT NULL DEFAULT 0,
 reason text NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),FOREIGN KEY(session_id,tenant_id) REFERENCES public.pos_cash_sessions(id,tenant_id),UNIQUE(tenant_id,operation_id)
);
CREATE INDEX pos_finance_period ON public.pos_financial_entries(tenant_id,created_at);
CREATE INDEX pos_finance_session ON public.pos_financial_entries(session_id);
ALTER TABLE public.pos_transaction_items ADD COLUMN unit_cost_at_sale numeric(14,2);
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['pos_cash_sessions','pos_payment_intents','pos_refunds','pos_financial_entries'] LOOP
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC,anon,authenticated',t);
  EXECUTE format('GRANT SELECT ON public.%I TO authenticated',t);
  EXECUTE format('CREATE POLICY finance_tenant_read ON public.%I FOR SELECT TO authenticated USING(tenant_id=public.get_tenant_id() AND public.zenithrx_grant()->>''role''=''staff'')',t);
 END LOOP;
END $$;
ALTER TABLE public.pos_provider_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.pos_provider_events FROM PUBLIC,anon,authenticated;

-- Private, authoritative quote; called under the verified command boundary.
CREATE FUNCTION public.zenithrx_pos_quote(p_tenant uuid,p_payload jsonb) RETURNS jsonb LANGUAGE plpgsql SET search_path=pg_catalog AS $$
DECLARE line jsonb; d public.drugs%ROWTYPE; quantity integer; gross numeric:=0; discount numeric:=COALESCE((p_payload->>'discount')::numeric,0); items jsonb:='[]';
BEGIN
 IF jsonb_typeof(p_payload->'items') IS DISTINCT FROM 'array' OR jsonb_array_length(p_payload->'items') NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'One to 200 sale items required'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_payload->'items') v GROUP BY v->>'drugId' HAVING count(*)>1) THEN RAISE EXCEPTION 'Duplicate sale lines'; END IF;
 FOR line IN SELECT value FROM jsonb_array_elements(p_payload->'items') LOOP
  SELECT * INTO STRICT d FROM public.drugs WHERE id=(line->>'drugId')::uuid AND tenant_id=p_tenant;
  quantity:=(line->>'quantity')::integer;
  IF quantity IS NULL OR quantity<=0 OR d.archived THEN RAISE EXCEPTION 'Invalid sale quantity or archived medicine'; END IF;
  IF line ? 'unitPrice' AND (line->>'unitPrice')::numeric IS DISTINCT FROM d.selling_price THEN RAISE EXCEPTION 'Price changed; review the current price'; END IF;
  IF d.prescription_required AND NULLIF(p_payload->>'prescriptionId','') IS NULL THEN RAISE EXCEPTION 'Verified prescription required'; END IF;
  IF COALESCE((SELECT sum(l.quantity) FROM public.stock_lot_availability l WHERE l.tenant_id=p_tenant AND l.drug_id=d.id AND l.effective_state='available'),0)<quantity THEN RAISE EXCEPTION 'Insufficient eligible stock'; END IF;
  items:=items||jsonb_build_array(jsonb_build_object('drugId',d.id,'quantity',quantity,'unitPrice',d.selling_price));gross:=gross+quantity*d.selling_price;
 END LOOP;
 IF discount<0 OR discount>gross OR (public.zenithrx_grant()->>'rank_role'='POS Cashier / Dispenser' AND discount>gross*0.075) THEN RAISE EXCEPTION 'Discount exceeds authorization'; END IF;
 RETURN jsonb_build_object('items',items,'discount',discount,'prescriptionId',NULLIF(p_payload->>'prescriptionId',''),'expectedRevision',p_payload->'expectedRevision','customerName',p_payload->'customerName','customerPhone',p_payload->'customerPhone','amount',gross-discount);
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_pos_quote(uuid,jsonb) FROM PUBLIC,anon,authenticated,service_role;

ALTER FUNCTION public.zenithrx_commit_operation(uuid,uuid,text,jsonb) RENAME TO zenithrx_commit_operation_phase4;
REVOKE ALL ON FUNCTION public.zenithrx_commit_operation_phase4(uuid,uuid,text,jsonb) FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.zenithrx_commit_operation(p_tenant uuid,p_key uuid,p_kind text,p_payload jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
#variable_conflict use_variable
DECLARE
 g jsonb:=public.zenithrx_grant();actor uuid:=auth.uid();rank text:=g->>'rank_role';op public.pharmacy_operations%ROWTYPE;
 drawer public.pos_cash_sessions%ROWTYPE;payment public.pos_payment_intents%ROWTYPE;refund public.pos_refunds%ROWTYPE;sale public.pos_transactions%ROWTYPE;
 line public.pos_transaction_items%ROWTYPE;lot public.stock_lots%ROWTYPE;rx public.prescriptions%ROWTYPE;
 quote jsonb; delegated jsonb; result jsonb; allocation jsonb; action text; disposition text; reason text;channel text;amount numeric;cost numeric;qty integer;before_qty integer;location uuid;target_lot uuid;
BEGIN
 IF g IS NULL OR g->>'role'<>'staff' OR public.get_tenant_id() IS DISTINCT FROM p_tenant THEN RAISE EXCEPTION 'Tenant access denied' USING ERRCODE='42501'; END IF;
 IF p_kind NOT IN ('sale','sale_reverse','cash_open','cash_close','cash_movement','payment_prepare','refund_prepare') THEN RETURN public.zenithrx_commit_operation_phase4(p_tenant,p_key,p_kind,p_payload); END IF;
 IF rank NOT IN ('Pharmacy Owner','Supervising Pharmacist','Assistant Pharmacist','POS Cashier / Dispenser') THEN RAISE EXCEPTION 'POS authorization required' USING ERRCODE='42501'; END IF;
 IF p_key IS NULL OR jsonb_typeof(p_payload) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Operation key and payload required'; END IF;
 INSERT INTO public.pharmacy_operations(tenant_id,request_id,actor_id,kind,request) VALUES(p_tenant,p_key,actor,p_kind,p_payload) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT op FROM public.pharmacy_operations WHERE tenant_id=p_tenant AND request_id=p_key FOR UPDATE;
 IF op.actor_id<>actor OR op.kind<>p_kind OR op.request<>p_payload THEN RAISE EXCEPTION 'Idempotency key already used for different input'; END IF;
 IF op.result IS NOT NULL THEN RETURN op.result; END IF;
 reason:=COALESCE(p_payload->>'reason','');
 IF p_kind='cash_open' THEN
  amount:=(p_payload->>'openingFloat')::numeric;
  IF amount IS NULL OR amount<0 OR amount<>trunc(amount) THEN RAISE EXCEPTION 'Nonnegative whole UGX opening float required'; END IF;
  INSERT INTO public.pos_cash_sessions(tenant_id,actor_id,till,opening_float) VALUES(p_tenant,actor,p_payload->>'till',amount) RETURNING * INTO drawer;
  INSERT INTO public.pos_financial_entries(tenant_id,operation_id,session_id,actor_id,kind,channel,amount,reason) VALUES(p_tenant,p_key,drawer.id,actor,'opening_float','Cash',amount,'Counted opening float');
  result:=jsonb_build_object('session',to_jsonb(drawer));
 ELSIF p_kind IN ('cash_close','cash_movement') THEN
  SELECT * INTO STRICT drawer FROM public.pos_cash_sessions WHERE id=(p_payload->>'sessionId')::uuid AND tenant_id=p_tenant AND actor_id=actor AND closed_at IS NULL FOR UPDATE;
  IF length(trim(reason))<3 THEN RAISE EXCEPTION 'Cash reconciliation reason required'; END IF;
  IF p_kind='cash_close' THEN
   amount:=(p_payload->>'countedCash')::numeric;
   IF amount IS NULL OR amount<0 OR amount<>trunc(amount) THEN RAISE EXCEPTION 'Counted whole UGX cash required'; END IF;
   SELECT COALESCE(sum(e.amount),0) INTO cost FROM public.pos_financial_entries e WHERE session_id=drawer.id;
   UPDATE public.pos_cash_sessions SET closed_at=now(),counted_cash=amount,expected_cash=cost,variance=amount-cost,close_reason=reason WHERE id=drawer.id RETURNING * INTO drawer;
   result:=jsonb_build_object('session',to_jsonb(drawer));
  ELSE
   action:=p_payload->>'movement';amount:=(p_payload->>'amount')::numeric;
   IF action NOT IN ('cash_in','cash_out','expense') OR amount IS NULL OR amount<=0 OR amount<>trunc(amount) THEN RAISE EXCEPTION 'Valid cash movement and whole UGX amount required'; END IF;
   IF action<>'cash_in' AND rank NOT IN ('Pharmacy Owner','Supervising Pharmacist') THEN RAISE EXCEPTION 'Supervisor required for cash outflow' USING ERRCODE='42501'; END IF;
   INSERT INTO public.pos_financial_entries(tenant_id,operation_id,session_id,actor_id,kind,channel,amount,reason) VALUES(p_tenant,p_key,drawer.id,actor,action,'Cash',CASE WHEN action='cash_in' THEN amount ELSE -amount END,reason);
  END IF;
 ELSIF p_kind='payment_prepare' THEN
  channel:=p_payload->>'paymentMethod';IF channel NOT IN ('Mobile Money','Card') THEN RAISE EXCEPTION 'Supported electronic payment method required'; END IF;
  quote:=public.zenithrx_pos_quote(p_tenant,p_payload);amount:=(quote->>'amount')::numeric;
  IF amount<=0 OR amount<>trunc(amount) THEN RAISE EXCEPTION 'Positive whole UGX payment required'; END IF;
  IF NULLIF(quote->>'prescriptionId','') IS NOT NULL THEN
   PERFORM public.zenithrx_require_clinician(p_tenant,actor);
   SELECT * INTO STRICT rx FROM public.prescriptions WHERE id=(quote->>'prescriptionId')::uuid AND tenant_id=p_tenant;
   IF rx.verified_by IS NULL OR rx.status NOT IN ('pending','partially_dispensed') OR rx.revision IS DISTINCT FROM (quote->>'expectedRevision')::integer THEN RAISE EXCEPTION 'Current verified prescription required before payment'; END IF;
  END IF;
  INSERT INTO public.pos_payment_intents(id,tenant_id,actor_id,quote,amount,method,provider_reference) VALUES(p_key,p_tenant,actor,quote,amount,channel,'ZRP-'||p_key::text) RETURNING * INTO payment;
  result:=jsonb_build_object('payment',to_jsonb(payment));
 ELSIF p_kind='sale' THEN
  channel:=p_payload->>'paymentMethod';delegated:=p_payload;
  IF NULLIF(p_payload->>'prescriptionId','') IS NOT NULL THEN PERFORM public.zenithrx_require_clinician(p_tenant,actor); END IF;
  IF channel='Cash' THEN
   SELECT * INTO drawer FROM public.pos_cash_sessions WHERE tenant_id=p_tenant AND actor_id=actor AND closed_at IS NULL FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'Open your cash drawer in Financial Accounting before recording cash transactions'; END IF;
  ELSE
   SELECT * INTO STRICT payment FROM public.pos_payment_intents WHERE id=(p_payload->>'paymentId')::uuid AND tenant_id=p_tenant AND actor_id=actor FOR UPDATE;
   IF payment.status<>'verified' OR payment.sale_id IS NOT NULL OR payment.method<>channel THEN RAISE EXCEPTION 'Verified unused provider payment required'; END IF;
   IF EXISTS(SELECT 1 FROM public.pos_refunds WHERE intent_id=payment.id) THEN RAISE EXCEPTION 'Payment refund already requested; sale cannot proceed'; END IF;
   quote:=public.zenithrx_pos_quote(p_tenant,p_payload);
   IF quote IS DISTINCT FROM payment.quote THEN RAISE EXCEPTION 'Paid quote differs from checkout; reconcile or refund payment before changing it'; END IF;
   delegated:=p_payload||jsonb_build_object('paymentMethod','Cash','cashTendered',payment.amount);
  END IF;
  -- The private clinical/stock command retains its original checks. Only this wrapper may substitute a verified tender.
  UPDATE public.pharmacy_operations SET request=delegated WHERE tenant_id=p_tenant AND request_id=p_key;
  result:=public.zenithrx_commit_operation_phase4(p_tenant,p_key,p_kind,delegated);
  SELECT * INTO STRICT sale FROM public.pos_transactions WHERE id=(result->'transaction'->>'id')::uuid;
  UPDATE public.pos_transactions SET payment_method=channel,metadata=metadata||jsonb_build_object('paymentId',payment.id,'providerTransactionId',payment.provider_transaction_id,'cashSessionId',drawer.id) WHERE id=sale.id;
  UPDATE public.pos_transaction_items i SET unit_cost_at_sale=d.cost_price FROM public.drugs d WHERE i.transaction_id=sale.id AND d.id=i.drug_id AND d.tenant_id=p_tenant;
  SELECT COALESCE(sum(i.quantity*i.unit_cost_at_sale),0) INTO cost FROM public.pos_transaction_items i WHERE transaction_id=sale.id;
  INSERT INTO public.pos_financial_entries(tenant_id,operation_id,sale_id,session_id,actor_id,kind,channel,amount,cost_amount,reason) VALUES(p_tenant,p_key,sale.id,drawer.id,actor,'sale',channel,sale.total_paid,cost,'Confirmed checkout');
  IF payment.id IS NOT NULL THEN UPDATE public.pos_payment_intents SET sale_id=sale.id,updated_at=now() WHERE id=payment.id; END IF;
  result:=result||jsonb_build_object('transaction',public.zenithrx_sale_snapshot(sale.id,p_tenant));
 ELSIF p_kind='refund_prepare' AND NULLIF(p_payload->>'paymentId','') IS NOT NULL THEN
  IF rank NOT IN ('Pharmacy Owner','Supervising Pharmacist') THEN RAISE EXCEPTION 'Supervisor authorization required' USING ERRCODE='42501'; END IF;
  SELECT * INTO STRICT payment FROM public.pos_payment_intents WHERE id=(p_payload->>'paymentId')::uuid AND tenant_id=p_tenant FOR UPDATE;
  IF payment.status<>'verified' OR payment.sale_id IS NOT NULL THEN RAISE EXCEPTION 'Verified unfulfilled payment required'; END IF;
  INSERT INTO public.pos_refunds(id,tenant_id,intent_id,actor_id,action,amount,disposition,reason,status) VALUES(p_key,p_tenant,payment.id,actor,'refund',payment.amount,'quarantine',reason,'prepared') RETURNING * INTO refund;
  result:=jsonb_build_object('refund',to_jsonb(refund));
 ELSIF p_kind IN ('refund_prepare','sale_reverse') THEN
  IF rank NOT IN ('Pharmacy Owner','Supervising Pharmacist') THEN RAISE EXCEPTION 'Supervisor authorization required' USING ERRCODE='42501'; END IF;
  SELECT * INTO STRICT sale FROM public.pos_transactions WHERE id=(p_payload->>'id')::uuid AND tenant_id=p_tenant FOR UPDATE;
  IF sale.status<>'completed' THEN RAISE EXCEPTION 'Completed sale required'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.pos_financial_entries WHERE sale_id=sale.id AND kind='sale') THEN RAISE EXCEPTION 'Historical sale needs reviewed financial migration before reversal'; END IF;
  IF sale.metadata->>'prescriptionId' IS NOT NULL THEN PERFORM public.zenithrx_require_clinician(p_tenant,actor); END IF;
  action:=COALESCE(p_payload->>'action','refund');disposition:=p_payload->>'disposition';
  IF action NOT IN ('refund','void') OR disposition NOT IN ('return_to_saleable_stock','quarantine','destruction') OR length(trim(reason))<3 THEN RAISE EXCEPTION 'Reversal action disposition and reason required'; END IF;
  IF action='void' AND (sale.payment_method<>'Cash' OR p_payload->'goodsNotHandedOver' IS DISTINCT FROM 'true'::jsonb OR disposition<>'return_to_saleable_stock') THEN RAISE EXCEPTION 'Void requires cash sale and confirmed goods not handed over'; END IF;
  IF p_kind='refund_prepare' THEN
   IF sale.payment_method='Cash' THEN RAISE EXCEPTION 'Cash reversal does not need a provider request'; END IF;
   SELECT * INTO STRICT payment FROM public.pos_payment_intents WHERE sale_id=sale.id AND tenant_id=p_tenant FOR UPDATE;
   INSERT INTO public.pos_refunds(id,tenant_id,sale_id,intent_id,actor_id,action,amount,disposition,reason,status) VALUES(p_key,p_tenant,sale.id,payment.id,actor,action,sale.total_paid,disposition,reason,'prepared') RETURNING * INTO refund;
   result:=jsonb_build_object('refund',to_jsonb(refund));
  ELSE
   IF sale.payment_method='Cash' THEN
    IF p_payload->'cashReturned' IS DISTINCT FROM 'true'::jsonb THEN RAISE EXCEPTION 'Confirm cash returned to customer'; END IF;
    SELECT * INTO drawer FROM public.pos_cash_sessions WHERE tenant_id=p_tenant AND actor_id=actor AND closed_at IS NULL FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'Open your cash drawer in Financial Accounting before recording cash transactions'; END IF;
    INSERT INTO public.pos_refunds(id,tenant_id,sale_id,actor_id,action,amount,disposition,reason,status) VALUES(p_key,p_tenant,sale.id,actor,action,sale.total_paid,disposition,reason,'verified') RETURNING * INTO refund;
   ELSE
    SELECT * INTO STRICT refund FROM public.pos_refunds WHERE id=(p_payload->>'refundId')::uuid AND sale_id=sale.id AND tenant_id=p_tenant FOR UPDATE;
    IF refund.status<>'verified' OR refund.action<>action OR refund.disposition<>disposition OR refund.reason<>reason THEN RAISE EXCEPTION 'Provider-confirmed matching refund required'; END IF;
   END IF;
   PERFORM 1 FROM public.drugs WHERE tenant_id=p_tenant AND id IN(SELECT drug_id FROM public.pos_transaction_items WHERE transaction_id=sale.id) ORDER BY id FOR UPDATE;
   FOR line IN SELECT * FROM public.pos_transaction_items WHERE transaction_id=sale.id AND tenant_id=p_tenant LOOP
    PERFORM public.zenithrx_assert_lot_balance(p_tenant,line.drug_id);
    IF jsonb_array_length(line.lot_allocations)=0 THEN RAISE EXCEPTION 'Original batch provenance required'; END IF;
    FOR allocation IN SELECT value FROM jsonb_array_elements(line.lot_allocations) LOOP
     SELECT * INTO STRICT lot FROM public.stock_lots WHERE id=(allocation->>'lotId')::uuid AND tenant_id=p_tenant AND drug_id=line.drug_id FOR UPDATE;
     qty:=(allocation->>'quantity')::integer;target_lot:=lot.id;
     IF disposition='return_to_saleable_stock' THEN
      IF lot.state<>'available' OR lot.expiry_date<current_date OR NOT EXISTS(SELECT 1 FROM public.stock_locations WHERE id=lot.location_id AND active) THEN RAISE EXCEPTION 'Unsafe return to saleable inventory'; END IF;
     ELSE
      INSERT INTO public.stock_locations(tenant_id,name) VALUES(p_tenant,'Returned goods quarantine') ON CONFLICT(tenant_id,name) DO UPDATE SET active=true RETURNING id INTO location;
      INSERT INTO public.stock_lots(tenant_id,drug_id,location_id,supplier_id,batch_number,expiry_date,quantity,state) VALUES(p_tenant,line.drug_id,location,lot.supplier_id,lot.batch_number,lot.expiry_date,0,'quarantined') ON CONFLICT(tenant_id,drug_id,batch_number,location_id) DO UPDATE SET state=public.stock_lots.state RETURNING id INTO target_lot;
     END IF;
     PERFORM public.zenithrx_lot_movement(target_lot,p_key,'return',qty,reason);
     IF disposition='destruction' THEN PERFORM public.zenithrx_lot_movement(target_lot,p_key,'destruction',-qty,reason); END IF;
    END LOOP;
    SELECT stock_qty INTO before_qty FROM public.drugs WHERE id=line.drug_id;
    qty:=CASE WHEN disposition='destruction' THEN 0 ELSE line.quantity END;
    UPDATE public.drugs SET stock_qty=stock_qty+qty WHERE id=line.drug_id;
    INSERT INTO public.stock_movements(tenant_id,drug_id,movement_type,quantity_change,stock_before,stock_after,reference_id,performed_by,notes,lot_allocations) VALUES(p_tenant,line.drug_id,'return',qty,before_qty,before_qty+qty,p_key::text,(SELECT id FROM public.users WHERE id=actor),reason||' / '||disposition,line.lot_allocations);
   END LOOP;
   SELECT COALESCE(sum(i.quantity*i.unit_cost_at_sale),0) INTO cost FROM public.pos_transaction_items i WHERE transaction_id=sale.id;
   INSERT INTO public.pos_financial_entries(tenant_id,operation_id,sale_id,refund_id,session_id,actor_id,kind,channel,amount,cost_amount,reason) VALUES(p_tenant,p_key,sale.id,refund.id,drawer.id,actor,action,sale.payment_method,-refund.amount,CASE WHEN disposition='return_to_saleable_stock' THEN -cost ELSE 0 END,reason);
   UPDATE public.pos_refunds SET status='committed',committed_at=now() WHERE id=refund.id;
   UPDATE public.pos_transactions SET status=CASE WHEN action='void' THEN 'voided' ELSE 'refunded' END,metadata=metadata||jsonb_build_object('reversal',p_payload,'reversedBy',actor,'reversedAt',now(),'refundId',refund.id) WHERE id=sale.id;
   result:=jsonb_build_object('transaction',public.zenithrx_sale_snapshot(sale.id,p_tenant));
  END IF;
 END IF;
 result:=COALESCE(result,'{}')||jsonb_build_object('committed',true,'operationId',p_key,'actorId',actor,'committedAt',now());
 UPDATE public.pharmacy_operations SET request=p_payload,result=result WHERE tenant_id=p_tenant AND request_id=p_key;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_commit_operation(uuid,uuid,text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.zenithrx_commit_operation(uuid,uuid,text,jsonb) TO authenticated;
COMMIT;
