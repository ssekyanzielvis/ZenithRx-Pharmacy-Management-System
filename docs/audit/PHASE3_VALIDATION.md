# Phase 3 stock workflow validation

Branch: `development/phase3-stock-workflows`. Phase 0–2 working-tree changes were preserved. Production branches, infrastructure and data were not changed. No commit or push was performed.

**Status: implemented core stock workflows; local database validation passed. Production acceptance remains gated on real Supabase/browser validation and reviewed legacy mappings.** Phase 2 approval was treated as authorization to proceed, not evidence that its documented runtime gaps disappeared.

## Authoritative model and changed files

- [Migration 045](../../supabase/migrations/045_stock_lot_ledger.sql) adds tenant-scoped suppliers, locations, lots, immutable client-facing movement history, goods receipts/lines, purchase-order received counters, and a database-date availability view. Direct browser writes are revoked; commands validate live staff grants and tenant ownership. Adjustments, adoption, restrictions and stocktakes require a supervisor/owner; inventory managers can receive and transfer.
- [Migration 046](../../supabase/migrations/046_stock_command_integration.sql) connects the existing transaction boundary to lot accounting. Medicine creation and opening stock commit together. Existing unmapped balances cannot be sold until reviewed. Sale/dispensing locks medicine rows in a consistent order, allocates available unexpired lots by expiry/ID, deducts both projections, and records exact allocations atomically. Returns restore the recorded original lots only when safe. Historical receipts remain unverified.
- The obsolete medicine-level uniqueness index on manufacturer batch labels is replaced by canonical tenant/medicine/batch/location uniqueness. No records are deleted. Different medicines can legitimately have the same manufacturer label. Internal identifiers use database/browser UUID generation; manufacturer barcodes and batch labels must be entered or scanned, not invented.
- [Stock control service](../../src/services/stockControlService.ts) loads tenant-scoped records with pagination, checks account changes, and delegates writes to the existing retry-safe command boundary. [Database types](../../src/lib/database.types.ts) describe the new command-owned tables and availability view.
- [Stock workspace](../../src/components/StockControlWorkspace.tsx) provides medicine/barcode/batch search, physical versus available quantities, database-derived expiry/low-stock alerts, supplier/location creation, purchase drafts, supplier linking, multi-line receiving, individual counts, atomic multi-batch stocktake posting, transfers, restrictions/recalls, legacy single-batch mapping, zero-stock archival and movement review. Errors remain visible and uncertain commits retain request IDs. A successful write followed by a failed refresh is explicitly reported as committed.
- [Application routes](../../src/App.tsx) send batch, recall, reconciliation, transfer, procurement, reorder and expiry navigation to this shared stock workspace. [Inventory form](../../src/components/StockInventory.tsx) preserves captured count versions, removes invented barcodes/collision-prone draft IDs, and directs batch identity/location/expiry work to lot controls. [Drug repository](../../src/repositories/drugRepository.ts) excludes archived medicines from active inventory and archives through a verified command rather than deleting history.
- [FEFO service](../../src/services/fefoDispensingService.ts) loads recorded lots and no longer synthesizes fallback batches or deducts local quantities. [FEFO selector](../../src/components/FefoBatchSelector.tsx) reports loading errors and disallows an unsupported override. [Sale projection](../../src/services/posDispensingService.ts) expands actual lot splits onto receipt lines.
- Legacy simulation mutation entry points in [batch management](../../src/services/batchManagementService.ts), [reconciliation](../../src/services/stockReconciliationService.ts), [storage/transfers](../../src/services/storageAndTransferService.ts), [procurement](../../src/services/procureToPayService.ts), and [recall](../../src/services/medicineRecallService.ts) now reject calls explicitly. Their seed collections are empty; the active application routes use the canonical workflow instead. These retired interfaces do not claim supplier payment, shipment, patient notification, or clinical outreach occurred.

## Tested behavior

[Stock regressions](../../scripts/phase2/stock-workflows.test.ts) run alongside the [retained transaction suite](../../scripts/phase2/transactions.test.ts) in a fresh isolated PostgreSQL 18.6 instance. Minimal auth contracts execute real PostgreSQL RLS and functions; this is not a complete Supabase deployment.

