# Delegated Collaborator Phase D — Durable Authority and Tenant Isolation

Date: 1 December 2026  
Branch: `development/phase9-release-readiness`

## Outcome

Phase D replaces the runtime `.data` invitation authority path with a server-only Supabase repository backed by PostgreSQL. Production and normal development now fail closed when authoritative collaborator storage is unavailable. File persistence is available only when the isolated security runner explicitly sets `ZENITHRX_INVITATION_STORE=local`.

The migration was replayed successfully with all preceding migrations in an isolated embedded PostgreSQL staging environment. It was not applied to the configured remote Supabase project or production.

## Architecture

- `collaboratorStore.ts` maps application invitation records to `public.collaborator_invitations` through a server-only service-role client.
- `collaboratorRoutes.ts` awaits authoritative reads and writes and reports storage unavailability rather than returning a success state.
- Every mutation uses a revision predicate. Concurrent transitions based on the same revision allow exactly one winner.
- `053_durable_collaborator_invitations.sql` creates constrained invitation and append-only event tables, indexes, service-role grants, forced RLS, and scoped `platform_admin` grant recognition.
- Browser `anon` and `authenticated` roles receive no table privileges. All tenant and role decisions remain in the verified server API.

## Database controls

| Control | Implementation |
| --- | --- |
| Token protection | Only a SHA-256 token hash is stored; raw tokens are never written to either table |
| Duplicate prevention | Partial unique index on normalized email for pending, accepting, active, and suspended records |
| Concurrency | Monotonic `revision` with conditional updates |
| Tenant shape | Staff grants require `tenant_id`; platform grants require a reviewed domain and prohibit `tenant_id` |
| Role shape | Only `staff` and `platform_admin` invitation authority values are accepted |
| Expiry | Invitation and optional access expiry use `timestamptz` constraints |
| Deletion | Tenant, inviter, invitee, invitation, and event relationships use `ON DELETE RESTRICT` |
| Browser isolation | Forced RLS plus revoked `anon` and `authenticated` privileges |
| Audit | Trigger records create, status, token-rotation, and update events without token material |
| Platform authorization | Verified `platform_admin` grants require an approved rank, domain, permissions array, active state, version, confirmed email, and unexpired access |

## Changed files

- `collaboratorStore.ts`: authoritative server repository and explicit isolated-test adapter.
- `collaboratorRoutes.ts`: asynchronous durable reads, fail-closed errors, database uniqueness, revision-checked acceptance, resend, delivery recording, and revocation.
- `supabase/migrations/053_durable_collaborator_invitations.sql`: schema, indexes, forced RLS, grants, audit trigger, and platform grant validation.
- `scripts/run-security-tests.ts`: explicitly selects the isolated local adapter.
- `scripts/phase2/collaborator-workflows.test.ts`: database constraint, race, RLS, scoped-role, and audit tests.
- `scripts/phase2/validate.ts`: includes collaborator database validation in the complete isolated staging suite.
- `docs/operations/COLLABORATOR_MIGRATION_ROLLBACK.md`: preconditions, deployment order, validation, and non-destructive rollback.

## Validation results

| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed for the main and patient TypeScript projects |
| `npm run test:security` | Passed all security regression checks and 10 real-server checks |
| `npm run test:data` | Passed replay of migrations 001–053 and all existing transactional suites |
| `npm run build` | Passed Vite production build and bundled Express server |

Dedicated Phase D database checks passed:

1. Duplicate current invitation email rejected by the database.
2. Two concurrent transitions produced exactly one successful revision update.
3. Authenticated browser role could not read authority records.
4. Scoped platform grant was recognized without Super Admin elevation.
5. Durable audit events were created without token hashes.
6. Database state survived the suite's PostgreSQL restart validation.

The build retains the existing mixed static/dynamic import warning for `posDispensingService.ts` and the approximately 2.45 MB main bundle warning.

## Deployment requirements

1. Back up the target database and record the backup identifier.
2. Rehearse the migration in a Supabase staging project, including Auth and PostgREST behavior. Embedded PostgreSQL proves SQL compatibility but does not prove remote service configuration.
3. Reconcile legacy file records with verified `auth.users` identities. Do not import unknown inviters, raw credentials, expired grants, or fabricate administrators.
4. Apply migration 053 before deploying this application build. Deploying the build first causes collaborator endpoints to fail closed.
5. Rotate or repair the SMTP credential and complete a real-mailbox delivery test.
6. Run API checks for Super Admin, platform administrator, pharmacy owner, unauthorized staff, cross-tenant access, acceptance races, resend races, and revocation.
7. Preserve the legacy file as read-only evidence until reconciliation is approved; do not run both stores as authorities.

## Remaining risks

- Remote Supabase migration and PostgREST behavior are unverified in this workspace.
- SMTP authentication remains rejected with provider error `535 / EAUTH`; invitations cannot be considered deliverable.
- Identity-provider grant update and database finalization span two external systems. The invitation is claimed before the grant update, but a process failure between provider success and database finalization requires an operator reconciliation procedure. A future outbox/reconciler should close this distributed-transaction gap.
- Existing historical database audit reports eight `NOT VALID` constraints outside this collaborator change; they require their existing release review.
- Production data reconciliation and backup evidence require manual approval and access to the target environment.

## Phase D decision

The durable collaborator implementation and isolated validation pass. Production release remains blocked until migration 053 is applied and verified in a Supabase staging project, legacy records are reconciled, SMTP is repaired, and the distributed identity/database reconciliation procedure is operationally approved. No production database or infrastructure was changed.
