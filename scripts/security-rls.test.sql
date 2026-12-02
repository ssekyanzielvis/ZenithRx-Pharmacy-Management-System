-- Staging only; run with psql -v ON_ERROR_STOP=1 after migration 042.
-- Transaction rolls back all fixture accounts and rows. Never run against production.
BEGIN;
INSERT INTO auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data)
VALUES ('f1000000-0000-4000-8000-000000000001','phase1-test@example.invalid',now(),
'{"zenithrx":{"role":"staff","rank_role":"POS Cashier / Dispenser","active":true,"version":1,"tenant_id":"f2000000-0000-4000-8000-000000000001"}}',
'{"role":"Super Admin","is_super_admin":true}');
INSERT INTO public.tenants(id,name,slug,location,contact_phone,contact_email,package_tier)
VALUES ('f2000000-0000-4000-8000-000000000001','Test A','phase1-security-test-a','Test','Test','a@example.invalid','Starter'),
('f2000000-0000-4000-8000-000000000002','Test B','phase1-security-test-b','Test','Test','b@example.invalid','Starter');
SELECT set_config('request.jwt.claims','{"sub":"f1000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 IF public.is_super_admin() THEN RAISE EXCEPTION 'User metadata escalated privileges'; END IF;
 IF public.get_tenant_id() IS DISTINCT FROM 'f2000000-0000-4000-8000-000000000001'::uuid THEN RAISE EXCEPTION 'Valid tenant missing'; END IF;
 IF (SELECT count(*) FROM public.tenants WHERE id IN ('f2000000-0000-4000-8000-000000000001','f2000000-0000-4000-8000-000000000002'))<>1 THEN RAISE EXCEPTION 'Cross-tenant visibility'; END IF;
 IF public.zenithrx_can_write('users') OR public.zenithrx_can_write('drugs') OR public.zenithrx_can_write('tenants') THEN RAISE EXCEPTION 'Cross-role write allowed'; END IF;
 IF NOT public.zenithrx_can_write('pos_transactions') THEN RAISE EXCEPTION 'Legitimate cashier POS permission missing'; END IF;
 UPDATE public.tenants SET nda_verified=true WHERE id='f2000000-0000-4000-8000-000000000001';
 IF FOUND THEN RAISE EXCEPTION 'Cashier modified tenant governance'; END IF;
END $$;
RESET ROLE;
UPDATE auth.users SET raw_app_meta_data=jsonb_set(raw_app_meta_data,'{zenithrx,active}','false') WHERE id='f1000000-0000-4000-8000-000000000001';
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 IF public.zenithrx_grant() IS NOT NULL THEN RAISE EXCEPTION 'Revoked grant accepted'; END IF;
 IF EXISTS(SELECT 1 FROM public.tenants WHERE id='f2000000-0000-4000-8000-000000000001') THEN RAISE EXCEPTION 'Revoked account read data'; END IF;
END $$;
RESET ROLE;
ROLLBACK;
