-- Additive Phase 2 transaction boundary. Existing rows are never deleted or rewritten.
BEGIN;
CREATE TABLE public.pharmacy_operations (
 tenant_id uuid NOT NULL REFERENCES public.tenants(id),
 request_id uuid NOT NULL,
 actor_id uuid NOT NULL REFERENCES auth.users(id),
 kind text NOT NULL,
 request jsonb NOT NULL,
 result jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(tenant_id,request_id)
);
ALTER TABLE public.pharmacy_operations ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_operations ON public.pharmacy_operations FOR SELECT TO authenticated
 USING(tenant_id=public.get_tenant_id());
REVOKE ALL ON public.pharmacy_operations FROM anon,authenticated;
GRANT SELECT ON public.pharmacy_operations TO authenticated;
CREATE INDEX pharmacy_operations_created ON public.pharmacy_operations(tenant_id,created_at DESC);

ALTER TABLE public.pos_transactions ADD COLUMN IF NOT EXISTS operation_id uuid;
-- Historical headers may have been written without their lines/stock movements.
-- Do not silently certify them as completed during migration.
ALTER TABLE public.pos_transactions ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'legacy_unverified';
ALTER TABLE public.pos_transactions ADD COLUMN IF NOT EXISTS metadata jsonb NOT NULL DEFAULT '{}';
ALTER TABLE public.pos_transaction_items ADD COLUMN IF NOT EXISTS batch_number text;
ALTER TABLE public.pos_transaction_items ADD COLUMN IF NOT EXISTS batch_expiry date;
ALTER TABLE public.stock_movements ADD COLUMN IF NOT EXISTS batch_number text;
ALTER TABLE public.stock_movements ADD COLUMN IF NOT EXISTS batch_expiry date;
ALTER TABLE public.prescriptions ADD COLUMN IF NOT EXISTS verified_by uuid REFERENCES auth.users(id);
ALTER TABLE public.prescriptions ADD COLUMN IF NOT EXISTS verified_at timestamptz;
ALTER TABLE public.prescriptions ADD COLUMN IF NOT EXISTS metadata jsonb NOT NULL DEFAULT '{}';
ALTER TABLE public.prescriptions ADD COLUMN IF NOT EXISTS revision integer NOT NULL DEFAULT 1;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS revision integer NOT NULL DEFAULT 1;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS date_of_birth date;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS chronic_medications jsonb NOT NULL DEFAULT '[]';
CREATE UNIQUE INDEX pos_operation_once ON public.pos_transactions(tenant_id,operation_id) WHERE operation_id IS NOT NULL;
CREATE UNIQUE INDEX drugs_id_tenant ON public.drugs(id,tenant_id);
CREATE UNIQUE INDEX prescriptions_id_tenant ON public.prescriptions(id,tenant_id);
CREATE UNIQUE INDEX pos_transactions_id_tenant ON public.pos_transactions(id,tenant_id);
ALTER TABLE public.prescription_items ADD CONSTRAINT rx_item_tenant_parent FOREIGN KEY(prescription_id,tenant_id) REFERENCES public.prescriptions(id,tenant_id) NOT VALID;
ALTER TABLE public.prescription_items ADD CONSTRAINT rx_item_tenant_drug FOREIGN KEY(drug_id,tenant_id) REFERENCES public.drugs(id,tenant_id) NOT VALID;
ALTER TABLE public.prescription_items ADD CONSTRAINT rx_dispensed_bounds CHECK(dispensed_qty<=quantity) NOT VALID;
ALTER TABLE public.pos_transaction_items ADD CONSTRAINT sale_item_tenant_parent FOREIGN KEY(transaction_id,tenant_id) REFERENCES public.pos_transactions(id,tenant_id) NOT VALID;
ALTER TABLE public.pos_transaction_items ADD CONSTRAINT sale_item_tenant_drug FOREIGN KEY(drug_id,tenant_id) REFERENCES public.drugs(id,tenant_id) NOT VALID;
ALTER TABLE public.stock_movements ADD CONSTRAINT movement_tenant_drug FOREIGN KEY(drug_id,tenant_id) REFERENCES public.drugs(id,tenant_id) NOT VALID;

