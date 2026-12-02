# Collaborator Invitation Migration and Rollback

Migration: `supabase/migrations/053_durable_collaborator_invitations.sql`

## Preconditions

1. Take a verified database backup and record its immutable identifier.
2. Apply the migration to an isolated staging project with the same schema version as production.
3. Confirm every existing inviter maps to a verified `auth.users.id`. Do not manufacture replacement administrators.
4. Review legacy `.data/verified-invitations.json` records. Prepare a separate manifest containing `invitationId`, verified `createdBy`, `reviewedBy`, a substantive `review`, and the matching `userId` for current authority records. Import only attributable records; never import raw invitation tokens because the file contains only hashes.
5. Configure server-only `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Never expose the service key through a `VITE_` variable.

Run `npm run migrate:collaborators -- <legacy-json> <reviewed-manifest-json>` first. This performs validation only and does not connect to or change the database. After reviewing the dry-run count and target backup, an approved operator may set `CONFIRM_COLLABORATOR_IMPORT=APPLY_REVIEWED_IMPORT` and repeat the command with `--apply`. The importer stops on the first database conflict and never modifies the source file.

## Validation

- Confirm anonymous and authenticated browser roles cannot select or mutate either collaborator table.
- Confirm the service role can create, inspect, conditionally update, revoke, and list invitations.
- Race two accept requests and verify exactly one conditional revision update succeeds.
- Race two resend requests and verify one token rotation succeeds.
- Confirm the current-email partial unique index rejects duplicate pending or active invitations.
- Confirm tenant owners cannot create or view grants outside their tenant through the API.
- Confirm scoped platform administrators cannot become Super Admin or grant permissions outside their own reviewed authority.
- Inspect audit events and verify they contain no token hash, raw token, password, or SMTP credential.

## Deployment

1. Apply the migration before deploying the application build.
2. Deploy one application instance and run readiness plus invitation smoke tests.
   Run `npm run check:collaborator-storage` against staging before starting the instance; it performs a zero-row schema query and fails when migration 053 is absent.
3. Expand to the remaining instances only after database-backed reads and writes succeed.
4. Retain the legacy file as read-only evidence until the migration has been reconciled and approved for archival.

## Interrupted activation reconciliation

An invitation in `ACCEPTING` may indicate that identity-provider authority was written before database finalization completed. Do not resend, revoke, edit identity metadata, or manually mark the row active before comparison.

1. Open the delegated collaborator matrix as an authorized administrator or pharmacy owner within the invitation's scope.
2. Select **Reconcile** on the `ACTIVATION REVIEW` record.
3. The server retrieves the recorded `user_id` directly from the identity provider and compares verified email, role, rank, tenant, domain, permissions, active state, and access expiry with the durable invitation.
4. An exact match finalizes the record as `ACTIVE` and writes an audit event.
5. A missing identity or any mismatch remains `ACCEPTING` and requires security review. The endpoint never changes or broadens the identity-provider grant.

Repeated reconciliation is safe because only an `ACCEPTING` row at the expected revision can transition. Preserve the record and identity metadata when escalating a mismatch.

## Rollback

Application rollback is preferred. Redeploy the previous build while preserving the new tables and audit events. Do not drop the tables during an incident.

If the new application has written invitation records, rolling back to file persistence creates split authority and is prohibited. Disable invitation mutation endpoints until the application can be restored or an explicitly reviewed data-export procedure is completed.

Schema removal is destructive and requires separate approval. A schema rollback must first export both tables, revoke active grants issued through affected invitations, reconcile `auth.users.raw_app_meta_data.zenithrx`, and preserve audit evidence. The migration intentionally contains no automatic destructive down script.
