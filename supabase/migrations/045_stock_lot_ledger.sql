-- Phase 3: additive canonical lots. Legacy balances require explicit reviewed adoption.
BEGIN;
CREATE TABLE public.stock_suppliers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES public.tenants(id),
 name text NOT NULL CHECK(length(trim(name))>0), reference text NOT NULL,
 active boolean NOT NULL DEFAULT true, UNIQUE(tenant_id,reference), UNIQUE(id,tenant_id)
);
CREATE TABLE public.stock_locations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES public.tenants(id),
 name text NOT NULL CHECK(length(trim(name))>0), active boolean NOT NULL DEFAULT true,
 UNIQUE(tenant_id,name), UNIQUE(id,tenant_id)
);
CREATE TABLE public.stock_lots (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL,
 drug_id uuid NOT NULL, location_id uuid NOT NULL, supplier_id uuid,
 batch_number text NOT NULL CHECK(length(trim(batch_number))>0), expiry_date date NOT NULL,
 quantity integer NOT NULL CHECK(quantity>=0), revision integer NOT NULL DEFAULT 1,
 state text NOT NULL DEFAULT 'available' CHECK(state IN ('available','quarantined','recalled','restricted','damaged','returned','destroyed')),
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(drug_id,tenant_id) REFERENCES public.drugs(id,tenant_id),
 FOREIGN KEY(location_id,tenant_id) REFERENCES public.stock_locations(id,tenant_id),
 FOREIGN KEY(supplier_id,tenant_id) REFERENCES public.stock_suppliers(id,tenant_id),
 UNIQUE(id,tenant_id), UNIQUE(tenant_id,drug_id,batch_number,location_id)
);
CREATE INDEX stock_lots_fefo ON public.stock_lots(tenant_id,drug_id,expiry_date,id) WHERE state='available' AND quantity>0;
CREATE FUNCTION public.zenithrx_check_batch_identity() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
 IF EXISTS(SELECT 1 FROM public.stock_lots l WHERE l.tenant_id=NEW.tenant_id AND l.drug_id=NEW.drug_id AND l.batch_number=NEW.batch_number AND l.id<>NEW.id AND (l.expiry_date IS DISTINCT FROM NEW.expiry_date OR l.supplier_id IS DISTINCT FROM NEW.supplier_id)) THEN RAISE EXCEPTION 'Manufacturer batch identity conflicts across locations'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER stock_batch_identity BEFORE INSERT OR UPDATE OF batch_number,expiry_date,supplier_id ON public.stock_lots FOR EACH ROW EXECUTE FUNCTION public.zenithrx_check_batch_identity();
