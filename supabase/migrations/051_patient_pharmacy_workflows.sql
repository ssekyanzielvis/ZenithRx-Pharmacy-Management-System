BEGIN;
CREATE FUNCTION public.zenithrx_patient_staff_command(p_kind text,p_payload jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
#variable_conflict use_variable
DECLARE tenant uuid:=public.get_tenant_id();actor uuid:=auth.uid();rank text:=public.zenithrx_grant()->>'rank_role';rx public.patient_rx_submissions%ROWTYPE;o public.patient_orders%ROWTYPE;sale public.pos_transactions%ROWTYPE;target text:=p_payload->>'status';notes text:=trim(COALESCE(p_payload->>'notes',''));result jsonb;
BEGIN
 IF actor IS NULL OR tenant IS NULL OR public.zenithrx_grant()->>'role' IS DISTINCT FROM 'staff' THEN RAISE EXCEPTION 'Verified pharmacy staff required' USING ERRCODE='42501'; END IF;
 IF COALESCE(rank,'') NOT IN ('Pharmacy Owner','Supervising Pharmacist') THEN RAISE EXCEPTION 'Supervisor authorization required' USING ERRCODE='42501'; END IF;
 IF p_kind='settings' THEN
  INSERT INTO public.patient_portal_settings(tenant_id,published,accepting_requests,service_notice) VALUES(tenant,COALESCE((p_payload->>'published')::boolean,false),COALESCE((p_payload->>'acceptingRequests')::boolean,false),left(COALESCE(p_payload->>'notice','Contact pharmacy for hours and services.'),500)) ON CONFLICT(tenant_id) DO UPDATE SET published=excluded.published,accepting_requests=excluded.accepting_requests,service_notice=excluded.service_notice;
  INSERT INTO public.patient_portal_events(tenant_id,actor,kind,notes) VALUES(tenant,actor::text,'settings',p_payload::text);
  result:='{}';
 ELSIF p_kind='prescription_review' THEN
  PERFORM public.zenithrx_require_clinician(tenant,actor);
  SELECT * INTO STRICT rx FROM public.patient_rx_submissions WHERE id=(p_payload->>'id')::uuid AND pharmacy_id=tenant FOR UPDATE;
  IF rx.status<>'submitted' OR target NOT IN ('reviewed','rejected') OR length(notes)<10 OR p_payload->'documentReviewed' IS DISTINCT FROM 'true'::jsonb THEN RAISE EXCEPTION 'Current submission, document review and clinical notes required'; END IF;
  UPDATE public.patient_rx_submissions SET status=target,review_notes=notes,reviewed_by=actor,reviewed_at=now() WHERE id=rx.id RETURNING * INTO rx;
  INSERT INTO public.patient_inbox(patient_id,event_key,title,message) VALUES(rx.patient_id,'review:'||rx.id::text,'Prescription document '||target,notes||' Document review is not authorization to dispense.');
  INSERT INTO public.patient_portal_events(patient_id,tenant_id,actor,kind,record_id,notes) VALUES(rx.patient_id,tenant,actor::text,p_kind,rx.id,notes);result:=jsonb_build_object('prescription',to_jsonb(rx));
 ELSIF p_kind='order_status' THEN
  SELECT * INTO STRICT o FROM public.patient_orders WHERE id=(p_payload->>'id')::uuid AND pharmacy_id=tenant FOR UPDATE;
  IF length(notes)<5 OR o.fulfillment_status NOT IN ('Processing','Verified') OR target NOT IN ('Verified','Cancelled','Delivered') OR (o.fulfillment_status='Verified' AND target='Verified') THEN RAISE EXCEPTION 'Invalid or stale order transition'; END IF;
  IF target='Delivered' THEN
   IF p_payload->'recipientVerified' IS DISTINCT FROM 'true'::jsonb THEN RAISE EXCEPTION 'Verify recipient and handover before completion'; END IF;
   SELECT * INTO STRICT sale FROM public.pos_transactions WHERE id=(p_payload->>'saleId')::uuid AND tenant_id=tenant AND status='completed' FOR UPDATE;
   IF NOT EXISTS(SELECT 1 FROM public.pos_financial_entries WHERE sale_id=sale.id AND kind='sale') OR sale.total_paid<>o.total_amount_ugx THEN RAISE EXCEPTION 'Matching committed sale with financial evidence required'; END IF;
   IF EXISTS((SELECT drug_id,sum(quantity) AS qty,min(unit_price_ugx) AS price FROM public.patient_order_items WHERE order_id=o.id GROUP BY drug_id EXCEPT SELECT drug_id,sum(quantity),min(unit_price) FROM public.pos_transaction_items WHERE transaction_id=sale.id GROUP BY drug_id) UNION ALL (SELECT drug_id,sum(quantity),min(unit_price) FROM public.pos_transaction_items WHERE transaction_id=sale.id GROUP BY drug_id EXCEPT SELECT drug_id,sum(quantity),min(unit_price_ugx) FROM public.patient_order_items WHERE order_id=o.id GROUP BY drug_id)) THEN RAISE EXCEPTION 'Sale items differ from patient order'; END IF;
   IF lower(trim(sale.customer_name)) IS DISTINCT FROM (SELECT lower(trim(full_name)) FROM public.patient_profiles WHERE id=o.patient_id) THEN RAISE EXCEPTION 'Sale recipient differs from patient order'; END IF;
   UPDATE public.patient_orders SET portal_sale_id=sale.id,payment_status='Paid',payment_ref=sale.receipt_no,delivered_at=now(),delivery_type='Pharmacy Pickup' WHERE id=o.id;
  END IF;
  UPDATE public.patient_orders SET fulfillment_status=target,updated_at=now() WHERE id=o.id RETURNING * INTO o;
  INSERT INTO public.patient_inbox(patient_id,event_key,title,message) VALUES(o.patient_id,'status:'||o.id::text||':'||target,'Order '||CASE WHEN target='Verified' THEN 'accepted for processing' WHEN target='Delivered' THEN 'collected' ELSE target END,notes);
  INSERT INTO public.patient_portal_events(patient_id,tenant_id,actor,kind,record_id,notes) VALUES(o.patient_id,tenant,actor::text,p_kind,o.id,notes);result:=jsonb_build_object('order',to_jsonb(o));
 ELSE RAISE EXCEPTION 'Unsupported pharmacy action'; END IF;
 RETURN result||jsonb_build_object('committed',true);
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_patient_staff_command(text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.zenithrx_patient_staff_command(text,jsonb) TO authenticated;
CREATE FUNCTION public.zenithrx_patient_sale_reversal() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE o public.patient_orders%ROWTYPE;
BEGIN
 IF NEW.status IN ('refunded','voided') AND OLD.status IS DISTINCT FROM NEW.status THEN
  FOR o IN UPDATE public.patient_orders SET payment_status='Refunded',updated_at=now() WHERE portal_sale_id=NEW.id RETURNING * LOOP
   INSERT INTO public.patient_inbox(patient_id,event_key,title,message) VALUES(o.patient_id,'sale-reversal:'||NEW.id::text,'Payment reversed','The pharmacy recorded a '||NEW.status||' transaction. Contact the pharmacy for return details.') ON CONFLICT(event_key) DO NOTHING;
  END LOOP;
 END IF;RETURN NEW;
END $$;
CREATE TRIGGER patient_sale_reversal AFTER UPDATE OF status ON public.pos_transactions FOR EACH ROW EXECUTE FUNCTION public.zenithrx_patient_sale_reversal();
REVOKE ALL ON FUNCTION public.zenithrx_patient_sale_reversal() FROM PUBLIC,anon,authenticated,service_role;
COMMIT;