| Validation | Result |
|---|---|
| Full migration replay | 001–046 passed; 156 public tables, 599 policies, seven historical-data constraints awaiting validation |
| Existing transaction tests | 32 checks passed, including genuine injected failures, rollback, role/tenant denial and concurrency |
| Phase 3 stock tests | 22 checks passed: creation/edit/archive; UUID returns; shared manufacturer labels across medicines; FEFO splits; expiry/quarantine/restriction/recall; concurrent deductions; transfers; supplier-linked partial receiving; duplicate/over-receiving denial; receiving storage-failure rollback; counts and atomic stocktake replay; role/RLS/direct-write denial; audited movement balance |
| Restart | Stock and original receipt survive PostgreSQL restart; retry does not deduct again |
| Authentication/security | Retained security suite passed; 12 real Express checks passed |
| Root/patient TypeScript | Passed after final form-default and dispensing-unit/category changes |
| PMS/server/patient builds | Passed after final form cleanup; oversized PMS chunk and mixed-import warnings remain |
| Receipt/payment integrity | Passed: recorded receipt projection and rejection of simulated settlement |
| Real Supabase/browser/tablet/scanner execution | Not verified; staging configuration requested, not supplied at this checkpoint |

Reproduce with `npm run test:data`, `npm run test:security`, `node --import tsx scripts/phase2/client-integrity.test.ts`, `npm run lint`, `npx tsc --noEmit -p patient/tsconfig.json`, and `npm run build:all`. Windows PowerShell may require `.cmd` shims. Retained local clusters and their migration/schema logs are under ignored `.data/phase2/`; no credentials are printed. The final completed database run was `postgres-Mae6Uj`: 46 migrations, 32 retained transaction checks, 22 Phase 3 checks and two restart checks passed. The availability view was exercised under the authenticated role.

The final inventory form removes example quantities, manufacturer, expiry, location, unit, barcode and batch defaults. Category and dispensing unit require explicit input. Zero opening quantity/prices are defaults, not a claim of received stock or a supplier charge.

## Failures and warnings retained

1. An initial shell search used brace expansion unsupported by PowerShell and did not execute. The corrected explicit-file search succeeded.
2. Git branch creation was denied access to its lock in the sandbox; an approved rerun created the dedicated development branch.
3. The first lot fixture reused a parameter as UUID and text. PostgreSQL rejected it; explicit casts fixed the fixture without weakening assertions (`postgres-9fs2eW`).
4. The first new batch-identity test failed because an unqualified column resolved to a PL/pgSQL variable. Column qualification fixed the guard; returned IDs were also qualified and tested (`postgres-qTMKMA`).
5. The known Windows sandbox `tsx`/esbuild limitations require approved execution outside the restricted process environment. These environment failures are retained in the Phase 2 report.
6. Builds retain the oversized PMS chunk and mixed static/dynamic-import warnings. No warning thresholds were raised to hide them.
7. Phase 2's five dependency audit findings remain unresolved. Its pre-existing migration 041 whitespace failures were not altered to manufacture a clean global diff check.

## Scope and release gates

- **Runtime verification required:** exercise real Supabase token/refresh/RLS/PostgREST relationship discovery, account switching, offline/unknown-result retry, double submissions, scanner Enter behavior, tablet forms and concurrent operators. SQL tests do not certify these browser/provider integrations.
- **Reviewed migration required:** existing aggregate stock and legacy module data are not auto-linked by medicine names, phone numbers or invented batches. Reconcile counted lots, manufacturer identity, supplier, restrictions/recalls and locations before opening sales. Legacy multi-batch adoption is supported by the command but needs an itemized reviewed payload; the screen offers only single-batch adoption.
- **Operational boundary:** transfers are confirmed moves between recorded locations within one tenant. They do not certify courier dispatch, inter-tenant ownership transfer, or an in-transit shipment/receipt lifecycle. Those require a separate reviewed workflow before use.
- **Retired integration boundary:** supplier payment/settlement, recall outreach, witnessed disposal and vendor-return processing are not simulated as completed. Terminal/disposition workflows remain outside the delivered stock commands. Supplier drafts are not claims of transmission or approval by the supplier.
- **Remaining application audit:** historical analytics, controlled-substance, return, patient catalogue/reservation and other parallel services identified in Phase 2 still need migration/integration review. Their tables are preserved, not declared automatically synchronized with the new lot ledger. Do not represent repository-wide inventory acceptance as fully verified until these consumers and staging workflows pass.

Stop at Phase 3; no unrelated features, production deployment or Phase 4 work is authorized by this checkpoint.