REVOKE ALL ON FUNCTION public.zenithrx_check_batch_identity() FROM PUBLIC,anon,authenticated;
CREATE TABLE public.stock_lot_movements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, lot_id uuid NOT NULL,
 operation_id uuid NOT NULL, actor_id uuid NOT NULL REFERENCES auth.users(id),
 kind text NOT NULL, quantity_change integer NOT NULL, quantity_before integer NOT NULL, quantity_after integer NOT NULL,
 reason text NOT NULL, related_lot_id uuid, created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(lot_id,tenant_id) REFERENCES public.stock_lots(id,tenant_id),
 CHECK(quantity_before>=0 AND quantity_after>=0 AND quantity_after=quantity_before+quantity_change)
);
CREATE INDEX stock_lot_movements_operation ON public.stock_lot_movements(tenant_id,operation_id);
CREATE TABLE public.stock_receipts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, supplier_id uuid NOT NULL,
 purchase_order_id uuid NOT NULL, reference text NOT NULL CHECK(length(trim(reference))>0),
 operation_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(supplier_id,tenant_id) REFERENCES public.stock_suppliers(id,tenant_id),
 UNIQUE(tenant_id,supplier_id,reference)
);
CREATE UNIQUE INDEX purchase_orders_id_tenant ON public.purchase_orders(id,tenant_id);
ALTER TABLE public.stock_receipts ADD CONSTRAINT receipt_tenant_order FOREIGN KEY(purchase_order_id,tenant_id) REFERENCES public.purchase_orders(id,tenant_id);
ALTER TABLE public.purchase_orders ADD COLUMN stock_supplier_id uuid;
ALTER TABLE public.purchase_orders ADD CONSTRAINT po_stock_supplier FOREIGN KEY(stock_supplier_id,tenant_id) REFERENCES public.stock_suppliers(id,tenant_id) NOT VALID;
ALTER TABLE public.purchase_order_items ADD COLUMN received_quantity integer NOT NULL DEFAULT 0 CHECK(received_quantity>=0);
CREATE TABLE public.stock_receipt_lines (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), receipt_id uuid NOT NULL REFERENCES public.stock_receipts(id),
 tenant_id uuid NOT NULL, order_item_id uuid NOT NULL REFERENCES public.purchase_order_items(id),
 lot_id uuid NOT NULL, quantity integer NOT NULL CHECK(quantity>0),
 FOREIGN KEY(lot_id,tenant_id) REFERENCES public.stock_lots(id,tenant_id)
);
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['stock_suppliers','stock_locations','stock_lots','stock_lot_movements','stock_receipts','stock_receipt_lines'] LOOP
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('CREATE POLICY tenant_read ON public.%I FOR SELECT TO authenticated USING(tenant_id=public.get_tenant_id())',t);
  EXECUTE format('REVOKE ALL ON public.%I FROM anon,authenticated',t);
  EXECUTE format('GRANT SELECT ON public.%I TO authenticated',t);
 END LOOP;
END $$;

-- UI status uses the same database date and location rules as allocation.
CREATE VIEW public.stock_lot_availability WITH (security_invoker=true) AS
 SELECT l.*,CASE WHEN l.expiry_date<current_date THEN 'expired'
 WHEN NOT EXISTS(SELECT 1 FROM public.stock_locations s WHERE s.id=l.location_id AND s.tenant_id=l.tenant_id AND s.active) THEN 'restricted'
 ELSE l.state END AS effective_state,l.expiry_date-current_date AS days_until_expiry FROM public.stock_lots l;
REVOKE ALL ON public.stock_lot_availability FROM PUBLIC,anon;
GRANT SELECT ON public.stock_lot_availability TO authenticated;