CREATE FUNCTION public.zenithrx_rx_snapshot(p_id uuid,p_tenant uuid) RETURNS jsonb
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
 SELECT to_jsonb(r)||jsonb_build_object('prescription_items',COALESCE((SELECT jsonb_agg(to_jsonb(i) ORDER BY i.id) FROM public.prescription_items i WHERE i.prescription_id=r.id AND i.tenant_id=p_tenant),'[]'))
 FROM public.prescriptions r WHERE r.id=p_id AND r.tenant_id=p_tenant;
$$;
CREATE FUNCTION public.zenithrx_sale_snapshot(p_id uuid,p_tenant uuid) RETURNS jsonb
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
 SELECT to_jsonb(t)||jsonb_build_object('pos_transaction_items',COALESCE((SELECT jsonb_agg(to_jsonb(i) ORDER BY i.id) FROM public.pos_transaction_items i WHERE i.transaction_id=t.id AND i.tenant_id=p_tenant),'[]'))
 FROM public.pos_transactions t WHERE t.id=p_id AND t.tenant_id=p_tenant;
$$;

CREATE FUNCTION public.zenithrx_commit_operation(p_tenant uuid,p_key uuid,p_kind text,p_payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
#variable_conflict use_variable
DECLARE
 g jsonb:=public.zenithrx_grant(); op public.pharmacy_operations%ROWTYPE;
 rank text:=g->>'rank_role'; actor uuid:=auth.uid(); profile_id uuid;
 d public.drugs%ROWTYPE; rx public.prescriptions%ROWTYPE; sale public.pos_transactions%ROWTYPE; customer public.customers%ROWTYPE;
 line jsonb; lines jsonb; item public.prescription_items%ROWTYPE;
 id uuid; drug_id uuid; qty integer; before_qty integer; target_qty integer;
 subtotal numeric:=0; discount numeric:=0; total numeric:=0; result jsonb; payload jsonb;
BEGIN
 IF g IS NULL OR g->>'role'<>'staff' OR public.get_tenant_id() IS DISTINCT FROM p_tenant THEN RAISE EXCEPTION 'Tenant access denied' USING ERRCODE='42501'; END IF;
 IF p_key IS NULL OR p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' THEN RAISE EXCEPTION 'Operation key and object payload required' USING ERRCODE='22023'; END IF;
 IF p_kind NOT IN ('sale','dispense','inventory','prescription_create','prescription_verify','prescription_cancel','prescription_amend','sale_reverse','purchase_order_create','customer_save') THEN RAISE EXCEPTION 'Unsupported operation' USING ERRCODE='22023'; END IF;
 IF p_kind='customer_save' AND rank NOT IN ('Pharmacy Owner','Supervising Pharmacist','Assistant Pharmacist') THEN RAISE EXCEPTION 'Patient profile permission required' USING ERRCODE='42501'; END IF;
 IF p_kind='purchase_order_create' AND rank NOT IN ('Pharmacy Owner','Supervising Pharmacist','Store & Inventory Manager') THEN RAISE EXCEPTION 'Procurement permission required' USING ERRCODE='42501'; END IF;
 IF p_kind IN ('sale','sale_reverse') AND rank NOT IN ('Pharmacy Owner','Supervising Pharmacist','Assistant Pharmacist','POS Cashier / Dispenser') THEN RAISE EXCEPTION 'Sale permission required' USING ERRCODE='42501'; END IF;
 IF p_kind='sale_reverse' AND rank NOT IN ('Pharmacy Owner','Supervising Pharmacist') THEN RAISE EXCEPTION 'Supervisor authorization required' USING ERRCODE='42501'; END IF;
 IF (p_kind LIKE 'prescription_%' OR p_kind='dispense') AND rank NOT IN ('Pharmacy Owner','Supervising Pharmacist','Assistant Pharmacist') THEN RAISE EXCEPTION 'Clinical permission required' USING ERRCODE='42501'; END IF;
 IF p_kind='inventory' AND rank NOT IN ('Pharmacy Owner','Supervising Pharmacist','Store & Inventory Manager') THEN RAISE EXCEPTION 'Inventory permission required' USING ERRCODE='42501'; END IF;
 INSERT INTO public.pharmacy_operations(tenant_id,request_id,actor_id,kind,request) VALUES(p_tenant,p_key,actor,p_kind,p_payload) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT op FROM public.pharmacy_operations WHERE tenant_id=p_tenant AND request_id=p_key FOR UPDATE;
 IF op.actor_id<>actor OR op.kind<>p_kind OR op.request<>p_payload THEN RAISE EXCEPTION 'Idempotency key already used for different input' USING ERRCODE='22023'; END IF;
 IF op.result IS NOT NULL THEN RETURN op.result; END IF;
 SELECT u.id INTO profile_id FROM public.users u WHERE u.id=actor AND u.tenant_id=p_tenant;

 IF p_kind='customer_save' THEN
  id:=NULLIF(p_payload->>'id','')::uuid;
  IF id IS NULL THEN
   INSERT INTO public.customers(tenant_id,name,phone) VALUES(p_tenant,p_payload->>'name',p_payload->>'phone') RETURNING * INTO customer;
   id:=customer.id;
  ELSE
   SELECT * INTO STRICT customer FROM public.customers WHERE customers.id=id AND tenant_id=p_tenant FOR UPDATE;
   IF customer.revision IS DISTINCT FROM (p_payload->>'expectedRevision')::integer THEN RAISE EXCEPTION 'Patient profile changed; reload before saving' USING ERRCODE='40001'; END IF;
  END IF;
  IF jsonb_typeof(COALESCE(p_payload->'chronicMedications','[]'))<>'array' THEN RAISE EXCEPTION 'Medication history must be an array' USING ERRCODE='22023'; END IF;
  UPDATE public.customers SET name=p_payload->>'name',phone=p_payload->>'phone',email=NULLIF(p_payload->>'email',''),age=NULLIF(p_payload->>'age','0')::integer,gender=lower(p_payload->>'gender'),blood_group=NULLIF(p_payload->>'bloodGroup',''),
   allergies=ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_payload->'allergies','[]'))),chronic_conditions=ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_payload->'chronicConditions','[]'))),
   insurance_provider=NULLIF(p_payload->>'insuranceProvider',''),policy_number=NULLIF(p_payload->>'policyNumber',''),date_of_birth=NULLIF(p_payload->>'dateOfBirth','')::date,chronic_medications=COALESCE(p_payload->'chronicMedications','[]'),revision=revision+1
  WHERE customers.id=id AND tenant_id=p_tenant RETURNING * INTO customer;
  result:=jsonb_build_object('customer',to_jsonb(customer));
 ELSIF p_kind='purchase_order_create' THEN
  id:=gen_random_uuid();lines:=p_payload->'items';
  IF jsonb_typeof(lines) IS DISTINCT FROM 'array' OR jsonb_array_length(lines)=0 OR jsonb_array_length(lines)>200 THEN RAISE EXCEPTION 'One to 200 purchase order lines required' USING ERRCODE='22023'; END IF;
  INSERT INTO public.purchase_orders(id,tenant_id,po_number,supplier_name,supplier_email,status,total_amount,created_by)
  VALUES(id,p_tenant,'PO-'||p_key::text,p_payload->>'supplierName',p_payload->>'supplierEmail','draft',0,profile_id);
  FOR line IN SELECT value FROM jsonb_array_elements(lines) LOOP
   SELECT * INTO STRICT d FROM public.drugs WHERE drugs.id=(line->>'drugId')::uuid AND tenant_id=p_tenant;
   qty:=(line->>'orderQty')::integer;
   IF qty IS NULL OR qty<=0 OR d.cost_price<0 THEN RAISE EXCEPTION 'Valid order quantity and cost required' USING ERRCODE='22023'; END IF;
   INSERT INTO public.purchase_order_items(purchase_order_id,drug_id,brand_name,current_stock,order_qty,unit_cost) VALUES(id,d.id,d.brand_name,d.stock_qty,qty,d.cost_price);
   subtotal:=subtotal+qty*d.cost_price;
  END LOOP;
  UPDATE public.purchase_orders SET total_amount=subtotal WHERE purchase_orders.id=id;
  SELECT jsonb_build_object('purchaseOrder',to_jsonb(v)||jsonb_build_object('purchase_order_items',(SELECT jsonb_agg(to_jsonb(i) ORDER BY i.id) FROM public.purchase_order_items i WHERE purchase_order_id=id))) INTO result FROM public.purchase_orders v WHERE v.id=id AND tenant_id=p_tenant;
 ELSIF p_kind='inventory' THEN
  id:=NULLIF(p_payload->>'id','')::uuid;
  IF id IS NULL THEN
   id:=gen_random_uuid();
   INSERT INTO public.drugs(id,tenant_id,brand_name,generic_name,barcode,batch_number,category,shelf_location,cost_price,selling_price,stock_qty,reorder_level,expiry_date,manufacturer,prescription_required,unit)
   VALUES(id,p_tenant,p_payload->>'brandName',p_payload->>'genericName',p_payload->>'barcode',p_payload->>'batchNumber',p_payload->>'category',p_payload->>'shelfLocation',(p_payload->>'costPrice')::numeric,(p_payload->>'sellingPrice')::numeric,0,COALESCE((p_payload->>'reorderLevel')::integer,0),(p_payload->>'expiryDate')::date,p_payload->>'manufacturer',COALESCE((p_payload->>'prescriptionRequired')::boolean,false),p_payload->>'unit');
  END IF;
  SELECT * INTO STRICT d FROM public.drugs WHERE drugs.id=id AND tenant_id=p_tenant FOR UPDATE;
  IF p_payload ? 'expectedStock' AND d.stock_qty IS DISTINCT FROM (p_payload->>'expectedStock')::integer THEN RAISE EXCEPTION 'Stock changed; reload and review adjustment' USING ERRCODE='40001'; END IF;
  target_qty:=COALESCE((p_payload->>'stockQty')::integer,d.stock_qty);
  IF target_qty<0 OR (target_qty<>d.stock_qty AND COALESCE(length(p_payload->>'reason'),0)<3) THEN RAISE EXCEPTION 'Nonnegative stock and adjustment reason required' USING ERRCODE='22023'; END IF;
  IF p_payload ? 'id' AND p_payload ? 'stockQty' AND NOT p_payload ? 'expectedStock' THEN RAISE EXCEPTION 'Expected stock required' USING ERRCODE='22023'; END IF;
  UPDATE public.drugs SET stock_qty=target_qty,
   brand_name=COALESCE(p_payload->>'brandName',brand_name),generic_name=COALESCE(p_payload->>'genericName',generic_name),
   barcode=COALESCE(p_payload->>'barcode',barcode),batch_number=COALESCE(p_payload->>'batchNumber',batch_number),
   category=COALESCE(p_payload->>'category',category),manufacturer=COALESCE(p_payload->>'manufacturer',manufacturer),
   prescription_required=COALESCE((p_payload->>'prescriptionRequired')::boolean,prescription_required),unit=COALESCE(p_payload->>'unit',unit),
   selling_price=COALESCE((p_payload->>'sellingPrice')::numeric,selling_price),cost_price=COALESCE((p_payload->>'costPrice')::numeric,cost_price),
   reorder_level=COALESCE((p_payload->>'reorderLevel')::integer,reorder_level),shelf_location=COALESCE(p_payload->>'shelfLocation',shelf_location),
   expiry_date=COALESCE((p_payload->>'expiryDate')::date,expiry_date) WHERE drugs.id=id AND tenant_id=p_tenant;
  IF target_qty<>d.stock_qty THEN
   INSERT INTO public.stock_movements(tenant_id,drug_id,movement_type,quantity_change,stock_before,stock_after,reference_id,notes,performed_by) VALUES(p_tenant,id,'adjustment',target_qty-d.stock_qty,d.stock_qty,target_qty,p_key::text,p_payload->>'reason',profile_id);
  END IF;
  SELECT jsonb_build_object('drug',to_jsonb(v)) INTO result FROM public.drugs v WHERE v.id=id;

 ELSIF p_kind='prescription_create' THEN
  id:=gen_random_uuid(); lines:=p_payload->'medications';
  IF jsonb_typeof(lines) IS DISTINCT FROM 'array' OR jsonb_array_length(lines)=0 THEN RAISE EXCEPTION 'Medication items required' USING ERRCODE='22023'; END IF;
  IF EXISTS(SELECT 1 FROM jsonb_array_elements(lines) v GROUP BY v->>'drugId' HAVING count(*)>1) THEN RAISE EXCEPTION 'Duplicate prescription drug lines require clinical reconciliation' USING ERRCODE='22023'; END IF;
  INSERT INTO public.prescriptions(id,tenant_id,rx_number,patient_name,patient_age,patient_gender,patient_phone,doctor_name,doctor_licence,hospital_name,date,status,notes,created_by,metadata)
  VALUES(id,p_tenant,COALESCE(NULLIF(p_payload->>'rxNumber',''),'RX-'||id::text),p_payload->>'patientName',NULLIF(p_payload->>'patientAge','0')::integer,lower(p_payload->>'patientGender'),p_payload->>'patientPhone',p_payload->>'doctorName',p_payload->>'doctorLicence',p_payload->>'hospitalName',COALESCE((p_payload->>'date')::date,current_date),'pending',p_payload->>'notes',profile_id,p_payload-ARRAY['id','status','verifiedBy','verifiedAt','amountPaid','outstandingBalance','partialDispensingHistory']);
  FOR line IN SELECT value FROM jsonb_array_elements(lines) LOOP
   SELECT * INTO STRICT d FROM public.drugs WHERE drugs.id=(line->>'drugId')::uuid AND tenant_id=p_tenant;
   qty:=(line->>'quantity')::integer;
   IF qty IS NULL OR qty<=0 THEN RAISE EXCEPTION 'Positive prescribed quantity required' USING ERRCODE='22023'; END IF;
   INSERT INTO public.prescription_items(prescription_id,tenant_id,drug_id,drug_name,dosage,frequency,duration,quantity,unit_price) VALUES(id,p_tenant,d.id,d.brand_name,line->>'dosage',line->>'frequency',line->>'duration',qty,d.selling_price);
   subtotal:=subtotal+qty*d.selling_price;
  END LOOP;
  UPDATE public.prescriptions SET total_cost=subtotal WHERE prescriptions.id=id;
  result:=jsonb_build_object('prescription',public.zenithrx_rx_snapshot(id,p_tenant));

 ELSIF p_kind IN ('prescription_verify','prescription_cancel','prescription_amend') THEN
  id:=(p_payload->>'id')::uuid;
  SELECT * INTO STRICT rx FROM public.prescriptions WHERE prescriptions.id=id AND tenant_id=p_tenant FOR UPDATE;
  IF rx.revision IS DISTINCT FROM (p_payload->>'expectedRevision')::integer THEN RAISE EXCEPTION 'Prescription changed; reload before updating' USING ERRCODE='40001'; END IF;
  IF rx.status IN ('dispensed','cancelled') THEN RAISE EXCEPTION 'Prescription is closed' USING ERRCODE='22023'; END IF;
  IF p_kind<>'prescription_verify' AND COALESCE(length(p_payload->>'reason'),0)<3 THEN RAISE EXCEPTION 'Clinical reason required' USING ERRCODE='22023'; END IF;
  UPDATE public.prescriptions SET
   verified_by=CASE WHEN p_kind='prescription_verify' THEN actor ELSE NULL END,
   verified_at=CASE WHEN p_kind='prescription_verify' THEN now() ELSE NULL END,
   status=CASE WHEN p_kind='prescription_cancel' THEN 'cancelled' ELSE status END,
   notes=CASE WHEN p_kind='prescription_amend' THEN p_payload->>'notes' ELSE notes END,
   metadata=metadata||jsonb_build_object('lastClinicalAction',p_payload||jsonb_build_object('actor',actor,'kind',p_kind,'at',now())),revision=revision+1
  WHERE prescriptions.id=id;
  result:=jsonb_build_object('prescription',public.zenithrx_rx_snapshot(id,p_tenant));

 ELSIF p_kind IN ('sale','dispense') THEN
  lines:=p_payload->'items';
  IF jsonb_typeof(lines) IS DISTINCT FROM 'array' OR jsonb_array_length(lines)=0 OR jsonb_array_length(lines)>200 THEN RAISE EXCEPTION 'One to 200 items required' USING ERRCODE='22023'; END IF;
  IF EXISTS(SELECT 1 FROM jsonb_array_elements(lines) v GROUP BY v->>'drugId' HAVING count(*)>1) THEN RAISE EXCEPTION 'Duplicate drug lines must be combined' USING ERRCODE='22023'; END IF;
  id:=NULLIF(p_payload->>'prescriptionId','')::uuid;
  IF id IS NOT NULL THEN
   SELECT * INTO STRICT rx FROM public.prescriptions WHERE prescriptions.id=id AND tenant_id=p_tenant FOR UPDATE;
   IF rx.status NOT IN ('pending','partially_dispensed') OR rx.verified_by IS NULL THEN RAISE EXCEPTION 'Open verified prescription required' USING ERRCODE='22023'; END IF;
   IF p_payload ? 'expectedRevision' AND rx.revision IS DISTINCT FROM (p_payload->>'expectedRevision')::integer THEN RAISE EXCEPTION 'Prescription changed; reload before dispensing' USING ERRCODE='40001'; END IF;
  ELSIF p_kind='dispense' THEN RAISE EXCEPTION 'Prescription required' USING ERRCODE='22023'; END IF;
  -- Every stock writer acquires the same ascending row lock order.
  PERFORM 1 FROM public.drugs WHERE tenant_id=p_tenant AND drugs.id IN (SELECT (v->>'drugId')::uuid FROM jsonb_array_elements(lines) v) ORDER BY drugs.id FOR UPDATE;
  FOR line IN SELECT value FROM jsonb_array_elements(lines) LOOP
   SELECT * INTO STRICT d FROM public.drugs WHERE drugs.id=(line->>'drugId')::uuid AND tenant_id=p_tenant;
   qty:=(line->>'quantity')::integer;
   IF qty IS NULL OR qty<=0 OR d.stock_qty<qty OR d.expiry_date<current_date OR d.shelf_location ILIKE '%quarantine%' THEN RAISE EXCEPTION 'Insufficient, expired or quarantined stock' USING ERRCODE='23514'; END IF;
   IF line ? 'unitPrice' AND (line->>'unitPrice')::numeric IS DISTINCT FROM d.selling_price THEN RAISE EXCEPTION 'Price changed; review current price' USING ERRCODE='40001'; END IF;
   IF d.prescription_required AND id IS NULL THEN RAISE EXCEPTION 'Prescription-only medicine requires verified prescription' USING ERRCODE='22023'; END IF;
   IF id IS NOT NULL THEN
    SELECT * INTO STRICT item FROM public.prescription_items WHERE prescription_id=id AND tenant_id=p_tenant AND prescription_items.drug_id=d.id FOR UPDATE;
    IF item.dispensed_qty+qty>item.quantity THEN RAISE EXCEPTION 'Dispensing exceeds prescribed quantity' USING ERRCODE='23514'; END IF;
   END IF;
   subtotal:=subtotal+qty*d.selling_price;
  END LOOP;
  discount:=COALESCE((p_payload->>'discount')::numeric,0);
  IF discount<0 OR discount>subtotal OR (rank='POS Cashier / Dispenser' AND discount>subtotal*0.075) THEN RAISE EXCEPTION 'Discount exceeds authorization' USING ERRCODE='22023'; END IF;
  total:=subtotal-discount;
  IF p_kind='sale' AND (p_payload->>'paymentMethod' IS DISTINCT FROM 'Cash' OR COALESCE((p_payload->>'cashTendered')::numeric,-1)<total) THEN RAISE EXCEPTION 'Verified cash tender required; external settlements require provider reconciliation' USING ERRCODE='22023'; END IF;
  IF p_kind='sale' THEN
   INSERT INTO public.pos_transactions(tenant_id,receipt_no,customer_name,customer_phone,subtotal,total_paid,payment_method,cashier_id,cashier_name,timestamp,operation_id,discount_amount,insurance_copay_amount,metadata,status)
   VALUES(p_tenant,'REC-'||p_key::text,COALESCE(NULLIF(p_payload->>'customerName',''),'Walk-In Customer'),p_payload->>'customerPhone',subtotal,total,'Cash',profile_id,COALESCE((SELECT full_name FROM public.users WHERE users.id=profile_id),actor::text),now()::text,p_key,discount,total,jsonb_build_object('prescriptionId',id,'cashTendered',(p_payload->>'cashTendered')::numeric),'completed') RETURNING * INTO sale;
  END IF;
  FOR line IN SELECT value FROM jsonb_array_elements(lines) LOOP
   SELECT * INTO STRICT d FROM public.drugs WHERE drugs.id=(line->>'drugId')::uuid AND tenant_id=p_tenant;
   qty:=(line->>'quantity')::integer;
   UPDATE public.drugs SET stock_qty=stock_qty-qty WHERE drugs.id=d.id AND tenant_id=p_tenant;
   INSERT INTO public.stock_movements(tenant_id,drug_id,movement_type,quantity_change,stock_before,stock_after,reference_id,performed_by,notes,batch_number,batch_expiry) VALUES(p_tenant,d.id,'sale',-qty,d.stock_qty,d.stock_qty-qty,p_key::text,profile_id,p_kind,d.batch_number,d.expiry_date);
   IF p_kind='sale' THEN INSERT INTO public.pos_transaction_items(transaction_id,tenant_id,drug_id,brand_name,unit_price,quantity,total,is_prescription,batch_number,batch_expiry) VALUES(sale.id,p_tenant,d.id,d.brand_name,d.selling_price,qty,d.selling_price*qty,id IS NOT NULL,d.batch_number,d.expiry_date); END IF;
   IF id IS NOT NULL THEN UPDATE public.prescription_items SET dispensed_qty=dispensed_qty+qty,status=CASE WHEN dispensed_qty+qty=quantity THEN 'dispensed' ELSE 'pending' END WHERE prescription_id=id AND tenant_id=p_tenant AND prescription_items.drug_id=d.id; END IF;
  END LOOP;
  IF id IS NOT NULL THEN UPDATE public.prescriptions SET status=CASE WHEN EXISTS(SELECT 1 FROM public.prescription_items WHERE prescription_id=id AND dispensed_qty<quantity) THEN 'partially_dispensed' ELSE 'dispensed' END,revision=revision+1 WHERE prescriptions.id=id; END IF;
  result:=jsonb_build_object('transaction',CASE WHEN p_kind='sale' THEN public.zenithrx_sale_snapshot(sale.id,p_tenant) ELSE NULL END,'prescription',public.zenithrx_rx_snapshot(id,p_tenant));

 ELSIF p_kind='sale_reverse' THEN
  SELECT * INTO STRICT sale FROM public.pos_transactions WHERE pos_transactions.id=(p_payload->>'id')::uuid AND tenant_id=p_tenant FOR UPDATE;
  IF sale.status<>'completed' OR COALESCE(length(p_payload->>'reason'),0)<3 THEN RAISE EXCEPTION 'Completed sale and reversal reason required' USING ERRCODE='22023'; END IF;
  IF sale.metadata->>'prescriptionId' IS NOT NULL THEN RAISE EXCEPTION 'Prescription returns require clinical review; no stock was changed' USING ERRCODE='22023'; END IF;
  IF p_payload->>'disposition' NOT IN ('return_to_saleable_stock','quarantine','destruction') THEN RAISE EXCEPTION 'Return disposition required' USING ERRCODE='22023'; END IF;
  PERFORM 1 FROM public.drugs WHERE tenant_id=p_tenant AND drugs.id IN(SELECT i.drug_id FROM public.pos_transaction_items i WHERE transaction_id=sale.id) ORDER BY drugs.id FOR UPDATE;
  FOR line IN SELECT to_jsonb(i) FROM public.pos_transaction_items i WHERE transaction_id=sale.id AND tenant_id=p_tenant LOOP
   SELECT * INTO STRICT d FROM public.drugs WHERE drugs.id=(line->>'drug_id')::uuid AND tenant_id=p_tenant;
   qty:=(line->>'quantity')::integer;
   IF p_payload->>'disposition'='return_to_saleable_stock' THEN
    IF d.expiry_date<current_date OR d.shelf_location ILIKE '%quarantine%' THEN RAISE EXCEPTION 'Unsafe return to saleable inventory' USING ERRCODE='23514'; END IF;
    UPDATE public.drugs SET stock_qty=stock_qty+qty WHERE drugs.id=d.id;
    INSERT INTO public.stock_movements(tenant_id,drug_id,movement_type,quantity_change,stock_before,stock_after,reference_id,performed_by,notes) VALUES(p_tenant,d.id,'return',qty,d.stock_qty,d.stock_qty+qty,p_key::text,profile_id,p_payload->>'reason');
   END IF;
  END LOOP;
  UPDATE public.pos_transactions SET status='refunded',metadata=metadata||jsonb_build_object('reversal',p_payload,'reversedBy',actor,'reversedAt',now()) WHERE pos_transactions.id=sale.id;
  result:=jsonb_build_object('transaction',public.zenithrx_sale_snapshot(sale.id,p_tenant));
 END IF;
 result:=result||jsonb_build_object('operationId',p_key,'committed',true,'committedAt',now(),'actorId',actor,'movements',COALESCE((SELECT jsonb_agg(to_jsonb(m) ORDER BY m.id) FROM public.stock_movements m WHERE m.tenant_id=p_tenant AND m.reference_id=p_key::text),'[]'::jsonb));
 UPDATE public.pharmacy_operations SET result=result WHERE tenant_id=p_tenant AND request_id=p_key;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_commit_operation(uuid,uuid,text,jsonb),public.zenithrx_rx_snapshot(uuid,uuid),public.zenithrx_sale_snapshot(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.zenithrx_commit_operation(uuid,uuid,text,jsonb),public.zenithrx_rx_snapshot(uuid,uuid),public.zenithrx_sale_snapshot(uuid,uuid) TO authenticated;
-- RLS does not protect against piecemeal legitimate-role writes; remove that path too.
REVOKE INSERT,UPDATE,DELETE ON public.drugs,public.stock_movements,public.pos_transactions,public.pos_transaction_items,public.prescriptions,public.prescription_items FROM anon,authenticated;
REVOKE INSERT,UPDATE,DELETE ON public.purchase_orders,public.purchase_order_items FROM anon,authenticated;
REVOKE INSERT,UPDATE,DELETE ON public.customers FROM anon,authenticated;
COMMIT;
