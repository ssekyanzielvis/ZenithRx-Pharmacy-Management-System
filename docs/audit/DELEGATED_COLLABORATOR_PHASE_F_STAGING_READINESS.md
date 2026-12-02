# Delegated Collaborator Phase F — Staging Readiness and Legacy Reconciliation

Date: 1 December 2026

## Outcome

Phase F adds dry-run-first legacy invitation reconciliation and an explicit remote schema preflight. It does not connect to the configured remote project unless an operator deliberately runs the preflight or applies a reviewed import.

## Controls added

- Production environment validation rejects `ZENITHRX_INVITATION_STORE=local`.
- `npm run check:collaborator-storage` performs a service-role, zero-row schema query and fails when authoritative configuration or migration 053 is missing.
- `npm run migrate:collaborators -- <source> <manifest>` validates without changing the database.
- Applying an import additionally requires `--apply` and `CONFIRM_COLLABORATOR_IMPORT=APPLY_REVIEWED_IMPORT`.
- Every imported record requires an attributable verified inviter and documented human review.
- Active, accepting, and suspended records require a reviewed user identity matching the legacy record.
- Invalid token hashes, UUIDs, email addresses, statuses, expiries, roles, tenant shape, and platform scope stop the entire preparation step.
- The importer inserts one record at a time and stops on the first conflict so operators can reconcile without silently skipping data.
- Source files and secrets are never printed or modified.

## Files

- `scripts/phase10/import-collaborator-invitations.ts`
- `scripts/phase10/collaborator-storage-preflight.ts`
- `scripts/phase10/collaborator-import.test.ts`
- `scripts/phase9/environment.ts`
- `docs/operations/COLLABORATOR_MIGRATION_ROLLBACK.md`
- `package.json`

## Validation

| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm run test:collaborator-migration` inside sandbox | Did not execute: `tsx` failed with `uv_os_get_passwd` / `ENOMEM` |
| `npm run test:collaborator-migration` outside sandbox | Passed, four validation checks |
| `npm run test:operations` | Passed environment, health, telemetry, and recovery-denial checks |

The remote storage preflight was intentionally not run because the available environment may point to a real hosted project and this phase has no authorization to operate on production. The command is ready for an approved isolated Supabase staging environment.

## Remaining manual staging work

1. Provision or identify an isolated Supabase staging project.
2. Capture a verified backup and migration history.
3. Apply migration 053 using the approved deployment identity.
4. Run the remote collaborator storage preflight.
5. Prepare and review the legacy mapping manifest without copying secrets into source control.
6. Run the dry run, review counts, then separately approve any import.
7. Validate API authorization, PostgREST behavior, invitation acceptance, reconciliation, revocation, and audit evidence.
8. Repair SMTP and prove provider acceptance plus real mailbox receipt.

No hosted database, production account, email provider, or infrastructure was changed.
