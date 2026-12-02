-- Phase 4: human-reviewed clinical credentials and transactional clinical decisions.
BEGIN;
CREATE TABLE public.clinical_authorizations (
 tenant_id uuid NOT NULL REFERENCES public.tenants(id), user_id uuid NOT NULL REFERENCES auth.users(id),
 license_reference text NOT NULL CHECK(length(trim(license_reference))>0), expires_on date NOT NULL,
 status text NOT NULL CHECK(status IN ('active','revoked')), verified_by text NOT NULL CHECK(length(trim(verified_by))>0),
 evidence_reference text NOT NULL CHECK(length(trim(evidence_reference))>0), verified_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(tenant_id,user_id)
);
CREATE TABLE public.clinical_authorization_audit (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, user_id uuid NOT NULL,
 before_record jsonb, after_record jsonb, recorded_at timestamptz NOT NULL DEFAULT now(), database_actor text NOT NULL DEFAULT session_user
);
CREATE FUNCTION public.audit_clinical_authorization() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 INSERT INTO public.clinical_authorization_audit(tenant_id,user_id,before_record,after_record)
 VALUES(NEW.tenant_id,NEW.user_id,CASE WHEN TG_OP='UPDATE' THEN to_jsonb(OLD) END,to_jsonb(NEW)); RETURN NEW;
END $$;
CREATE TRIGGER clinical_authorization_audit AFTER INSERT OR UPDATE ON public.clinical_authorizations FOR EACH ROW EXECUTE FUNCTION public.audit_clinical_authorization();
ALTER TABLE public.clinical_authorizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinical_authorization_audit ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_clinical_authorization ON public.clinical_authorizations FOR SELECT TO authenticated USING(tenant_id=public.get_tenant_id() AND user_id=auth.uid());
REVOKE ALL ON public.clinical_authorizations,public.clinical_authorization_audit FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.clinical_authorizations TO authenticated;
GRANT SELECT,INSERT,UPDATE ON public.clinical_authorizations TO service_role;
REVOKE DELETE ON public.clinical_authorizations FROM service_role;
REVOKE INSERT,UPDATE,DELETE,TRUNCATE ON public.clinical_authorization_audit FROM service_role;
REVOKE ALL ON FUNCTION public.audit_clinical_authorization() FROM PUBLIC,anon,authenticated;

CREATE UNIQUE INDEX customers_id_tenant ON public.customers(id,tenant_id);
ALTER TABLE public.prescriptions ADD COLUMN customer_id uuid;
ALTER TABLE public.prescriptions ADD COLUMN reviewed_profile_revision integer;
ALTER TABLE public.prescriptions ADD CONSTRAINT prescription_patient_tenant FOREIGN KEY(customer_id,tenant_id) REFERENCES public.customers(id,tenant_id) NOT VALID;
CREATE TABLE public.clinical_interventions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, prescription_id uuid NOT NULL,
 concern text NOT NULL CHECK(length(trim(concern))>=3), blocking boolean NOT NULL DEFAULT true,
 actor_id uuid NOT NULL REFERENCES auth.users(id), created_at timestamptz NOT NULL DEFAULT now(),
 resolved_by uuid REFERENCES auth.users(id), resolved_at timestamptz, resolution text, evidence_reference text,
 FOREIGN KEY(prescription_id,tenant_id) REFERENCES public.prescriptions(id,tenant_id)
);
CREATE TABLE public.clinical_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES public.tenants(id),
 prescription_id uuid,patient_id uuid,operation_id uuid NOT NULL,actor_id uuid NOT NULL REFERENCES auth.users(id),
 kind text NOT NULL,source text NOT NULL CHECK(source IN ('human','ai_suggestion')),details jsonb NOT NULL,
 before_record jsonb,after_record jsonb,created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(prescription_id,tenant_id) REFERENCES public.prescriptions(id,tenant_id),
 FOREIGN KEY(patient_id,tenant_id) REFERENCES public.customers(id,tenant_id),UNIQUE(tenant_id,operation_id)
);
CREATE INDEX clinical_events_rx ON public.clinical_events(tenant_id,prescription_id,created_at);
CREATE INDEX clinical_interventions_open ON public.clinical_interventions(tenant_id,prescription_id) WHERE resolved_at IS NULL;
ALTER TABLE public.clinical_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinical_interventions ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.zenithrx_clinical_reader() RETURNS boolean LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
 SELECT COALESCE(public.zenithrx_grant()->>'role'='staff' AND public.zenithrx_grant()->>'rank_role' IN ('Pharmacy Owner','Supervising Pharmacist','Assistant Pharmacist'),false);
