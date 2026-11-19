BEGIN;
CREATE TABLE public.patient_accounts(subject text PRIMARY KEY,patient_id uuid NOT NULL UNIQUE REFERENCES public.patient_profiles(id),phone text NOT NULL UNIQUE,email text UNIQUE,password_hash text NOT NULL,profile jsonb NOT NULL,session_version integer NOT NULL DEFAULT 1,active boolean NOT NULL DEFAULT true,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.patient_recovery_requests(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),identifier text NOT NULL,requested_at timestamptz NOT NULL DEFAULT now(),reviewed_by uuid,review_evidence text,token_hash text UNIQUE,subject text REFERENCES public.patient_accounts(subject),expires_at timestamptz,used_at timestamptz);
CREATE TABLE public.patient_portal_settings(tenant_id uuid PRIMARY KEY REFERENCES public.tenants(id),published boolean NOT NULL DEFAULT false,accepting_requests boolean NOT NULL DEFAULT false,service_notice text NOT NULL DEFAULT 'Contact the pharmacy to confirm opening hours and services.');
CREATE TABLE public.patient_inbox(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),patient_id uuid NOT NULL REFERENCES public.patient_profiles(id),event_key text NOT NULL UNIQUE,title text NOT NULL,message text NOT NULL,read_at timestamptz,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.patient_rx_submissions(id uuid PRIMARY KEY,patient_id uuid NOT NULL REFERENCES public.patient_profiles(id),pharmacy_id uuid NOT NULL REFERENCES public.tenants(id),file_id uuid NOT NULL UNIQUE REFERENCES public.files(id),status text NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted','reviewed','rejected')),review_notes text,reviewed_by uuid REFERENCES auth.users(id),created_at timestamptz NOT NULL DEFAULT now(),reviewed_at timestamptz);
CREATE TABLE public.patient_portal_events(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),patient_id uuid REFERENCES public.patient_profiles(id),tenant_id uuid REFERENCES public.tenants(id),actor text NOT NULL,kind text NOT NULL,record_id uuid,notes text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.patient_orders ADD COLUMN portal_sale_id uuid UNIQUE REFERENCES public.pos_transactions(id);
ALTER TABLE public.patient_orders ADD COLUMN portal_submission_id uuid REFERENCES public.patient_rx_submissions(id);
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['patient_accounts','patient_recovery_requests','patient_portal_settings','patient_inbox','patient_rx_submissions','patient_portal_events'] LOOP
 EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC,anon,authenticated',t);EXECUTE format('GRANT SELECT,INSERT,UPDATE ON public.%I TO service_role',t);
END LOOP;END $$;
CREATE INDEX patient_inbox_recipient ON public.patient_inbox(patient_id,created_at);
CREATE INDEX patient_rx_queue ON public.patient_rx_submissions(pharmacy_id,status);

CREATE FUNCTION public.zenithrx_patient_identity(p_action text,p_subject text,p_payload jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
#variable_conflict use_variable
DECLARE a public.patient_accounts%ROWTYPE;r public.patient_recovery_requests%ROWTYPE;patient uuid;profile jsonb;
BEGIN
 IF p_action='register' THEN
  profile:=p_payload->'profile';
  IF length(COALESCE(profile->>'fullName',''))<1 OR COALESCE(p_payload->>'passwordHash','') !~ '^[a-f0-9]{32}:[a-f0-9]{128}$' OR length(COALESCE(p_payload->>'phone',''))<9 THEN RAISE EXCEPTION 'Valid patient identity required'; END IF;
  -- Never merge legacy or existing clinical records merely because a phone matches.
  INSERT INTO public.patient_profiles(full_name,phone,email,known_allergies,chronic_conditions,delivery_address) VALUES(profile->>'fullName',p_payload->>'phone',NULLIF(p_payload->>'email',''),ARRAY(SELECT jsonb_array_elements_text(COALESCE(profile->'allergies','[]'))),ARRAY(SELECT jsonb_array_elements_text(COALESCE(profile->'chronicConditions','[]'))),jsonb_build_object('address',profile->>'address','district',profile->>'district')) RETURNING id INTO patient;
  INSERT INTO public.patient_accounts(subject,patient_id,phone,email,password_hash,profile) VALUES(p_subject,patient,p_payload->>'phone',NULLIF(p_payload->>'email',''),p_payload->>'passwordHash',profile||jsonb_build_object('id',p_subject)) RETURNING * INTO a;
  INSERT INTO public.patient_subject_bindings(subject,patient_id,approved_by) VALUES(p_subject,patient,'Atomic self-registration');
 ELSIF p_action='profile' THEN
  SELECT * INTO STRICT a FROM public.patient_accounts WHERE subject=p_subject AND active FOR UPDATE;
  -- Identifier changes require verified recovery; this command cannot change ownership or credentials.
  profile:=a.profile||(p_payload-'id'-'phone'-'email'-'registeredAt');
  UPDATE public.patient_accounts SET profile=profile WHERE subject=p_subject RETURNING * INTO a;
  UPDATE public.patient_profiles SET full_name=profile->>'fullName',known_allergies=ARRAY(SELECT jsonb_array_elements_text(COALESCE(profile->'allergies','[]'))),chronic_conditions=ARRAY(SELECT jsonb_array_elements_text(COALESCE(profile->'chronicConditions','[]'))),delivery_address=jsonb_build_object('address',profile->>'address','district',profile->>'district'),updated_at=now() WHERE id=a.patient_id;
 ELSIF p_action='revoke' THEN
  UPDATE public.patient_accounts SET session_version=session_version+1 WHERE subject=p_subject AND active RETURNING * INTO a;
  IF NOT FOUND THEN RAISE EXCEPTION 'Account unavailable'; END IF;
 ELSIF p_action='reset' THEN
  SELECT * INTO STRICT r FROM public.patient_recovery_requests WHERE token_hash=p_payload->>'tokenHash' AND used_at IS NULL AND expires_at>now() FOR UPDATE;
  IF COALESCE(p_payload->>'passwordHash','') !~ '^[a-f0-9]{32}:[a-f0-9]{128}$' THEN RAISE EXCEPTION 'Valid new credential required'; END IF;
  UPDATE public.patient_accounts SET password_hash=p_payload->>'passwordHash',session_version=session_version+1 WHERE subject=r.subject AND active RETURNING * INTO a;
  IF NOT FOUND THEN RAISE EXCEPTION 'Recovery unavailable'; END IF;
  UPDATE public.patient_recovery_requests SET used_at=now() WHERE id=r.id;
 ELSE RAISE EXCEPTION 'Unsupported identity action'; END IF;
 INSERT INTO public.patient_portal_events(patient_id,actor,kind,notes) VALUES(a.patient_id,a.subject,'identity_'||p_action,'Verified server identity operation');
 RETURN to_jsonb(a)-'password_hash';
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_patient_identity(text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.zenithrx_patient_identity(text,text,jsonb) TO service_role;

CREATE FUNCTION public.zenithrx_patient_catalog(p_tenant uuid DEFAULT NULL,p_search text DEFAULT '') RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT COALESCE(jsonb_agg(to_jsonb(x)),'[]') FROM (
 SELECT d.id,d.tenant_id,d.brand_name,d.generic_name,d.unit,d.selling_price,d.prescription_required,t.name AS pharmacy_name,COALESCE(sum(l.quantity) FILTER(WHERE l.state='available' AND l.expiry_date>=current_date AND loc.active),0) AS available_quantity
 FROM public.drugs d JOIN public.tenants t ON t.id=d.tenant_id JOIN public.patient_portal_settings s ON s.tenant_id=t.id AND s.published AND s.accepting_requests
 LEFT JOIN public.stock_lots l ON l.drug_id=d.id AND l.tenant_id=d.tenant_id LEFT JOIN public.stock_locations loc ON loc.id=l.location_id
 WHERE NOT d.archived AND t.billing_status<>'suspended' AND (p_tenant IS NULL OR d.tenant_id=p_tenant) AND (d.brand_name ILIKE '%'||left(p_search,100)||'%' OR d.generic_name ILIKE '%'||left(p_search,100)||'%' OR d.barcode=left(p_search,100))
 GROUP BY d.id,t.name ORDER BY d.brand_name,d.id LIMIT 200) x;
$$;
REVOKE ALL ON FUNCTION public.zenithrx_patient_catalog(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.zenithrx_patient_catalog(uuid,text) TO service_role;

ALTER FUNCTION public.zenithrx_patient_command(text,uuid,text,jsonb) RENAME TO zenithrx_patient_command_phase2;
REVOKE ALL ON FUNCTION public.zenithrx_patient_command_phase2(text,uuid,text,jsonb) FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.zenithrx_patient_command(p_subject text,p_key uuid,p_kind text,p_payload jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
#variable_conflict use_variable
DECLARE patient uuid;tenant uuid;line jsonb;d public.drugs%ROWTYPE;available integer;result jsonb;prior public.patient_commands%ROWTYPE;f public.files%ROWTYPE;rx public.patient_rx_submissions%ROWTYPE;
BEGIN
 SELECT patient_id INTO patient FROM public.patient_subject_bindings WHERE subject=p_subject;
 IF patient IS NULL THEN RAISE EXCEPTION 'Patient identity requires reviewed profile migration' USING ERRCODE='42501'; END IF;
 IF p_key IS NULL THEN RAISE EXCEPTION 'Stable request identifier required'; END IF;
 IF p_kind NOT IN ('order_create','prescription_submit','notification_read') THEN RETURN public.zenithrx_patient_command_phase2(p_subject,p_key,p_kind,p_payload); END IF;
 INSERT INTO public.patient_commands(patient_id,request_id,kind,request) VALUES(patient,p_key,p_kind,p_payload) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT prior FROM public.patient_commands WHERE patient_id=patient AND request_id=p_key FOR UPDATE;
 IF prior.kind<>p_kind OR prior.request<>p_payload THEN RAISE EXCEPTION 'Idempotency key already used for different input'; END IF;
 IF prior.result IS NOT NULL THEN RETURN prior.result; END IF;
 tenant:=(p_payload->>'pharmacyId')::uuid;
 IF p_kind IN ('order_create','prescription_submit') AND NOT EXISTS(SELECT 1 FROM public.patient_portal_settings s JOIN public.tenants t ON t.id=s.tenant_id WHERE s.tenant_id=tenant AND s.published AND s.accepting_requests AND t.billing_status<>'suspended') THEN RAISE EXCEPTION 'Pharmacy is not accepting patient requests'; END IF;
 IF p_kind='order_create' THEN
  IF p_payload->>'paymentMethod' IS DISTINCT FROM 'CASH_ON_DELIVERY' THEN RAISE EXCEPTION 'Online payment is unavailable; no charge was made'; END IF;
  IF NULLIF(p_payload->>'submissionId','') IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.patient_rx_submissions WHERE id=(p_payload->>'submissionId')::uuid AND patient_id=patient AND pharmacy_id=tenant AND status='reviewed') THEN RAISE EXCEPTION 'Prescription submission access denied' USING ERRCODE='42501'; END IF;
  FOR line IN SELECT value FROM jsonb_array_elements(p_payload->'items') LOOP
   SELECT * INTO STRICT d FROM public.drugs WHERE id=(line->>'drugId')::uuid AND tenant_id=tenant AND NOT archived;
   SELECT COALESCE(sum(l.quantity),0) INTO available FROM public.stock_lots l JOIN public.stock_locations loc ON loc.id=l.location_id WHERE l.drug_id=d.id AND l.tenant_id=tenant AND l.state='available' AND l.expiry_date>=current_date AND loc.active;
   IF (line->>'quantity')::integer>available THEN RAISE EXCEPTION 'Eligible stock is unavailable'; END IF;
   IF d.prescription_required AND NOT EXISTS(SELECT 1 FROM public.patient_rx_submissions WHERE id=(p_payload->>'submissionId')::uuid AND patient_id=patient AND pharmacy_id=tenant AND status='reviewed') THEN RAISE EXCEPTION 'Prescription document review required before ordering this medicine'; END IF;
  END LOOP;
  result:=public.zenithrx_patient_command_phase2(p_subject,p_key,p_kind,p_payload);
  UPDATE public.patient_orders SET delivery_type='Pharmacy Pickup',portal_submission_id=(p_payload->>'submissionId')::uuid WHERE id=(result->'order'->>'id')::uuid;
  INSERT INTO public.patient_inbox(patient_id,event_key,title,message) VALUES(patient,'order:'||p_key::text,'Order request received','The pharmacy must confirm fulfillment. Stock is not reserved and no payment was collected.');
 ELSIF p_kind='prescription_submit' THEN
  SELECT * INTO STRICT f FROM public.files WHERE id=(p_payload->>'fileId')::uuid AND tenant_id=tenant AND status='active' AND r2_key LIKE 'patient/'||p_subject||'/%' AND mime_type IN ('image/jpeg','image/png','application/pdf') AND size_bytes BETWEEN 1 AND 10485760;
  INSERT INTO public.patient_rx_submissions(id,patient_id,pharmacy_id,file_id) VALUES(p_key,patient,tenant,f.id) RETURNING * INTO rx;
  result:=jsonb_build_object('prescription',to_jsonb(rx));
  INSERT INTO public.patient_inbox(patient_id,event_key,title,message) VALUES(patient,'rx:'||p_key::text,'Prescription submitted','Awaiting pharmacist document review. This does not authorize dispensing.');
 ELSE
  UPDATE public.patient_inbox SET read_at=COALESCE(read_at,now()) WHERE id=(p_payload->>'id')::uuid AND patient_id=patient;
  IF NOT FOUND THEN RAISE EXCEPTION 'Notification access denied' USING ERRCODE='42501'; END IF;
  result:='{}';
 END IF;
 result:=result||jsonb_build_object('committed',true,'operationId',p_key);
 UPDATE public.patient_commands SET result=result WHERE patient_id=patient AND request_id=p_key;
 INSERT INTO public.patient_portal_events(patient_id,tenant_id,actor,kind,record_id,notes) VALUES(patient,tenant,p_subject,p_kind,p_key,'Patient-owned durable command');
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_patient_command(text,uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.zenithrx_patient_command(text,uuid,text,jsonb) TO service_role;
COMMIT;
