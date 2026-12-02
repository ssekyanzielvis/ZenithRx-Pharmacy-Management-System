# Phase 2 validation checkpoint

Status: **in progress; not approved for production deployment**. Work is on `development/phase2-data-integrity`. Production branches and infrastructure have not been modified. Existing Phase 0/1 and user edits were retained. No production migration, data deletion, account replacement, commit, or push was performed.

## Implemented transaction boundary

[Migration 043](../../supabase/migrations/043_atomic_pharmacy_operations.sql) adds an authenticated, tenant-scoped command boundary for cash sales, stock adjustments, prescription creation/verification/amendment/cancellation/dispensing, full sale reversal, purchase-order drafts, and patient customer profiles. It locks stock rows in ascending order, checks current prices and quantities, records movements with batch provenance, and commits results and idempotency records in the same transaction. Retrying a committed request returns its original result. Reusing its key with changed input is rejected. Clinical edits use revision checks. Direct browser writes to the affected tables are revoked.

Historical sales receive `legacy_unverified`, not a blanket assertion that they completed. Existing rows are preserved. Six composite foreign-key/check constraints are initially `NOT VALID`: new writes are checked, while historical inconsistencies require explicit reconciliation. No automatic historical correction is performed.

[Migration 044](../../supabase/migrations/044_patient_durable_commands.sql) adds service-only patient commands. Orders and their lines commit atomically and remain unpaid/undispatched; dose logs require ownership of the schedule and reject duplicate occurrences. Legacy authentication subjects require reviewed bindings to canonical patient profiles. Browser roles cannot call this service-only function. Teleconsultation requests explicitly fail until a scheduling integration exists.

## Application changes

- [Repositories](../../src/repositories/) propagate missing-configuration and database failures instead of returning seeded success. Core multi-step writes use the transaction function.
- [Application state](../../src/App.tsx) starts empty, reloads canonical records for the verified tenant, and exposes load failures. POS completion does not insert a second sale or independently decrement stock.
- [POS](../../src/components/PointOfSale.tsx), [inventory](../../src/components/StockInventory.tsx), [prescription processing](../../src/components/PrescriptionProcessing.tsx), and [customer profiles](../../src/components/CustomerProfiles.tsx) await the relevant durable mutations before reporting success. CSV inventory import is explicitly per-row, not an all-or-nothing batch; confirmed rows remain saved and retries skip them within the import session.
- [Retry handling](../../src/services/durableOperations.ts) retains opaque request identifiers for uncertain retries. Browser state is not evidence of a commit. Stock and prescription records are never reconstructed from those identifiers.
- [Generic synchronization](../../src/lib/syncPolicy.ts) now accepts only public article content. [Server synchronization](../../syncRoutes.ts) uses a separate reference-content file and preserves the historical critical-data store for reviewed import. Blocking legacy critical synchronization is containment, not completion of every service migration.
- [Receipts](../../src/services/electronicReceiptService.ts) are projections of recorded transactions, with no generated fiscal approval, professional licence, fake batch, or browser receipt database.
- [Payment orchestration](../../src/services/paymentOrchestrationService.ts) no longer simulates capture, webhook verification, PIN-authorized reversal, or subscription settlement. External/split payments need provider reconciliation. Atomic cash checkout remains available.
- [Patient APIs](../../patientDataRoutes.ts) fail explicitly when storage is absent. [Patient checkout](../../src/components/patient/PatientCartPage.tsx) and [legacy checkout](../../src/PatientApp.tsx) no longer create fake paid orders, courier assignments, OTPs, or temperature readings. Canonical pharmacy/inventory IDs and reviewed identity bindings are required.

## Validation evidence

Latest database run: retained isolated directory `.data/phase2/postgres-HIOrwt`; all 44 migrations, 32 transaction checks, and two restart checks passed. Inventory coverage now checks every previously omitted editable field, explicit false flags, and the submitted adjustment reason. Prescription coverage rejects duplicate drug lines and missing/nonpositive quantities without retaining an operation claim. Inventory forms submit the stock snapshot from when editing began to retain concurrency protection across background refreshes.

The isolated harness uses bundled PostgreSQL 18.6, loopback networking, generated credentials, and a fresh retained data directory for each run. Credentials are not printed. Minimal Supabase auth contracts allow real PostgreSQL RLS/function execution; this is **not** a full Supabase GoTrue/PostgREST/storage deployment.

| Check | Latest completed result |
|---|---|
| Dependency installation | Completed with pinned development-only PostgreSQL/pg test dependencies; npm audit findings remain below |
| Complete migration replay | 001–044 passed in isolated PostgreSQL |
| Schema inventory | 150 public tables; 593 policies; six historical-data constraints awaiting validation; definitions in the generated inventory |
| Core database tests | Passed concurrency/oversell, duplicate request replay, changed-payload denial, tenant denial, direct-write denial, role restrictions, stale revision/stock rejection, injected storage-failure rollback, and recovery |
| Clinical tests | Passed verification prerequisite, partial dispensing with stock movement, overdispensing rollback, repeat dispense prevention, and patient-profile revision checks |
| Procurement tests | Passed atomic draft header/lines, duplicate prevention, and invalid-line rollback |
| Patient tests | Passed unpaid/unassigned order creation, concurrent duplicate order replay, foreign inventory rejection, injected order-line rollback, binding requirement, service-only RPC restriction, and cross-patient/duplicate dose denial |
| Restart | Stock and original operation result survived PostgreSQL restart; retry after restart did not deduct again |
| Security suite | Passed retained identity/security checks plus critical-mirror rejection checks; 12 real Express server checks passed, including four storage-unavailable failures |
| Receipt/payment regression | Passed: no invented fiscal/identity data, no local receipt persistence requirement, and simulated capture/refund/subscription settlement rejected |
| Root/patient TypeScript | Passed, including the final stock-snapshot callback changes |
| PMS/server/patient builds | Passed after patient and inventory field/reason changes; oversized PMS chunk and mixed static/dynamic import warnings remain |
| Full Supabase/browser workflows | Not verified; isolated database tests do not establish provider-token, PostgREST, or browser integration compatibility |

