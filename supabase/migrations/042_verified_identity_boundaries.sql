-- Phase 1: forward-only authorization change. No accounts or tenant data are created.
-- REQUIRES staged replay and reviewed app_metadata.zenithrx grants before deployment.
BEGIN;

CREATE OR REPLACE FUNCTION public.zenithrx_grant()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE g jsonb; confirmed timestamptz; banned timestamptz;
BEGIN
  SELECT raw_app_meta_data->'zenithrx', email_confirmed_at, banned_until
    INTO g,confirmed,banned FROM auth.users WHERE id=auth.uid();
  IF confirmed IS NULL OR banned > now() OR g->>'active' IS DISTINCT FROM 'true'
     OR COALESCE(g->>'version','') !~ '^[1-9][0-9]*$' THEN RETURN NULL; END IF;
  IF g ? 'expires_at' AND (g->>'expires_at')::timestamptz <= now() THEN RETURN NULL; END IF;
  IF g->>'role'='quantum_admin' AND g->>'rank_role'='Super Admin' THEN RETURN g; END IF;
  IF g->>'role'='staff'
     AND g->>'tenant_id' ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
     AND g->>'rank_role'=ANY(ARRAY['Pharmacy Owner','Supervising Pharmacist','Assistant Pharmacist','Pharmacy Technician','Intern Pharmacist','POS Cashier / Dispenser','Store & Inventory Manager','Finance & Claims Officer','External Auditor (NDA)']) THEN RETURN g; END IF;
  RETURN NULL;
EXCEPTION WHEN invalid_datetime_format OR datetime_field_overflow THEN RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_grant() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.zenithrx_grant() TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.get_tenant_id() RETURNS uuid
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$ SELECT (public.zenithrx_grant()->>'tenant_id')::uuid $$;
CREATE OR REPLACE FUNCTION public.is_super_admin() RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$ SELECT COALESCE(public.zenithrx_grant()->>'role'='quantum_admin',false) $$;

-- Browser-facing profiles are display data. Signup metadata can never assign authority.
-- Provision the display profile alongside a reviewed grant using a trusted operator.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN RETURN NEW; END $$;

CREATE OR REPLACE FUNCTION public.zenithrx_can_write(resource text) RETURNS boolean
LANGUAGE plpgsql STABLE SET search_path=pg_catalog AS $$
DECLARE rank text := public.zenithrx_grant()->>'rank_role';
BEGIN
 IF public.is_super_admin() THEN RETURN true; END IF;
 IF resource=ANY(ARRAY['tenants','certified_pharmacies','users','roles','permissions','user_roles','role_permissions','collaborator_grants','sessions','mfa_factors'])
    OR resource ~ '(security|backup|subscription|payment_channel|invoice_sequence|audit)' THEN RETURN false; END IF;
 IF rank=ANY(ARRAY['Pharmacy Owner','Supervising Pharmacist']) THEN RETURN true; END IF;
 IF resource ~ '(prescription|clinical|medication|intervention|controlled|refill|ocr)' THEN RETURN rank=ANY(ARRAY['Assistant Pharmacist','Pharmacy Technician']); END IF;
 IF resource ~ '(drug|stock|inventory|supplier|purchase|p2p|recall|return|batch)' THEN RETURN rank='Store & Inventory Manager'; END IF;
 IF resource ~ '(payment|claim|financial|ledger|reconcil)' THEN RETURN rank='Finance & Claims Officer'; END IF;
 IF resource ~ '(pos_|customer|queue|appointment)' THEN RETURN rank=ANY(ARRAY['Assistant Pharmacist','Pharmacy Technician','POS Cashier / Dispenser']); END IF;
 RETURN false;
END $$;

