-- Phase D: authoritative delegated collaborator invitation lifecycle.
-- Forward-only. Apply to isolated staging and run the Phase D validation before production.
BEGIN;

CREATE TABLE IF NOT EXISTS public.collaborator_invitations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 token_hash text NOT NULL UNIQUE CHECK (token_hash ~ '^[0-9a-f]{64}$'),
 email text NOT NULL CHECK (email=lower(email) AND length(email)<=254),
 full_name text NOT NULL DEFAULT '' CHECK (length(full_name)<=200),
 tenant_id uuid REFERENCES public.tenants(id) ON DELETE RESTRICT,
 authority_role text NOT NULL CHECK (authority_role IN ('staff','platform_admin')),
 rank_role text NOT NULL,
 domain_scope text CHECK (domain_scope IN ('FINANCE','INVENTORY','CLINICAL_OVERSIGHT','SECURITY_COMPLIANCE','FULL_PLATFORM')),
 permissions text[] NOT NULL DEFAULT '{}',
 created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 user_id uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
 status text NOT NULL CHECK (status IN ('INVITATION_PENDING','ACCEPTING','ACTIVE','EXPIRED','SUSPENDED','REVOKED')),
 invitation_expires_at timestamptz NOT NULL,
 access_expires_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 invitation_sent_at timestamptz,
 accepted_at timestamptz,
 revoked_at timestamptz,
 last_resend_at timestamptz,
 delivery_status text NOT NULL DEFAULT 'NOT_SENT' CHECK (delivery_status IN ('NOT_SENT','PROVIDER_ACCEPTED','DELIVERY_FAILED')),
 delivery_attempted_at timestamptz,
 delivery_attempt_count integer NOT NULL DEFAULT 0 CHECK (delivery_attempt_count>=0),
 delivery_error_category text,
 provider_message_id text,
 grant_applied_at timestamptz,
 activation_last_checked_at timestamptz,
 activation_error_category text,
 revision bigint NOT NULL DEFAULT 0 CHECK (revision>=0),
 CHECK ((authority_role='staff' AND tenant_id IS NOT NULL AND domain_scope IS NULL) OR
        (authority_role='platform_admin' AND tenant_id IS NULL AND domain_scope IS NOT NULL)),
 CHECK (access_expires_at IS NULL OR access_expires_at>created_at)
);

CREATE UNIQUE INDEX IF NOT EXISTS collaborator_invitations_current_email_uq
 ON public.collaborator_invitations (lower(email))
 WHERE status IN ('INVITATION_PENDING','ACCEPTING','ACTIVE','SUSPENDED');
CREATE INDEX IF NOT EXISTS collaborator_invitations_tenant_status_idx ON public.collaborator_invitations(tenant_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS collaborator_invitations_user_idx ON public.collaborator_invitations(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS collaborator_invitations_expiry_idx ON public.collaborator_invitations(invitation_expires_at) WHERE status='INVITATION_PENDING';

CREATE TABLE IF NOT EXISTS public.collaborator_invitation_events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 invitation_id uuid NOT NULL REFERENCES public.collaborator_invitations(id) ON DELETE RESTRICT,
 actor_id uuid,
 event_type text NOT NULL,
 previous_status text,
 new_status text,
 occurred_at timestamptz NOT NULL DEFAULT now(),
 details jsonb NOT NULL DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS collaborator_invitation_events_invitation_idx ON public.collaborator_invitation_events(invitation_id,occurred_at DESC);

CREATE OR REPLACE FUNCTION public.audit_collaborator_invitation_change() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 INSERT INTO public.collaborator_invitation_events(invitation_id,actor_id,event_type,previous_status,new_status,details)
 VALUES(NEW.id,NULL,CASE WHEN TG_OP='INSERT' THEN 'INVITATION_CREATED' WHEN OLD.status IS DISTINCT FROM NEW.status THEN 'STATUS_CHANGED' WHEN OLD.token_hash IS DISTINCT FROM NEW.token_hash THEN 'TOKEN_ROTATED' ELSE 'INVITATION_UPDATED' END,
        CASE WHEN TG_OP='UPDATE' THEN OLD.status END,NEW.status,
        jsonb_build_object('revision',NEW.revision,'delivery_status',NEW.delivery_status));
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS collaborator_invitation_audit ON public.collaborator_invitations;
CREATE TRIGGER collaborator_invitation_audit AFTER INSERT OR UPDATE ON public.collaborator_invitations
 FOR EACH ROW EXECUTE FUNCTION public.audit_collaborator_invitation_change();

ALTER TABLE public.collaborator_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaborator_invitations FORCE ROW LEVEL SECURITY;
ALTER TABLE public.collaborator_invitation_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaborator_invitation_events FORCE ROW LEVEL SECURITY;
REVOKE ALL ON public.collaborator_invitations,public.collaborator_invitation_events FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.collaborator_invitations TO service_role;
GRANT SELECT,INSERT ON public.collaborator_invitation_events TO service_role;
GRANT USAGE,SELECT ON SEQUENCE public.collaborator_invitation_events_id_seq TO service_role;
REVOKE ALL ON FUNCTION public.audit_collaborator_invitation_change() FROM PUBLIC,anon,authenticated;

-- Recognize reviewed, scoped platform grants without treating them as Super Admin grants.
CREATE OR REPLACE FUNCTION public.zenithrx_grant()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE g jsonb; confirmed timestamptz; banned timestamptz;
BEGIN
 SELECT raw_app_meta_data->'zenithrx',email_confirmed_at,banned_until INTO g,confirmed,banned FROM auth.users WHERE id=auth.uid();
 IF confirmed IS NULL OR banned>now() OR g->>'active' IS DISTINCT FROM 'true' OR COALESCE(g->>'version','')!~'^[1-9][0-9]*$' THEN RETURN NULL; END IF;
 IF g?'expires_at' AND (g->>'expires_at')::timestamptz<=now() THEN RETURN NULL; END IF;
 IF g->>'role'='quantum_admin' AND g->>'rank_role'='Super Admin' THEN RETURN g; END IF;
 IF g->>'role'='platform_admin' AND g->>'rank_role'=ANY(ARRAY['Domain Admin','Admin Collaborator'])
    AND g->>'domain_scope'=ANY(ARRAY['FINANCE','INVENTORY','CLINICAL_OVERSIGHT','SECURITY_COMPLIANCE','FULL_PLATFORM'])
    AND jsonb_typeof(g->'permissions')='array' THEN RETURN g; END IF;
 IF g->>'role'='staff' AND g->>'tenant_id'~*'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    AND g->>'rank_role'=ANY(ARRAY['Pharmacy Owner','Supervising Pharmacist','Assistant Pharmacist','Pharmacy Technician','Intern Pharmacist','POS Cashier / Dispenser','Store & Inventory Manager','Finance & Claims Officer','External Auditor (NDA)']) THEN RETURN g; END IF;
 RETURN NULL;
EXCEPTION WHEN invalid_datetime_format OR datetime_field_overflow THEN RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.zenithrx_grant() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.zenithrx_grant() TO authenticated,service_role;

COMMIT;