-- Private helpers are invoked only by authenticated command boundaries.
CREATE FUNCTION public.zenithrx_lot_movement(p_lot uuid,p_key uuid,p_kind text,p_delta integer,p_reason text,p_related uuid DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SET search_path=pg_catalog AS $$
DECLARE l public.stock_lots%ROWTYPE;
BEGIN
 SELECT * INTO STRICT l FROM public.stock_lots WHERE id=p_lot FOR UPDATE;
 IF l.quantity+p_delta<0 THEN RAISE EXCEPTION 'Insufficient batch quantity' USING ERRCODE='23514'; END IF;
 UPDATE public.stock_lots SET quantity=quantity+p_delta,revision=revision+1 WHERE id=p_lot;
 INSERT INTO public.stock_lot_movements(tenant_id,lot_id,operation_id,actor_id,kind,quantity_change,quantity_before,quantity_after,reason,related_lot_id)
 VALUES(l.tenant_id,l.id,p_key,auth.uid(),p_kind,p_delta,l.quantity,l.quantity+p_delta,p_reason,p_related);
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_lot_movement(uuid,uuid,text,integer,text,uuid) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.zenithrx_assert_lot_balance(p_tenant uuid,p_drug uuid) RETURNS void LANGUAGE plpgsql SET search_path=pg_catalog AS $$
DECLARE total integer; actual integer;
BEGIN
 SELECT stock_qty INTO STRICT actual FROM public.drugs WHERE id=p_drug AND tenant_id=p_tenant FOR UPDATE;
 SELECT sum(quantity) INTO total FROM public.stock_lots WHERE tenant_id=p_tenant AND drug_id=p_drug;
 IF total IS NULL OR total<>actual THEN RAISE EXCEPTION 'Inventory requires reviewed batch reconciliation before this operation' USING ERRCODE='23514'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_assert_lot_balance(uuid,uuid) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.zenithrx_allocate_lots(p_tenant uuid,p_drug uuid,p_qty integer,p_key uuid,p_kind text)
RETURNS jsonb LANGUAGE plpgsql SET search_path=pg_catalog AS $$
DECLARE l public.stock_lots%ROWTYPE; remaining integer:=p_qty; take integer; allocations jsonb:='[]';
BEGIN
 PERFORM public.zenithrx_assert_lot_balance(p_tenant,p_drug);
 IF p_qty IS NULL OR p_qty<=0 THEN RAISE EXCEPTION 'Positive allocation quantity required'; END IF;
 FOR l IN SELECT * FROM public.stock_lots WHERE tenant_id=p_tenant AND drug_id=p_drug AND state='available' AND expiry_date>=current_date AND quantity>0 AND EXISTS(SELECT 1 FROM public.stock_locations s WHERE s.id=stock_lots.location_id AND s.tenant_id=p_tenant AND s.active) ORDER BY expiry_date,id FOR UPDATE LOOP
  take:=least(remaining,l.quantity);
  PERFORM public.zenithrx_lot_movement(l.id,p_key,p_kind,-take,'FEFO allocation');
  allocations:=allocations||jsonb_build_array(jsonb_build_object('lotId',l.id,'batchNumber',l.batch_number,'expiryDate',l.expiry_date,'locationId',l.location_id,'quantity',take));
  remaining:=remaining-take; EXIT WHEN remaining=0;
 END LOOP;
 IF remaining>0 THEN RAISE EXCEPTION 'Insufficient available unexpired batch stock; refresh inventory' USING ERRCODE='23514'; END IF;
 RETURN allocations;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_allocate_lots(uuid,uuid,integer,uuid,text) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.zenithrx_stock_command(p_tenant uuid,p_key uuid,p_kind text,p_payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
#variable_conflict use_variable
DECLARE
 g jsonb:=public.zenithrx_grant(); rank text:=g->>'rank_role'; op public.pharmacy_operations%ROWTYPE;
 d public.drugs%ROWTYPE; l public.stock_lots%ROWTYPE; dest public.stock_lots%ROWTYPE;
 po public.purchase_orders%ROWTYPE; pi public.purchase_order_items%ROWTYPE;
 id uuid; drug uuid; location uuid; supplier uuid; receipt uuid; line jsonb; qty integer; before_qty integer; result jsonb;
BEGIN
 IF g IS NULL OR g->>'role'<>'staff' OR public.get_tenant_id() IS DISTINCT FROM p_tenant THEN RAISE EXCEPTION 'Tenant access denied' USING ERRCODE='42501'; END IF;
 IF rank NOT IN ('Pharmacy Owner','Supervising Pharmacist','Store & Inventory Manager') THEN RAISE EXCEPTION 'Stock control permission required' USING ERRCODE='42501'; END IF;
 IF p_kind NOT IN ('supplier_create','location_create','lot_adopt','lot_adjust','lot_reconcile','lot_state','lot_transfer','goods_receive','po_supplier') OR p_key IS NULL OR jsonb_typeof(p_payload) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Valid stock command required' USING ERRCODE='22023'; END IF;
 IF p_kind IN ('lot_adopt','lot_adjust','lot_reconcile','lot_state') AND rank NOT IN ('Pharmacy Owner','Supervising Pharmacist') THEN RAISE EXCEPTION 'Supervisor authorization required' USING ERRCODE='42501'; END IF;
 INSERT INTO public.pharmacy_operations(tenant_id,request_id,actor_id,kind,request) VALUES(p_tenant,p_key,auth.uid(),p_kind,p_payload) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT op FROM public.pharmacy_operations WHERE tenant_id=p_tenant AND request_id=p_key FOR UPDATE;
 IF op.actor_id<>auth.uid() OR op.kind<>p_kind OR op.request<>p_payload THEN RAISE EXCEPTION 'Idempotency key already used for different input' USING ERRCODE='22023'; END IF;
 IF op.result IS NOT NULL THEN RETURN op.result; END IF;
 IF p_kind='lot_reconcile' THEN
  IF jsonb_typeof(p_payload->'counts') IS DISTINCT FROM 'array' OR jsonb_array_length(p_payload->'counts')=0 THEN RAISE EXCEPTION 'Reviewed counts required'; END IF;
  IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_payload->'counts') v GROUP BY v->>'lotId' HAVING count(*)>1) THEN RAISE EXCEPTION 'Duplicate batch counts require reconciliation'; END IF;
  PERFORM 1 FROM public.drugs WHERE tenant_id=p_tenant AND drugs.id IN(SELECT drug_id FROM public.stock_lots WHERE tenant_id=p_tenant AND stock_lots.id IN(SELECT (v->>'lotId')::uuid FROM jsonb_array_elements(p_payload->'counts') v)) ORDER BY drugs.id FOR UPDATE;
  result:='[]';
  FOR line IN SELECT value FROM jsonb_array_elements(p_payload->'counts') LOOP
   result:=result||jsonb_build_array(public.zenithrx_stock_command(p_tenant,gen_random_uuid(),'lot_adjust',line||jsonb_build_object('reason',p_payload->>'reason','stocktakeOperationId',p_key)));
  END LOOP;
  result:=jsonb_build_object('counts',result);
 ELSIF p_kind='supplier_create' THEN
  INSERT INTO public.stock_suppliers(tenant_id,name,reference) VALUES(p_tenant,p_payload->>'name',p_payload->>'reference') RETURNING stock_suppliers.id INTO id;
  result:=jsonb_build_object('supplierId',id);
 ELSIF p_kind='location_create' THEN
  INSERT INTO public.stock_locations(tenant_id,name) VALUES(p_tenant,p_payload->>'name') RETURNING stock_locations.id INTO id;
  result:=jsonb_build_object('locationId',id);
 ELSIF p_kind='po_supplier' THEN
  supplier:=(p_payload->>'supplierId')::uuid;
  PERFORM 1 FROM public.stock_suppliers WHERE stock_suppliers.id=supplier AND tenant_id=p_tenant AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'Active tenant supplier required'; END IF;
  SELECT * INTO STRICT po FROM public.purchase_orders WHERE purchase_orders.id=(p_payload->>'orderId')::uuid AND tenant_id=p_tenant FOR UPDATE;
  IF EXISTS(SELECT 1 FROM public.stock_receipts WHERE purchase_order_id=po.id) THEN RAISE EXCEPTION 'Received order supplier cannot change'; END IF;
  UPDATE public.purchase_orders SET stock_supplier_id=supplier,supplier_name=(SELECT name FROM public.stock_suppliers WHERE stock_suppliers.id=supplier) WHERE purchase_orders.id=po.id;
  result:=jsonb_build_object('orderId',po.id,'supplierId',supplier);
 ELSIF p_kind='goods_receive' THEN
  SELECT * INTO STRICT po FROM public.purchase_orders WHERE purchase_orders.id=(p_payload->>'orderId')::uuid AND tenant_id=p_tenant FOR UPDATE;
  supplier:=po.stock_supplier_id;
  IF supplier IS NULL THEN RAISE EXCEPTION 'Link a verified tenant supplier before receiving'; END IF;
  IF po.status IN ('cancelled','fulfilled') THEN RAISE EXCEPTION 'Order is closed for receiving'; END IF;
  PERFORM 1 FROM public.stock_suppliers WHERE stock_suppliers.id=supplier AND tenant_id=p_tenant AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'Active supplier required'; END IF;
  IF jsonb_typeof(p_payload->'lines') IS DISTINCT FROM 'array' OR jsonb_array_length(p_payload->'lines')=0 THEN RAISE EXCEPTION 'Receiving lines required'; END IF;
  INSERT INTO public.stock_receipts(tenant_id,supplier_id,purchase_order_id,reference,operation_id) VALUES(p_tenant,supplier,po.id,p_payload->>'reference',p_key) RETURNING stock_receipts.id INTO receipt;
  -- Same ordered medicine locks as sale/dispense avoid concurrent stock corruption.
  PERFORM 1 FROM public.drugs WHERE tenant_id=p_tenant AND drugs.id IN (SELECT drug_id FROM public.purchase_order_items WHERE purchase_order_id=po.id) ORDER BY drugs.id FOR UPDATE;
  FOR line IN SELECT value FROM jsonb_array_elements(p_payload->'lines') LOOP
   SELECT * INTO STRICT pi FROM public.purchase_order_items WHERE purchase_order_items.id=(line->>'orderItemId')::uuid AND purchase_order_id=po.id FOR UPDATE;
   qty:=(line->>'quantity')::integer; location:=(line->>'locationId')::uuid;
   IF qty IS NULL OR qty<=0 OR pi.received_quantity+qty>pi.order_qty THEN RAISE EXCEPTION 'Receiving quantity exceeds outstanding order quantity' USING ERRCODE='23514'; END IF;
   IF (line->>'expiryDate')::date<current_date THEN RAISE EXCEPTION 'Expired goods cannot be received into saleable inventory' USING ERRCODE='23514'; END IF;
   PERFORM 1 FROM public.stock_locations WHERE stock_locations.id=location AND tenant_id=p_tenant AND active;
   IF NOT FOUND THEN RAISE EXCEPTION 'Active tenant receiving location required'; END IF;
   SELECT * INTO STRICT d FROM public.drugs WHERE drugs.id=pi.drug_id AND tenant_id=p_tenant;
   IF d.archived THEN RAISE EXCEPTION 'Archived medicine cannot receive stock'; END IF;
   IF EXISTS(SELECT 1 FROM public.stock_lots WHERE tenant_id=p_tenant AND drug_id=d.id AND batch_number=line->>'batchNumber' AND state='recalled') THEN RAISE EXCEPTION 'Recalled manufacturer batch cannot be received'; END IF;
   IF d.stock_qty<>0 OR EXISTS(SELECT 1 FROM public.stock_lots WHERE tenant_id=p_tenant AND drug_id=d.id) THEN PERFORM public.zenithrx_assert_lot_balance(p_tenant,d.id); END IF;
   INSERT INTO public.stock_lots(tenant_id,drug_id,location_id,supplier_id,batch_number,expiry_date,quantity) VALUES(p_tenant,d.id,location,supplier,line->>'batchNumber',(line->>'expiryDate')::date,0) ON CONFLICT(tenant_id,drug_id,batch_number,location_id) DO NOTHING;
   SELECT * INTO STRICT l FROM public.stock_lots WHERE tenant_id=p_tenant AND drug_id=d.id AND batch_number=line->>'batchNumber' AND location_id=location FOR UPDATE;
   IF l.state<>'available' OR l.expiry_date IS DISTINCT FROM (line->>'expiryDate')::date OR l.supplier_id IS DISTINCT FROM supplier THEN RAISE EXCEPTION 'Existing batch metadata or state conflicts with delivery'; END IF;
   PERFORM public.zenithrx_lot_movement(l.id,p_key,'receive',qty,'Goods receipt '||(p_payload->>'reference'));
   UPDATE public.drugs SET stock_qty=stock_qty+qty WHERE drugs.id=d.id;
   INSERT INTO public.stock_movements(tenant_id,drug_id,movement_type,quantity_change,stock_before,stock_after,reference_id,notes,batch_number,batch_expiry) VALUES(p_tenant,d.id,'adjustment',qty,d.stock_qty,d.stock_qty+qty,p_key::text,'Goods receiving',l.batch_number,l.expiry_date);
   UPDATE public.purchase_order_items SET received_quantity=received_quantity+qty WHERE purchase_order_items.id=pi.id;
   INSERT INTO public.stock_receipt_lines(receipt_id,tenant_id,order_item_id,lot_id,quantity) VALUES(receipt,p_tenant,pi.id,l.id,qty);
  END LOOP;
  IF NOT EXISTS(SELECT 1 FROM public.purchase_order_items WHERE purchase_order_id=po.id AND received_quantity<order_qty) THEN UPDATE public.purchase_orders SET status='fulfilled' WHERE purchase_orders.id=po.id; END IF;
  result:=jsonb_build_object('receiptId',receipt,'orderId',po.id);
 ELSE
  IF length(trim(COALESCE(p_payload->>'reason','')))<3 THEN RAISE EXCEPTION 'Recorded reason required'; END IF;
  IF p_kind='lot_adopt' THEN
   drug:=(p_payload->>'drugId')::uuid;
   SELECT * INTO STRICT d FROM public.drugs WHERE drugs.id=drug AND tenant_id=p_tenant FOR UPDATE;
   IF d.stock_qty IS DISTINCT FROM (p_payload->>'expectedStock')::integer THEN RAISE EXCEPTION 'Stock changed; recount before adopting batches' USING ERRCODE='40001'; END IF;
   IF EXISTS(SELECT 1 FROM public.stock_lots WHERE tenant_id=p_tenant AND drug_id=drug) THEN RAISE EXCEPTION 'Batch mapping already exists'; END IF;
   IF jsonb_typeof(p_payload->'lots') IS DISTINCT FROM 'array' OR jsonb_array_length(p_payload->'lots')=0 THEN RAISE EXCEPTION 'Reviewed batch counts required'; END IF;
   IF (SELECT sum((v->>'quantity')::integer) FROM jsonb_array_elements(p_payload->'lots') v) IS DISTINCT FROM d.stock_qty THEN RAISE EXCEPTION 'Reviewed batches must equal the existing physical stock'; END IF;
   FOR line IN SELECT value FROM jsonb_array_elements(p_payload->'lots') LOOP
    INSERT INTO public.stock_lots(tenant_id,drug_id,location_id,batch_number,expiry_date,quantity,state) VALUES(p_tenant,drug,(line->>'locationId')::uuid,line->>'batchNumber',(line->>'expiryDate')::date,0,COALESCE(line->>'state','quarantined')) RETURNING stock_lots.id INTO id;
    PERFORM public.zenithrx_lot_movement(id,p_key,'opening',(line->>'quantity')::integer,p_payload->>'reason');
   END LOOP;
   result:=jsonb_build_object('drugId',drug);
  ELSE
   SELECT drug_id INTO STRICT drug FROM public.stock_lots WHERE stock_lots.id=(p_payload->>'lotId')::uuid AND tenant_id=p_tenant;
   PERFORM public.zenithrx_assert_lot_balance(p_tenant,drug);
   SELECT * INTO STRICT l FROM public.stock_lots WHERE stock_lots.id=(p_payload->>'lotId')::uuid AND tenant_id=p_tenant FOR UPDATE;
   IF l.revision IS DISTINCT FROM (p_payload->>'expectedRevision')::integer THEN RAISE EXCEPTION 'Batch changed; refresh and recount' USING ERRCODE='40001'; END IF;
   IF p_kind='lot_adjust' THEN
    qty:=(p_payload->>'quantity')::integer;
    IF qty IS NULL OR qty<0 THEN RAISE EXCEPTION 'Nonnegative physical count required'; END IF;
    PERFORM public.zenithrx_lot_movement(l.id,p_key,'adjustment',qty-l.quantity,p_payload->>'reason');
    SELECT stock_qty INTO before_qty FROM public.drugs WHERE drugs.id=drug;
    UPDATE public.drugs SET stock_qty=stock_qty+qty-l.quantity WHERE drugs.id=drug;
    INSERT INTO public.stock_movements(tenant_id,drug_id,movement_type,quantity_change,stock_before,stock_after,reference_id,notes,batch_number,batch_expiry) VALUES(p_tenant,drug,'adjustment',qty-l.quantity,before_qty,before_qty+qty-l.quantity,p_key::text,p_payload->>'reason',l.batch_number,l.expiry_date);
   ELSIF p_kind='lot_state' THEN
    IF l.state IN ('recalled','destroyed','returned') AND p_payload->>'state' IS DISTINCT FROM l.state THEN RAISE EXCEPTION 'Terminal or recalled stock cannot be released or relabelled'; END IF;
    IF p_payload->>'state' NOT IN ('available','quarantined','recalled','restricted','damaged') THEN RAISE EXCEPTION 'Use a reviewed disposal or supplier return operation for terminal states'; END IF;
    IF p_payload->>'state'='recalled' THEN
     FOR dest IN SELECT * FROM public.stock_lots WHERE tenant_id=p_tenant AND drug_id=drug AND batch_number=l.batch_number ORDER BY stock_lots.id FOR UPDATE LOOP
      UPDATE public.stock_lots SET state='recalled' WHERE stock_lots.id=dest.id;
      PERFORM public.zenithrx_lot_movement(dest.id,p_key,'recall',0,dest.state||' -> recalled: '||(p_payload->>'reason'));
     END LOOP;
    ELSE
     UPDATE public.stock_lots SET state=p_payload->>'state' WHERE stock_lots.id=l.id;
     PERFORM public.zenithrx_lot_movement(l.id,p_key,'state',0,l.state||' -> '||(p_payload->>'state')||': '||(p_payload->>'reason'));
    END IF;
   ELSE
    qty:=(p_payload->>'quantity')::integer; location:=(p_payload->>'locationId')::uuid;
    IF qty IS NULL OR qty<=0 OR qty>l.quantity OR location=l.location_id THEN RAISE EXCEPTION 'Valid transfer quantity and different location required'; END IF;
    PERFORM 1 FROM public.stock_locations WHERE stock_locations.id=location AND tenant_id=p_tenant AND active;
    IF NOT FOUND THEN RAISE EXCEPTION 'Active destination in the same tenant required' USING ERRCODE='42501'; END IF;
    INSERT INTO public.stock_lots(tenant_id,drug_id,location_id,supplier_id,batch_number,expiry_date,quantity,state) VALUES(p_tenant,drug,location,l.supplier_id,l.batch_number,l.expiry_date,0,l.state) ON CONFLICT(tenant_id,drug_id,batch_number,location_id) DO NOTHING;
    SELECT * INTO STRICT dest FROM public.stock_lots WHERE tenant_id=p_tenant AND drug_id=drug AND batch_number=l.batch_number AND location_id=location FOR UPDATE;
    IF dest.state<>l.state OR dest.expiry_date<>l.expiry_date OR dest.supplier_id IS DISTINCT FROM l.supplier_id THEN RAISE EXCEPTION 'Destination batch identity or restriction conflicts'; END IF;
    PERFORM public.zenithrx_lot_movement(l.id,p_key,'transfer_out',-qty,p_payload->>'reason',dest.id);
    PERFORM public.zenithrx_lot_movement(dest.id,p_key,'transfer_in',qty,p_payload->>'reason',l.id);
   END IF;
   result:=jsonb_build_object('lotId',l.id);
  END IF;
 END IF;
 result:=result||jsonb_build_object('committed',true,'operationId',p_key,'committedAt',now(),'actorId',auth.uid());
 UPDATE public.pharmacy_operations SET result=result WHERE tenant_id=p_tenant AND request_id=p_key;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_stock_command(uuid,uuid,text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.zenithrx_stock_command(uuid,uuid,text,jsonb) TO authenticated;
COMMIT;
