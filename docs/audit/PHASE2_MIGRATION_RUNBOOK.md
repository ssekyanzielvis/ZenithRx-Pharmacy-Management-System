# Phase 2 migration and recovery runbook

Status: development/staging only. Production deployment is blocked by the open items in [validation](PHASE2_VALIDATION.md). These instructions do not authorize running anything against production.

## Preconditions

1. Preserve the existing database, the legacy server sync store, and browser-held operational records before running a client that clears old caches. Do not treat demo/seed rows as legitimate records. The existing authentication/cache lifecycle also needs review during extraction.
2. Confirm the target is an isolated staging project and the migration history matches the repository. No production URL, credentials, or environment files should be used by the local test harness.
3. Apply reviewed Phase 1 identity controls first. Migrations 043/044 depend on the Phase 1 helpers in 042 and the schemas from 001–041. Do not replay historical seed migrations over an existing populated project simply because the fresh-database replay passes.
4. Resolve legitimate user grants through the approved Phase 1 migration/recovery process. Never invent replacement administrators or publish credentials in this report.
5. Use a sanitized copy with representative existing sales, prescriptions, stock movements, patient profiles, and invalid-reference examples. PostgreSQL 18.6 replay is evidence for that version; it does not prove every supported Supabase PostgreSQL version is compatible.

## Apply and inspect

- Review [043](../../supabase/migrations/043_atomic_pharmacy_operations.sql) and [044](../../supabase/migrations/044_patient_durable_commands.sql). Each is transactional. They add storage/columns/indexes and restrict direct browser DML; they do not delete historical rows.
- Capture row counts and reconciliation totals before and after. Inspect function ACLs, RLS, and indexes using [schema inventory](PHASE2_SCHEMA_INVENTORY.md) and the reproducible [audit script](../../scripts/phase2/schema-audit.ts).
- The migrations are ordered migration-runner inputs, not scripts intended for repeated manual execution. If the connection drops during DDL, inspect the migration history and database objects before retrying; do not guess whether COMMIT succeeded.
- Historical sales receive `legacy_unverified`. Reconcile header, line, payment, and stock evidence before any separately approved conversion to completed. Do not perform a blanket status update.
- Six `NOT VALID` constraints enforce new rows but preserve historical exceptions. Find violations with read-only joins comparing each child's tenant to its referenced parent/drug and rows with `dispensed_qty > quantity`. Have an operator review every exception. Only then run explicit `VALIDATE CONSTRAINT` statements in staging and schedule the production equivalent through the normal approval process.
- Nonconcurrent index creation and ALTER TABLE may take locks. Measure duration/locking on representative staging data before planning any production window.

## Patient identity mapping

[044](../../supabase/migrations/044_patient_durable_commands.sql) creates a service-only `patient_subject_bindings` table. Map a verified existing authentication subject to the correct canonical patient profile UUID using an operator-reviewed source record. Record the approving operator. The subject and patient columns are unique to prevent ambiguous bindings.

Do not infer identity from browser storage, names, email display strings, or unverified phone numbers. Do not create a replacement profile solely to avoid resolving a conflict. An unmapped account retains its existing authentication mechanism but patient commands fail explicitly until migration is reviewed. Test an existing legitimate account after mapping before enabling patient ordering.

## Application compatibility

Deploying the new database privilege boundary without the corresponding application will reject old piecemeal writers. Keep both sides on the same reviewed release. The client must use verified Supabase sessions for staff RPCs and verified server sessions for patient commands. Service-role credentials stay server-side.

The reference-only sync hub uses a new file. It does not import or overwrite the historical critical sync file. Legacy browser and server records require a separate reviewed importer with provenance, tenant mapping, deduplication, validation, and a reconciliation report. No automatic importer has been run.

Only confirmed cash sales are supported by the current core settlement path. External/split settlement, fiscal certification, courier completion, prescription returns, partial refunds, and substitution integrations must not be presented as successful until their verified server paths exist. Patient order creation records a request; it does not reserve stock or claim payment/dispatch.

## Recovery and rollback

- A failed command transaction rolls back header, lines, stock, movements, and its idempotency claim together. Correct the input or transient storage fault and retry with the original operation ID.
- A lost response is an unknown outcome, not a proven rollback. Query the durable operation result under the verified tenant/actor, or retry the identical request with the original ID. Do not create a new ID to force acceptance. Changed-payload conflicts require review of the existing result.
- Profile and prescription revision conflicts require reload and review; never force an overwrite. Stock-count conflicts similarly require a new physical-count decision.
- The supported business reversal is an authorized, recorded compensating transaction. Do not delete stock movements, receipts, or operation rows to undo a sale.
- If an application defect requires rollback, pause affected writes, retain the additive schema and ledger, and fix forward or deploy a compatible client. Do not restore the old direct-write privileges or generic critical-data mirror as an emergency shortcut.
- A database restore after new writes can lose committed operations. It requires an approved point-in-time recovery plan, captured post-backup operations, and reconciliation before reopening. No destructive down migration is supplied or authorized.
- The local harness retains isolated clusters and logs for inspection. It does not connect to production, and does not recursively delete those directories. Inspect absolute paths and confirm a cluster is stopped before any separately authorized cleanup.

## Required release validation

Run the core SQL suite, client integrity tests, security suite, TypeScript checks, and all builds. Then verify real Supabase/browser workflows, migration compatibility on sanitized existing data, two-account/two-tenant switching, unknown-commit recovery, provider settlement boundaries, and all remaining critical services listed in the validation report. Any unresolved item keeps Phase 2 open.
