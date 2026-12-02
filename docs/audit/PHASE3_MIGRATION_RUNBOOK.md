# Phase 3 migration and recovery

No production migration has been executed. This plan supplements the [Phase 2 runbook](PHASE2_MIGRATION_RUNBOOK.md).

## Preflight and rollout

1. Take and verify a recoverable database backup in an approved staging environment. Preserve legacy browser/server/module records for reviewed import; never treat seeded examples as actual stock.
2. Confirm migrations 001–044 and their expected grants/functions are installed. Inspect legacy medicine quantities, duplicate identifiers, supplier/PO inconsistencies and recalled/quarantined stock on a sanitized staging copy. Confirm the existing `idx_drugs_batch_per_tenant` index is present as expected.
3. Review [045](../../supabase/migrations/045_stock_lot_ledger.sql) and [046](../../supabase/migrations/046_stock_command_integration.sql) together. 045 adds command-owned tables, constraints, RLS, availability and stock commands. 046 replaces the core command body and drops the obsolete medicine-level batch-label index; canonical lots enforce the correct uniqueness boundary. Neither migration deletes pharmacy data. Both run within transactions. The new supplier FK is initially `NOT VALID` for historical compatibility; new writes are checked.
4. Run the complete automated suite in isolated PostgreSQL, then run real Supabase/browser scenarios in a separately configured staging project. These migrations assume PostgreSQL support for security-invoker views (as exercised on PostgreSQL 18.6).
5. Pause affected stock writers during the coordinated migration/client rollout. Do not expose a mixed deployment in which old simulation screens or clients claim completion against retired interfaces. Publish/reload the PostgREST schema cache through the staging deployment's supported procedure and verify nested order/item reads and RPC exposure.
6. Create actual suppliers and locations. Link historical purchase orders to their reviewed supplier before receiving. Medicine creation records an explicitly entered opening batch; receiving posts supplier-linked additions. Never invent manufacturer batch labels or use a random generated number as a product barcode.
7. For existing medicines, use `lot_adopt` with the exact expected aggregate quantity, itemized batch counts, known expiry/location/restriction and a recorded review reason. The sum must equal the existing quantity; a stale count or existing mapping is rejected. The UI maps a single reviewed batch into quarantine; a supervisor may release it after review. Multi-batch mappings require an itemized command. No silent automatic backfill is supplied.
8. Reconcile balances: for each mapped medicine, physical `drugs.stock_qty` must equal the sum of all `stock_lots.quantity`. Available quantity excludes expired, held, recalled, damaged, restricted or inactive-location stock. Check movement arithmetic and exact receipt allocations. Reconcile old recalls before any release; manufacturer recall commands affect all mapped locations for that medicine/batch.
9. Release only after two-role/two-tenant tests, receiving/stocktake rollback, concurrent sale/transfer checks, receipt provenance, browser recovery and real scanner/tablet workflows pass. The deployment decision remains separate from local test success.

## Recovery

- Failed receiving/count/allocation/transfer transactions roll back their stock, lot movements, headers/lines, order counters and operation claim together. Keep the same operation ID for uncertain retries; a unique supplier delivery reference additionally prevents posting the same delivery using a fresh ID.
- Multi-batch stocktakes use captured lot revisions. Any stale count aborts the entire posting. Recount and review rather than overwriting another operator's changes. Unsaved screen drafts are not durable records and are labelled accordingly.
- A movement history entry is not deleted to correct an error. Use a new reviewed compensating count/transfer or the supported safe reversal. Recalled stock cannot be relabelled to bypass its restriction. Destruction/vendor-return commands are not implied by a state toggle.
- If client rollback is required, pause stock writes and retain the lot schema and ledger. Do not restore simulation interfaces or direct browser table writes. Fix forward with a compatible client.
- Reinstating the old batch-label uniqueness index may fail after valid different medicines share a label. Never delete or rename actual records merely to force that obsolete index back. Review compatibility and recovery explicitly.
- A database restore after new stock transactions can lose legitimate movements. Require an approved point-in-time recovery/reconciliation plan before restoring. No destructive down migration is provided.