$$;
REVOKE ALL ON FUNCTION public.zenithrx_clinical_reader() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.zenithrx_clinical_reader() TO authenticated;
CREATE POLICY tenant_clinical_events ON public.clinical_events FOR SELECT TO authenticated USING(tenant_id=public.get_tenant_id() AND public.zenithrx_clinical_reader());
CREATE POLICY tenant_clinical_interventions ON public.clinical_interventions FOR SELECT TO authenticated USING(tenant_id=public.get_tenant_id() AND public.zenithrx_clinical_reader());
CREATE POLICY clinical_profile_read ON public.customers AS RESTRICTIVE FOR SELECT TO authenticated USING(public.zenithrx_clinical_reader());
CREATE POLICY clinical_rx_read ON public.prescriptions AS RESTRICTIVE FOR SELECT TO authenticated USING(public.zenithrx_clinical_reader());
CREATE POLICY clinical_rx_items_read ON public.prescription_items AS RESTRICTIVE FOR SELECT TO authenticated USING(public.zenithrx_clinical_reader());
CREATE POLICY operation_actor_read ON public.pharmacy_operations AS RESTRICTIVE FOR SELECT TO authenticated USING(actor_id=auth.uid());
REVOKE ALL ON public.clinical_events,public.clinical_interventions FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.clinical_events,public.clinical_interventions TO authenticated;
-- Retain legacy clinical data for reviewed migration, but close direct browser decision writes.
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['patient_medication_profiles','clinical_review_audit_log','pharmacist_clinical_interventions','assistive_ocr_prescriptions','prescription_ai_decision_audits'] LOOP
  EXECUTE format('REVOKE INSERT,UPDATE,DELETE,TRUNCATE ON public.%I FROM PUBLIC,anon,authenticated',t);
  EXECUTE format('CREATE POLICY phase4_clinical_read ON public.%I AS RESTRICTIVE FOR SELECT TO authenticated USING(public.zenithrx_clinical_reader())',t);
 END LOOP;
END $$;

CREATE FUNCTION public.zenithrx_require_clinician(p_tenant uuid,p_actor uuid) RETURNS void LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
 PERFORM 1 FROM auth.users WHERE id=p_actor AND raw_app_meta_data->'zenithrx'->>'active'='true'
 AND raw_app_meta_data->'zenithrx'->>'tenant_id'=p_tenant::text
 AND raw_app_meta_data->'zenithrx'->>'role'='staff'
 AND raw_app_meta_data->'zenithrx'->>'rank_role' IN ('Pharmacy Owner','Supervising Pharmacist','Assistant Pharmacist');
 IF NOT FOUND THEN RAISE EXCEPTION 'Active clinical staff grant required' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM public.clinical_authorizations WHERE tenant_id=p_tenant AND user_id=p_actor AND status='active' AND expires_on>=current_date FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Current reviewed pharmacist authorization required; contact credential verification' USING ERRCODE='42501'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_require_clinician(uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;

CREATE OR REPLACE FUNCTION public.zenithrx_rx_snapshot(p_id uuid,p_tenant uuid) RETURNS jsonb LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
 SELECT to_jsonb(r)||jsonb_build_object(
 'prescription_items',COALESCE((SELECT jsonb_agg(to_jsonb(i) ORDER BY i.id) FROM public.prescription_items i WHERE i.prescription_id=r.id AND i.tenant_id=p_tenant),'[]'),
 'clinical_events',COALESCE((SELECT jsonb_agg(to_jsonb(e) ORDER BY e.created_at,e.id) FROM public.clinical_events e WHERE e.prescription_id=r.id AND e.tenant_id=p_tenant),'[]'),
 'clinical_interventions',COALESCE((SELECT jsonb_agg(to_jsonb(i) ORDER BY i.created_at,i.id) FROM public.clinical_interventions i WHERE i.prescription_id=r.id AND i.tenant_id=p_tenant),'[]'))
 FROM public.prescriptions r WHERE r.id=p_id AND r.tenant_id=p_tenant;
