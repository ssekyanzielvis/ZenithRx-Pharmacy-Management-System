# Phase 6 patient migration and operations

Do not deploy until the [validation release gates](PHASE6_VALIDATION.md) are closed. Nothing in this runbook has been applied to production.

## Staging and rollout

1. Preserve a recoverable database backup, existing patient identity JSON and deployment configuration in approved restricted storage. Do not paste credentials, hashes, health records or recovery tokens into tickets/logs.
2. Apply migrations 001-052 in order to an isolated production-equivalent Supabase staging project. The local PostgreSQL harness passed, but hosted roles, PostgREST schema cache and R2 are separate checks. Review 050-052; do not drop or recreate patient tables.
3. Configure server-only Supabase service credentials, a strong auth signing secret and private R2 storage. Never ship the service key to either frontend. Verify CORS only for approved origins, conditional object copies, file MIME/size/signatures, short-lived attachment downloads and browser denial of metadata activation. Failed copies must leave the file unconfirmed. Orphaned pending/copied files require a reviewed retention process; no deletion job is included.
4. Migrate legacy patient accounts only after individually reviewing identity mappings. [Import utility](../../scripts/phase2/import-patient-accounts.ts) expects the original array of `{profile,passwordHash}` records and a separately reviewed array of `{subject,patientId,review}` mappings. Existing patient UUIDs and password hashes are retained. No administrator or replacement patient accounts are silently created.

   Dry run: `npx tsx scripts/phase2/import-patient-accounts.ts <restricted-legacy-json> <reviewed-manifest-json>`.

   Explicit staging apply: same command with `--apply`, using target server-only environment credentials. The dry run validates input structure; it does not prove database compatibility. Imports are atomic per account, not per file. If interrupted, reconcile imported subjects and construct a reviewed remaining-only manifest before resuming. Never delete existing accounts to make a retry succeed. Phone normalization supports Uganda's local leading-zero format; collisions or inconsistent bindings must be resolved through identity review, not automatic merging.
5. Require existing patients to sign in again: earlier tokens without the new session version are rejected. Confirm real existing passwords against migrated accounts. New registration cannot take ownership of an existing profile by matching a phone number.
6. Deploy backend and both frontends together. New pharmacy publication settings default off. A verified owner/supervisor enables discovery and pickup requests only after checking pharmacy operations and contact details. Exercise unauthenticated, patient, cashier, licensed pharmacist, supervisor and other-tenant access.
7. Run an actual staged upload, licensed document review, pickup request, committed POS sale, handover and refund; verify inbox/order/payment consistency. Patient order creation leaves payment pending and stock unchanged. Prescription document review never replaces the clinical authorization checks.
8. Enable AI only after configured-provider privacy review and consent acceptance. Verify requests do not include stored health profiles automatically. Test provider outage; no clinical reassurance should be fabricated.

## Recovery and revocation

- Patient requests recovery in the account screen; the request is stored durably and the response explicitly says no reset message has been sent.
- Authorized recovery operators review the restricted `patient_recovery_requests` queue. Registration email/phone fields are not proof of ownership. Use the organization's independently approved identity verification procedure; record meaningful evidence without unnecessary health details.
- Verified quantum administrator calls `POST /api/auth/patient/recovery/:id/approve` with `identityReviewed: true` and `evidence` (at least 20 characters). This is a privileged operational action, not a public recovery shortcut. No admin account is created by this phase.
- The one-use opaque token is returned once; only its hash is stored, and it expires in 30 minutes. Deliver it privately after verification. Never log the response or include it in reports. Patient uses the recovery-token screen to set a strong password. Reset increments the account's session version, invalidating earlier sessions.
- Logout also increments the durable version, revoking all patient sessions. A database outage can prevent confirmation; the UI reports that server revocation was unconfirmed. For compromised accounts, an authorized operator can deactivate the database account and confirm access denial across instances. Record that action through the organization's audited privileged procedure.
- Rotate any previously exposed auth/service/storage/provider secrets through the respective providers and redeploy approved secret configuration. Rotation of the API signing secret revokes outstanding custom tokens. No secret values belong in source control.

## Validation commands

`npm run test:data`, `npm run test:security`, `npm run test:payments`, `npx tsx scripts/phase2/patient-routes.test.ts`, both TypeScript checks and `npm run build:all`.

Browser: start `npm run dev:patient`, then run `npx playwright test --config scripts/phase2/patient-browser.config.ts`. Tests use local Chrome, a 390px viewport and synthetic intercepted APIs. Stop the local preview afterward. For hosted integration, repeat with dedicated staging accounts and approved non-production storage/provider credentials; the synthetic tests do not certify external integrations.

## Rollback and recovery

Prefer a forward fix. Disable pharmacy publication/request acceptance and AI availability while investigating. Preserve new accounts, bindings, inbox events, order links and audit records. Never restore the insecure local JSON authentication path, weaken RLS or roll back the financial ledger to restore UI availability. If application rollback is needed, keep patient routes unavailable until the older build is proven compatible with the new identity model. Database restore requires a separately approved recovery plan that accounts for all transactions since backup. Do not run destructive down migrations or delete patient data as part of rollback.