-- Replace permissive policies rather than adding OR-combined policies beside them.
-- Unknown unscoped tables are administrator-only; staging must review this inventory.
DO $$
DECLARE t record; p record; scope text; read_scope text; parent_table text; parent_key text;
BEGIN
 FOR t IN SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
          WHERE n.nspname='public' AND c.relkind='r'
          AND NOT EXISTS(SELECT 1 FROM pg_depend d WHERE d.objid=c.oid AND d.deptype='e')
 LOOP
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t.relname);
  FOR p IN SELECT policyname FROM pg_policies WHERE schemaname='public' AND tablename=t.relname LOOP
   EXECUTE format('DROP POLICY %I ON public.%I',p.policyname,t.relname);
  END LOOP;
  scope := 'public.is_super_admin()';
  IF t.relname=ANY(ARRAY['tenants','certified_pharmacies']) THEN
   scope := '(public.is_super_admin() OR id=public.get_tenant_id())';
  ELSIF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name=t.relname AND column_name='tenant_id') THEN
   scope := '(public.is_super_admin() OR tenant_id::text=public.get_tenant_id()::text)';
  ELSIF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name=t.relname AND column_name='pharmacy_id') THEN
   scope := '(public.is_super_admin() OR pharmacy_id::text=public.get_tenant_id()::text)';
  ELSE
   parent_table:=NULL; parent_key:=NULL;
   CASE t.relname
    WHEN 'prescription_items' THEN parent_table:='prescriptions'; parent_key:='prescription_id';
    WHEN 'pos_transaction_items' THEN parent_table:='pos_transactions'; parent_key:='transaction_id';
    WHEN 'purchase_order_items' THEN parent_table:='purchase_orders'; parent_key:='purchase_order_id';
    WHEN 'claim_items' THEN parent_table:='claims'; parent_key:='claim_id';
    WHEN 'file_versions' THEN parent_table:='files'; parent_key:='file_id';
    WHEN 'export_job_items' THEN parent_table:='export_jobs'; parent_key:='export_job_id';
    ELSE NULL;
   END CASE;
   IF parent_table IS NOT NULL THEN
    scope:=format('(public.is_super_admin() OR EXISTS(SELECT 1 FROM public.%I parent WHERE parent.id=%I.%I AND parent.tenant_id=public.get_tenant_id()))',parent_table,t.relname,parent_key);
   END IF;
  END IF;
  read_scope:=scope;
  IF t.relname='users' THEN read_scope:='(public.is_super_admin() OR id=auth.uid() OR tenant_id=public.get_tenant_id())'; END IF;
  IF t.relname=ANY(ARRAY['nda_registered_pharmacies','medicine_knowledge_entries','pharmacy_queue_categories','permissions']) THEN read_scope:='public.zenithrx_grant() IS NOT NULL'; END IF;
  EXECUTE format('CREATE POLICY verified_read ON public.%I FOR SELECT TO authenticated USING (%s)',t.relname,read_scope);
  EXECUTE format('CREATE POLICY verified_insert ON public.%I FOR INSERT TO authenticated WITH CHECK ((%s) AND public.zenithrx_can_write(%L))',t.relname,scope,t.relname);
  EXECUTE format('CREATE POLICY verified_update ON public.%I FOR UPDATE TO authenticated USING ((%s) AND public.zenithrx_can_write(%L)) WITH CHECK ((%s) AND public.zenithrx_can_write(%L))',t.relname,scope,t.relname,scope,t.relname);
  EXECUTE format('CREATE POLICY verified_delete ON public.%I FOR DELETE TO authenticated USING ((%s) AND public.zenithrx_can_write(%L))',t.relname,scope,t.relname);
  IF t.relname=ANY(ARRAY['nda_registered_pharmacies','medicine_knowledge_entries','pharmacy_queue_categories']) THEN
   EXECUTE format('CREATE POLICY published_reference_read ON public.%I FOR SELECT TO anon,authenticated USING (true)',t.relname);
  END IF;
  IF t.relname='pharmacy_services' THEN
   EXECUTE 'CREATE POLICY published_services_read ON public.pharmacy_services FOR SELECT TO anon,authenticated USING (is_enabled=true)';
  END IF;
 END LOOP;
END $$;

-- Privileged RPCs must not bypass RLS on behalf of arbitrary API callers.
DO $$ DECLARE f record;
BEGIN
 FOR f IN SELECT p.oid::regprocedure AS signature FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='public' AND p.prosecdef AND p.proname<>'zenithrx_grant'
 LOOP
  EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC,anon,authenticated',f.signature);
  EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role',f.signature);
 END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_can_write(text),public.get_tenant_id(),public.is_super_admin() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.zenithrx_can_write(text),public.get_tenant_id(),public.is_super_admin() TO authenticated,service_role;
COMMIT;
