-- Normalized patient orders and dose logs. No legacy identity is matched by phone.
BEGIN;
CREATE TABLE public.patient_subject_bindings (
 subject text PRIMARY KEY,
 patient_id uuid NOT NULL UNIQUE REFERENCES public.patient_profiles(id),
 approved_by text NOT NULL,
 approved_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.patient_subject_bindings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.patient_subject_bindings FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON public.patient_subject_bindings TO service_role;

CREATE TABLE public.patient_commands (
 patient_id uuid NOT NULL REFERENCES public.patient_profiles(id),
 request_id uuid NOT NULL,
 kind text NOT NULL,
 request jsonb NOT NULL,
 result jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(patient_id,request_id)
);
ALTER TABLE public.patient_commands ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.patient_commands FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.patient_commands TO service_role;
ALTER TABLE public.adherence_logs ADD COLUMN IF NOT EXISTS operation_id uuid;
CREATE UNIQUE INDEX adherence_operation_once ON public.adherence_logs(patient_id,operation_id) WHERE operation_id IS NOT NULL;

-- This API is exclusively called by the verified server session boundary.
CREATE FUNCTION public.zenithrx_patient_command(p_subject text,p_key uuid,p_kind text,p_payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
#variable_conflict use_variable
DECLARE
 patient uuid; tenant uuid; request public.patient_commands%ROWTYPE;
 d public.drugs%ROWTYPE; line jsonb; id uuid; qty integer; subtotal numeric:=0; result jsonb;
BEGIN
 SELECT patient_id INTO patient FROM public.patient_subject_bindings WHERE subject=p_subject;
 IF patient IS NULL THEN RAISE EXCEPTION 'Patient identity requires reviewed profile migration' USING ERRCODE='42501'; END IF;
 IF p_key IS NULL OR jsonb_typeof(p_payload) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Operation ID and payload required' USING ERRCODE='22023'; END IF;
 IF p_kind NOT IN ('order_create','dose_log','teleconsult_request') THEN RAISE EXCEPTION 'Unsupported patient operation' USING ERRCODE='22023'; END IF;
 INSERT INTO public.patient_commands(patient_id,request_id,kind,request) VALUES(patient,p_key,p_kind,p_payload) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT request FROM public.patient_commands WHERE patient_id=patient AND request_id=p_key FOR UPDATE;
 IF request.kind<>p_kind OR request.request<>p_payload THEN RAISE EXCEPTION 'Idempotency key already used for different input' USING ERRCODE='22023'; END IF;
 IF request.result IS NOT NULL THEN RETURN request.result; END IF;
 IF p_kind='order_create' THEN
  tenant:=(p_payload->>'pharmacyId')::uuid;
  IF jsonb_typeof(p_payload->'items') IS DISTINCT FROM 'array' OR jsonb_array_length(p_payload->'items') NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'One to 200 order lines required' USING ERRCODE='22023'; END IF;
  IF COALESCE(length(trim(p_payload->>'deliveryAddress')),0)<3 THEN RAISE EXCEPTION 'Delivery address required' USING ERRCODE='22023'; END IF;
  IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_payload->'items') v GROUP BY v->>'drugId' HAVING count(*)>1) THEN RAISE EXCEPTION 'Duplicate drug lines must be combined' USING ERRCODE='22023'; END IF;
  -- Orders request fulfillment; they do not claim stock reservation, payment or dispatch.
  INSERT INTO public.patient_orders(order_number,patient_id,pharmacy_id,total_amount_ugx,payment_status,payment_method,fulfillment_status,delivery_address)
  VALUES('ORD-'||p_key::text,patient,tenant,0,'Pending',p_payload->>'paymentMethod','Processing',p_payload->>'deliveryAddress') RETURNING patient_orders.id INTO id;
  FOR line IN SELECT value FROM jsonb_array_elements(p_payload->'items') LOOP
   SELECT * INTO STRICT d FROM public.drugs WHERE drugs.id=(line->>'drugId')::uuid AND tenant_id=tenant;
   qty:=(line->>'quantity')::integer;
   IF qty IS NULL OR qty<=0 OR qty>d.stock_qty OR d.expiry_date<current_date OR d.shelf_location ILIKE '%quarantine%' THEN RAISE EXCEPTION 'Order item is unavailable' USING ERRCODE='23514'; END IF;
   IF line ? 'unitPriceUgx' AND (line->>'unitPriceUgx')::numeric IS DISTINCT FROM d.selling_price THEN RAISE EXCEPTION 'Price changed; review current pharmacy price' USING ERRCODE='40001'; END IF;
   INSERT INTO public.patient_order_items(order_id,drug_id,drug_name,dosage,quantity,unit_price_ugx,total_ugx) VALUES(id,d.id,d.brand_name,'Pending pharmacist review',qty,d.selling_price,qty*d.selling_price);
   subtotal:=subtotal+qty*d.selling_price;
  END LOOP;
  UPDATE public.patient_orders SET total_amount_ugx=subtotal WHERE patient_orders.id=id;
  SELECT jsonb_build_object('order',to_jsonb(o)||jsonb_build_object('patient_order_items',(SELECT jsonb_agg(to_jsonb(i) ORDER BY i.id) FROM public.patient_order_items i WHERE order_id=id))) INTO result FROM public.patient_orders o WHERE o.id=id;
 ELSIF p_kind='dose_log' THEN
  PERFORM 1 FROM public.adherence_schedules WHERE adherence_schedules.id=(p_payload->>'scheduleId')::uuid AND patient_id=patient FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Schedule access denied' USING ERRCODE='42501'; END IF;
  IF NULLIF(p_payload->>'scheduledAt','') IS NULL THEN RAISE EXCEPTION 'Scheduled dose time required' USING ERRCODE='22023'; END IF;
  IF EXISTS(SELECT 1 FROM public.adherence_logs WHERE patient_id=patient AND schedule_id=(p_payload->>'scheduleId')::uuid AND scheduled_time=(p_payload->>'scheduledAt')::timestamptz) THEN RAISE EXCEPTION 'Dose occurrence already recorded; correction requires review' USING ERRCODE='23505'; END IF;
  INSERT INTO public.adherence_logs(schedule_id,patient_id,scheduled_time,status,notes,operation_id) VALUES((p_payload->>'scheduleId')::uuid,patient,(p_payload->>'scheduledAt')::timestamptz,p_payload->>'status',p_payload->>'notes',p_key) RETURNING adherence_logs.id INTO id;
  SELECT jsonb_build_object('dose',to_jsonb(l)) INTO result FROM public.adherence_logs l WHERE l.id=id;
 ELSE
  -- A request is not a booked video room. No meeting URL is fabricated.
  RAISE EXCEPTION 'Teleconsultation scheduling integration is unavailable; no appointment was booked' USING ERRCODE='0A000';
 END IF;
 result:=result||jsonb_build_object('committed',true,'operationId',p_key,'committedAt',now());
 UPDATE public.patient_commands SET result=result WHERE patient_id=patient AND request_id=p_key;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_patient_command(text,uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.zenithrx_patient_command(text,uuid,text,jsonb) TO service_role;
REVOKE INSERT,UPDATE,DELETE ON public.patient_orders,public.patient_order_items,public.adherence_logs FROM anon,authenticated;
COMMIT;
