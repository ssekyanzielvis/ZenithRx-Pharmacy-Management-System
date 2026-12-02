BEGIN;
CREATE FUNCTION public.zenithrx_import_patient_account(p_subject text,p_patient uuid,p_profile jsonb,p_hash text,p_review text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE profile public.patient_profiles%ROWTYPE;
BEGIN
 IF length(trim(COALESCE(p_review,'')))<20 OR COALESCE(p_hash,'') !~ '^[a-f0-9]{32}:[a-f0-9]{128}$' OR p_subject !~ '^(PAT-UG-[0-9]+|[0-9a-f-]{36})$' THEN RAISE EXCEPTION 'Reviewed identity mapping and existing password hash required'; END IF;
 SELECT * INTO STRICT profile FROM public.patient_profiles WHERE id=p_patient FOR UPDATE;
 IF regexp_replace(regexp_replace(profile.phone,'[^0-9]','','g'),'^0','256') IS DISTINCT FROM regexp_replace(regexp_replace(p_profile->>'phone','[^0-9]','','g'),'^0','256') THEN RAISE EXCEPTION 'Reviewed phone identity mismatch'; END IF;
 INSERT INTO public.patient_accounts(subject,patient_id,phone,email,password_hash,profile) VALUES(p_subject,p_patient,regexp_replace(regexp_replace(profile.phone,'[^0-9]','','g'),'^0','256'),NULLIF(lower(p_profile->>'email'),''),p_hash,p_profile||jsonb_build_object('id',p_subject));
 INSERT INTO public.patient_subject_bindings(subject,patient_id,approved_by) VALUES(p_subject,p_patient,p_review) ON CONFLICT(subject) DO NOTHING;
 IF NOT EXISTS(SELECT 1 FROM public.patient_subject_bindings WHERE subject=p_subject AND patient_id=p_patient) THEN RAISE EXCEPTION 'Legacy binding mismatch'; END IF;
 INSERT INTO public.patient_portal_events(patient_id,actor,kind,notes) VALUES(p_patient,'reviewed migration','legacy_identity_import',p_review);
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_import_patient_account(text,uuid,jsonb,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.zenithrx_import_patient_account(text,uuid,jsonb,text,text) TO service_role;
REVOKE INSERT,UPDATE,DELETE ON public.files FROM anon,authenticated;
DROP POLICY IF EXISTS verified_read ON public.files;
CREATE POLICY verified_read ON public.files FOR SELECT TO authenticated USING(public.is_super_admin() OR (tenant_id=public.get_tenant_id() AND (r2_key NOT LIKE 'patient/%' OR (public.zenithrx_grant()->>'rank_role' IN ('Pharmacy Owner','Supervising Pharmacist') AND EXISTS(SELECT 1 FROM public.clinical_authorizations c WHERE c.tenant_id=files.tenant_id AND c.user_id=auth.uid() AND c.status='active' AND c.expires_on>=current_date)))));
-- Batch eligibility is enforced by the portal wrapper, not a legacy aggregate expiry.
DO $$ DECLARE definition text; BEGIN
 definition:=pg_get_functiondef('public.zenithrx_patient_command_phase2(text,uuid,text,jsonb)'::regprocedure);
 definition:=replace(definition,'OR d.expiry_date<current_date OR d.shelf_location ILIKE ''%quarantine%''','OR d.archived');
 EXECUTE definition;
END $$;
COMMIT;