Reproduce with `npm run test:data`, `npm run test:security`, `node --import tsx scripts/phase2/client-integrity.test.ts`, `npm run lint`, `npx tsc --noEmit -p patient/tsconfig.json`, and `npm run build:all`. On this Windows shell use `npm.cmd`/`npx.cmd` if PowerShell blocks script shims. Successful local runs required normal approved process access outside the restricted sandbox.

## Failures retained, not hidden

1. Docker, psql, pg_ctl, and initdb were initially absent. A pinned development-only embedded PostgreSQL installation supplied isolated validation.
2. The initially requested stable embedded-postgres version did not exist (npm E404); the available pinned prerelease was used. This package is test infrastructure, not a production database recommendation.
3. Sandbox dependency/audit requests failed with registry access errors. Approved reruns completed.
4. `tsx` in the Windows sandbox repeatedly failed with `uv_os_get_passwd` / `ENOMEM`. Approved reruns passed; the initial failures are environmental failures, not passing tests.
5. Sandboxed builds failed with esbuild directory access/config resolution errors. Approved builds passed.
6. The first transaction fixture reused a parameter as UUID and text, causing a PostgreSQL type error. Explicit fixture casts fixed it without weakening assertions.
7. The initial command implementation referenced an invalid qualified PL/pgSQL variable. Database tests caught it; the assignment was corrected and the concurrency/rollback suite rerun.
8. The original embedded process lifecycle stalled at shutdown/restart; a separate startup attempt also failed. The harness now uses bounded pg_ctl start/fast-stop operations with retained logs and a dynamically allocated port.
9. An attempted log redirect failed because an earlier process still held the output file. That command did not run validation, despite PowerShell preserving a zero last-exit value. Later direct executions supplied the successful evidence.
10. Intermediate TypeScript checks caught async-handler placement errors in prescription processing. The component and handlers were corrected, then checked again.
11. npm audit still exits nonzero: five affected packages (one critical, three high, one moderate): proxy-addr, body-parser, source-map-js, vite, and qs. No broad automatic dependency update was applied or suppressed.
12. `git diff --check` reported existing trailing whitespace in user-edited migration 041 (lines 203 and 207). Those unrelated edits were preserved; this check is not recorded as passing.
13. The first expanded prescription regression fixture omitted required patient details and failed on `patient_phone` before reaching the intended quantity assertion. The fixture was completed without weakening assertions; the complete migration/transaction/restart rerun passed. The failed run remains in `.data/phase2/postgres-sNUKsE`.

## Remaining release blockers

Confirmed source defects and unfinished integration work are distinct from runtime-verification gaps:

| Priority | Classification | Remaining issue / evidence | Acceptance requirement |
|---|---|---|---|
| P0 | Confirmed | [Service inventory](PHASE2_SERVICE_INVENTORY.md) identifies remaining local/in-memory operational paths in clinical evaluation, batch/FEFO, stocktakes, recalls/returns, controlled substances, procurement/accounting, backup, notifications, adherence/refills, and teleconsultation | Every critical mutation awaits a durable tenant-authorized operation; no seed/local-only success path remains reachable |
| P0 | Confirmed | Parallel inventory/transaction tables created by historical migrations are not automatically synchronized with the new core ledger | Establish explicit authoritative mappings and safety interlocks; prove recalls, quarantine, reservations, and batch rules cannot be bypassed by a sale |
| P0 | Confirmed | Patient catalogue/cart sources do not universally carry canonical pharmacy inventory IDs; legacy patient subjects differ from database profile UUIDs | Reviewed identity and catalogue mappings; end-to-end order creation with existing legitimate accounts; no automatic matching by names/phone |
| P0 | Runtime verification required | Minimal auth shims do not test real Supabase issuer, grants, refresh, PostgREST RPC exposure, or relation discovery | Run with real test users in an isolated Supabase project, including revoked/expired sessions and role/tenant changes |
| P1 | Confirmed | Payment settlement, fiscal verification, courier confirmation, partial refunds, prescription returns, and structured medication substitutions are not integrated | Implement verified server/provider commands and regression tests before enabling those success flows |
| P1 | Confirmed | New core type definitions are extended, but the existing hand-maintained database types do not describe every historical module | Generate/reconcile types against the intended staging schema without unsafe casts hiding incompatibilities |
| P1 | Confirmed | Historical FK inconsistencies and incomplete sale headers have not been examined against real migrated records | Run non-destructive preflight on a sanitized staging copy; resolve and approve exceptions before validating constraints/certifying legacy sales |
| P1 | Confirmed | npm audit reports five vulnerable dependencies | Review scoped fixes, rerun security/build checks, and document residual exposure |
| P1 | Runtime verification required | UI double submission, offline recovery, two-tab sessions, account switching, CSV interruption, and refresh failure need browser execution | Automate those scenarios against isolated Supabase; preserve original operation IDs when commit status is unknown |

**Phase 2 acceptance is not yet met repository-wide.** Passing core tests must not be used to declare all pharmacy services durable or all legitimate production workflows verified. Continue only Phase 2 data work; no UI redesign or unrelated feature development is authorized here.