$$;

ALTER FUNCTION public.zenithrx_commit_operation(uuid,uuid,text,jsonb) RENAME TO zenithrx_commit_operation_phase3;
REVOKE ALL ON FUNCTION public.zenithrx_commit_operation_phase3(uuid,uuid,text,jsonb) FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.zenithrx_commit_operation(p_tenant uuid,p_key uuid,p_kind text,p_payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
#variable_conflict use_variable
DECLARE
 g jsonb:=public.zenithrx_grant(); actor uuid:=auth.uid(); op public.pharmacy_operations%ROWTYPE;
 rx public.prescriptions%ROWTYPE; patient public.customers%ROWTYPE; intervention public.clinical_interventions%ROWTYPE;
 rx_id uuid; patient_id uuid; event_id uuid; before_record jsonb; result jsonb; review jsonb; controlled boolean; clinical boolean;
BEGIN
 IF g IS NULL OR g->>'role'<>'staff' OR public.get_tenant_id() IS DISTINCT FROM p_tenant THEN RAISE EXCEPTION 'Tenant access denied' USING ERRCODE='42501'; END IF;
 clinical:=p_kind LIKE 'prescription_%' OR p_kind LIKE 'clinical_%' OR p_kind IN ('dispense','customer_save') OR (p_kind='sale' AND NULLIF(p_payload->>'prescriptionId','') IS NOT NULL);
 controlled:=clinical AND p_kind NOT IN ('prescription_create','clinical_suggestion');
 IF clinical AND NOT public.zenithrx_clinical_reader() THEN RAISE EXCEPTION 'Clinical role required' USING ERRCODE='42501'; END IF;
 IF controlled THEN PERFORM public.zenithrx_require_clinician(p_tenant,actor); END IF;
 IF NOT clinical THEN RETURN public.zenithrx_commit_operation_phase3(p_tenant,p_key,p_kind,p_payload); END IF;
 IF p_key IS NULL OR jsonb_typeof(p_payload) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Operation key and object payload required'; END IF;
 INSERT INTO public.pharmacy_operations(tenant_id,request_id,actor_id,kind,request) VALUES(p_tenant,p_key,actor,p_kind,p_payload) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT op FROM public.pharmacy_operations WHERE tenant_id=p_tenant AND request_id=p_key FOR UPDATE;
 IF op.actor_id<>actor OR op.kind<>p_kind OR op.request<>p_payload THEN RAISE EXCEPTION 'Idempotency key already used for different input' USING ERRCODE='22023'; END IF;
 IF op.result IS NOT NULL THEN RETURN op.result; END IF;
 IF p_kind NOT IN ('prescription_create','customer_save') THEN
  rx_id:=CASE WHEN p_kind IN ('dispense','sale') THEN (p_payload->>'prescriptionId')::uuid ELSE (p_payload->>'id')::uuid END;
  SELECT customer_id INTO patient_id FROM public.prescriptions WHERE prescriptions.id=rx_id AND tenant_id=p_tenant;
  IF patient_id IS NOT NULL THEN SELECT * INTO STRICT patient FROM public.customers WHERE customers.id=patient_id AND tenant_id=p_tenant FOR SHARE; END IF;
  SELECT * INTO STRICT rx FROM public.prescriptions WHERE prescriptions.id=rx_id AND tenant_id=p_tenant FOR UPDATE;
  IF rx.customer_id IS DISTINCT FROM patient_id THEN RAISE EXCEPTION 'Patient link changed; reload prescription' USING ERRCODE='40001'; END IF;
  before_record:=to_jsonb(rx);
  IF p_kind<>'clinical_suggestion' AND rx.revision IS DISTINCT FROM (p_payload->>'expectedRevision')::integer THEN RAISE EXCEPTION 'Prescription changed; reload before clinical action' USING ERRCODE='40001'; END IF;
  IF rx.status IN ('dispensed','cancelled') AND p_kind<>'clinical_suggestion' THEN RAISE EXCEPTION 'Prescription is closed' USING ERRCODE='22023'; END IF;
 END IF;
 IF p_kind='prescription_verify' THEN
  IF patient_id IS NULL THEN RAISE EXCEPTION 'Link the reviewed patient profile before verification'; END IF;
  IF length(trim(COALESCE(rx.doctor_name,'')))=0 OR length(trim(COALESCE(rx.doctor_licence,'')))=0 OR EXISTS(SELECT 1 FROM public.prescription_items WHERE prescription_id=rx_id AND (length(trim(COALESCE(dosage,'')))=0 OR length(trim(COALESCE(frequency,'')))=0 OR length(trim(COALESCE(duration,'')))=0)) THEN RAISE EXCEPTION 'Complete original prescriber and regimen details required before review'; END IF;
  IF patient.revision IS DISTINCT FROM (p_payload->>'profileRevision')::integer THEN RAISE EXCEPTION 'Patient profile changed; repeat clinical review' USING ERRCODE='40001'; END IF;
  review:=p_payload->'review';
  IF review->'patientIdentityChecked' IS DISTINCT FROM 'true'::jsonb OR review->'allergiesReviewed' IS DISTINCT FROM 'true'::jsonb OR review->'medicationReconciled' IS DISTINCT FROM 'true'::jsonb OR review->'regimenReviewed' IS DISTINCT FROM 'true'::jsonb OR length(trim(COALESCE(review->>'notes','')))<10 THEN RAISE EXCEPTION 'Explicit pharmacist review and clinical rationale required'; END IF;
  IF EXISTS(SELECT 1 FROM public.clinical_interventions WHERE prescription_id=rx_id AND tenant_id=p_tenant AND blocking AND resolved_at IS NULL) THEN RAISE EXCEPTION 'Unresolved clinical intervention blocks verification'; END IF;
 ELSIF p_kind IN ('dispense','sale') THEN
  IF rx.verified_by IS NULL THEN RAISE EXCEPTION 'Open verified prescription required'; END IF;
  PERFORM public.zenithrx_require_clinician(p_tenant,rx.verified_by);
  IF patient_id IS NULL OR rx.reviewed_profile_revision IS DISTINCT FROM patient.revision THEN RAISE EXCEPTION 'Patient profile changed; repeat clinical review' USING ERRCODE='40001'; END IF;
  IF EXISTS(SELECT 1 FROM public.clinical_interventions WHERE prescription_id=rx_id AND tenant_id=p_tenant AND blocking AND resolved_at IS NULL) THEN RAISE EXCEPTION 'Unresolved clinical intervention blocks dispensing'; END IF;
 END IF;

 IF p_kind='prescription_link_patient' THEN
  IF EXISTS(SELECT 1 FROM public.prescription_items WHERE prescription_id=rx_id AND dispensed_qty>0) THEN
   IF rx.customer_id IS NOT NULL THEN RAISE EXCEPTION 'Patient identity cannot change after dispensing'; END IF;
   IF g->>'rank_role' NOT IN ('Supervising Pharmacist','Pharmacy Owner') OR length(trim(COALESCE(p_payload->>'reason','')))<10 OR length(trim(COALESCE(p_payload->>'evidenceReference','')))<3 THEN RAISE EXCEPTION 'Legacy partial prescription linking requires licensed supervisor review and original-record evidence'; END IF;
  END IF;
  SELECT * INTO STRICT patient FROM public.customers WHERE customers.id=(p_payload->>'customerId')::uuid AND tenant_id=p_tenant FOR SHARE;
  IF length(trim(COALESCE(p_payload->>'reason','')))<3 THEN RAISE EXCEPTION 'Patient identity review reason required'; END IF;
  UPDATE public.prescriptions SET customer_id=patient.id,verified_by=NULL,verified_at=NULL,reviewed_profile_revision=NULL,revision=revision+1 WHERE prescriptions.id=rx_id;
 ELSIF p_kind='clinical_intervention' THEN
  INSERT INTO public.clinical_interventions(tenant_id,prescription_id,concern,blocking,actor_id) VALUES(p_tenant,rx_id,p_payload->>'concern',COALESCE((p_payload->>'blocking')::boolean,true),actor) RETURNING clinical_interventions.id INTO event_id;
  UPDATE public.prescriptions SET verified_by=NULL,verified_at=NULL,reviewed_profile_revision=NULL,revision=revision+1 WHERE prescriptions.id=rx_id;
 ELSIF p_kind='clinical_override' THEN
  IF g->>'rank_role' NOT IN ('Supervising Pharmacist','Pharmacy Owner') THEN RAISE EXCEPTION 'Licensed supervisor required for clinical override' USING ERRCODE='42501'; END IF;
  IF length(trim(COALESCE(p_payload->>'reason','')))<10 OR length(trim(COALESCE(p_payload->>'evidenceReference','')))<3 THEN RAISE EXCEPTION 'Override rationale and evidence reference required'; END IF;
  SELECT * INTO STRICT intervention FROM public.clinical_interventions WHERE clinical_interventions.id=(p_payload->>'interventionId')::uuid AND prescription_id=rx_id AND tenant_id=p_tenant FOR UPDATE;
  IF intervention.resolved_at IS NOT NULL THEN RAISE EXCEPTION 'Intervention already resolved'; END IF;
  UPDATE public.clinical_interventions SET resolved_by=actor,resolved_at=now(),resolution=p_payload->>'reason',evidence_reference=p_payload->>'evidenceReference' WHERE clinical_interventions.id=intervention.id;
  UPDATE public.prescriptions SET verified_by=NULL,verified_at=NULL,reviewed_profile_revision=NULL,revision=revision+1 WHERE prescriptions.id=rx_id;
 ELSIF p_kind='clinical_suggestion' THEN
  IF length(trim(COALESCE(p_payload->>'suggestion','')))<3 THEN RAISE EXCEPTION 'Suggestion text required'; END IF;
  -- An AI/OCR suggestion is an annotation only. It never changes verification or quantities.
 ELSE
  IF p_kind='customer_save' AND p_payload ? 'id' THEN SELECT to_jsonb(c) INTO before_record FROM public.customers c WHERE c.id=(p_payload->>'id')::uuid AND c.tenant_id=p_tenant; END IF;
  result:=public.zenithrx_commit_operation_phase3(p_tenant,p_key,p_kind,p_payload);
  IF p_kind='prescription_create' THEN
   rx_id:=(result->'prescription'->>'id')::uuid;
   IF NULLIF(p_payload->>'customerId','') IS NOT NULL THEN
    SELECT * INTO STRICT patient FROM public.customers WHERE customers.id=(p_payload->>'customerId')::uuid AND tenant_id=p_tenant FOR SHARE;
    UPDATE public.prescriptions SET customer_id=patient.id WHERE prescriptions.id=rx_id;
   END IF;
  ELSIF p_kind='prescription_verify' THEN UPDATE public.prescriptions SET reviewed_profile_revision=patient.revision WHERE prescriptions.id=rx_id;
  ELSIF p_kind='prescription_amend' THEN UPDATE public.prescriptions SET reviewed_profile_revision=NULL WHERE prescriptions.id=rx_id;
  END IF;
 END IF;
 IF rx_id IS NOT NULL THEN SELECT * INTO STRICT rx FROM public.prescriptions WHERE prescriptions.id=rx_id AND tenant_id=p_tenant;patient_id:=rx.customer_id;
 ELSE patient_id:=(result->'customer'->>'id')::uuid; END IF;
 INSERT INTO public.clinical_events(tenant_id,prescription_id,patient_id,operation_id,actor_id,kind,source,details,before_record,after_record)
 VALUES(p_tenant,rx_id,patient_id,p_key,actor,p_kind,CASE WHEN p_kind='clinical_suggestion' THEN 'ai_suggestion' ELSE 'human' END,p_payload||jsonb_build_object('committedMovements',result->'movements'),before_record,CASE WHEN rx_id IS NULL THEN result->'customer' ELSE to_jsonb(rx) END);
 result:=COALESCE(result,'{}')||jsonb_build_object('committed',true,'operationId',p_key,'actorId',actor,'committedAt',now());
 IF rx_id IS NOT NULL THEN result:=result||jsonb_build_object('prescription',public.zenithrx_rx_snapshot(rx_id,p_tenant)); END IF;
 UPDATE public.pharmacy_operations SET result=result WHERE tenant_id=p_tenant AND request_id=p_key;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_commit_operation(uuid,uuid,text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.zenithrx_commit_operation(uuid,uuid,text,jsonb) TO authenticated;
COMMIT;
