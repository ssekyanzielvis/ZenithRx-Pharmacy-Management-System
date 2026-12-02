# Phase 1 cutover, recovery and secret rotation

Do not deploy until the release blockers in the [Phase 1 report](./PHASE1_SECURITY_REMEDIATION.md) are resolved. Use staging first. No steps below were executed on production.

## Preserve legitimate access

1. Privately back up the database, identity configuration and persistent application data. Restrict access to historical collaborator files, browser exports, logs and backups: they may contain exposed credentials. Do not copy those credentials into tickets or this report.
2. Establish an operator-controlled identity-provider dashboard/API recovery path. Identify existing administrator and staff accounts by immutable provider user ID and independently verified email/employment/tenant ownership. Neither an email containing “admin”, a browser profile, historical role flags, nor an engineering key proves authority.
3. For each reviewed **existing** confirmed account, use a service-role operator session to merge `app_metadata.zenithrx` with the grant below. Do not replace unrelated app metadata. Do not create users or reset passwords automatically. Maintain a private reviewed mapping of user ID, tenant ID, role, approver and expiry.

```json
{
  "zenithrx": {
    "version": 1,
    "role": "staff",
    "rank_role": "Pharmacy Owner",
    "tenant_id": "<reviewed-existing-tenant-UUID>",
    "active": true,
    "expires_at": "<optional-future-ISO-timestamp>"
  }
}
```

Omit `expires_at` when indefinite access was explicitly approved. Administrator grants use `role: quantum_admin`, `rank_role: Super Admin`, and omit `tenant_id`. Increment an existing version whenever role, tenant, expiry or active status changes. Do not copy grants from editable user metadata. Keep the existing display profile aligned with the approved account/tenant using an operator transaction; new signup now only creates provider identity, and does not fabricate a privileged application profile.

4. Users with a valid existing provider account retain that account and password unless compromise requires reset. Use the provider's recovery flow to reset exposed passwords, confirm addressed email and revoke refresh sessions. Users who only existed in legacy local collaborator data must complete explicit registration/email verification before receiving a reviewed invitation. No automatic replacement administrator is authorized.
5. Exercise normal staff/admin login, wrong-password denial, recovery, valid/invalid/expired OTPs, invitation acceptance, grant expiry and revocation in staging. Confirm actual approved roles can access their legitimate workflows. Provider test doubles do not satisfy this step.

## Database and data cutover

1. Replay the existing migration chain plus [042](../../supabase/migrations/042_verified_identity_boundaries.sql) on an isolated staging copy with errors fatal. Run [SQL regressions](../../scripts/security-rls.test.sql) using `psql -v ON_ERROR_STOP=1 -f scripts/security-rls.test.sql`. The test rolls back fixture records. Never run the fixture script on production.
2. Inspect the generated policies for **every** table. Test two real staging tenants and each role through both PostgREST and Express. The service role bypasses RLS; never use service-role results to claim ordinary users are isolated. Test child rows, RPCs, anonymous catalog reads, POS, clinical, inventory and finance writes. Grant access only through reviewed server authorization; never restore blanket `USING (true)` writes or metadata-based admin detection.
3. Validate existing text tenant IDs against actual tenant UUIDs. Keep disputed records quarantined for review. Import legacy shared synchronization data into the new tenant-qualified store only after resolving ownership; never attach the whole old store to whichever user signs in first. Preserve patient IDs and password hashes; do not infer ownership from unverified phone numbers.
4. Inventory security-definer callers. Migration 042 restricts unsafe RPCs to the service role. Implement reviewed server authorization for any legitimate browser workflow that depended on those RPCs before enabling it. Review signup provisioning and profile creation rather than re-enabling unsafe triggers.

## Rotate and revoke

- Rotate the application signing secret to new cryptographically random material; coordinate across the deployment. Version-1 custom tokens are rejected. `AUTH_MIN_ISSUED_AT` can invalidate custom tokens issued before a UTC epoch-seconds cutoff.
- Retire engineering master keys/default credentials entirely. Do not replace them with another shared administrator password.
- Reset passwords that were stored or emailed in plaintext. Revoke affected provider sessions/refresh tokens. Increment the affected `zenithrx.version` or set `active: false`; server requests reread the live grant. Merely signing out one browser is insufficient incident response.
- Rotate any Supabase service-role, SMTP, payment, object-storage and API credentials confirmed exposed in repository history, client bundles, emails or logs. Use provider revocation procedures and update protected deployment configuration; publish no secret values. Rotate only after checking integration ownership and staging connectivity.
- Secure persistent `.data` files with least-privilege filesystem access and backups. Retain revoked-session state across restarts. Send JSON security events to an access-controlled durable logging sink with retention and alerts.

## Deployment precautions and rollback

Deploy coordinated server/client/service-worker artifacts during a controlled maintenance window after staged account recovery succeeds. Use HTTPS and the exact `APP_URL`; configure SMTP TLS. Verify new workers activate and clear old API caches. Test login after closing/reopening old tabs and switching tenants.

Run a single writer until invitation, revocation and rate-limit state are shared transactionally. Behind a proxy, validate the actual socket-IP behavior: blindly trusting `X-Forwarded-For` would reintroduce bypasses, while treating all clients as one IP can block legitimate users. Configure a bounded trusted proxy chain only after validating the deployment topology.

If staging or cutover fails, preserve logs and roll forward a reviewed fix or keep access in maintenance mode. Do not restore exposed credentials, production demo login, browser-only authorization, permissive RLS or automatic admin provisioning as a rollback shortcut. Keep the operator recovery channel available until all intended accounts and workflows have been verified.
