# Data integrity findings

All findings below are **confirmed source defects** unless explicitly marked suspected. Local runtime reproduction is limited to [Baseline](BASELINE.md). Priority and acceptance criteria are in [Backlog](IMPLEMENTATION_BACKLOG.md).

## D01 — Critical — Sale completion is not a durable inventory transaction

[PointOfSale.tsx](../../src/components/PointOfSale.tsx):307 invokes [posDispensingService.ts](../../src/services/posDispensingService.ts):343 synchronously, then calls the async App callback without awaiting it and clears the cart/displays a receipt. The service mutates module arrays; [App.tsx](../../src/App.tsx):389 optimistically decrements React stock and saves only sale header/items plus audit. [posRepository.ts](../../src/repositories/posRepository.ts):74 describes a DB transaction but performs separate requests. Header can remain after item failure. No durable stock decrement is invoked by this path. Missing Supabase makes insertTransaction silently return.

Consequence: a completed receipt can coexist with missing sale items, unchanged durable inventory or no sale at all. Concurrent overselling and crash/reload loss require runtime quantification, but the absent atomic boundary is confirmed. [drugRepository.ts](../../src/repositories/drugRepository.ts) calls `decrement_drug_stock`; no definition was found in any tracked SQL, and this adapter is not called during checkout.

## D02 — High — Inventory and prescription primary actions only mutate UI state

[App.tsx](../../src/App.tsx):348–365 add/update drug and add/dispense Rx handlers update arrays. [useStockInventory.ts](../../src/hooks/useStockInventory.ts) quick adjustment only invokes the supplied callback. [usePrescriptionProcessing.ts](../../src/hooks/usePrescriptionProcessing.ts):226 invokes onDispensePrescription; the App callback marks Dispensed without updating items, dispensing event, physical stock or repository. App quarantine/clearance also modifies browser state.

Separate lifecycle/batch/reconciliation services do not make these callbacks durable. Inventory and prescription repositories exist but existence is not wiring. Acceptance must test the actual visible workflow after reload and from another terminal.

## D03 — Critical — Synthetic payments and fulfillment are represented as actual completion

[PatientCartPage.tsx](../../src/components/patient/PatientCartPage.tsx):156 creates a Paid Online / Out for Delivery order with a fixed rider, vehicle and optional invented cold-chain reading before a 2.8-second confirmation timer. [PatientApp.tsx](../../src/PatientApp.tsx):579–628 contains another paid-order/localStorage path. No provider charge confirms these states. [server.ts](../../server.ts):1826 also marks patient orders Paid from client input, ignores item insert errors, and fabricates an order if DB is absent; teleconsult booking and dose logs have similar success fallbacks at 1916/1954.

[paymentOrchestrationService.ts](../../src/services/paymentOrchestrationService.ts) uses module-scoped ledger/idempotency sets. Its confirmation function accepts any signature string, changes capture status and writes “HMAC Signature verified” audit text. [PaymentOrchestratorModal.tsx](../../src/components/PaymentOrchestratorModal.tsx):172 calls it from a timer. These are confirmed simulations, separate from the real Flutterwave subscription API.

## D04 — High — POS batches, refunds and tenant accounting can diverge

[posDispensingService.ts](../../src/services/posDispensingService.ts):315 invents a 100-unit batch for unknown drugs. getAllPOSTransactions accepts tenantId but ignores it. Checkout defaults tenant to client-001, clips negative stock to zero instead of rejecting insufficient inventory, and does not durably store batches.

At :454 supervisorCode is recorded rather than validated; at :493 a partial refund restores **every item quantity**, and repeated refunds have no cumulative quantity/amount ceiling. The UI supplies no durable inventory-restore callback. [paymentOrchestrationService.ts](../../src/services/paymentOrchestrationService.ts) separately authorizes refunds with static PINs and marks all splits refunded without contacting a provider. Arithmetic and VAT rules are duplicated in usePOS, PointOfSale, PosBillingService and accounting services; tax-policy correctness needs business review rather than assuming one implementation is authoritative.

## D05 — High — Local and sync storage does not provide transactional durability

[syncRoutes.ts](../../syncRoutes.ts):131–145 schedules a full JSON rewrite 500ms after accepting writes and logs disk failures without notifying callers. Map mutation, broadcast and HTTP success occur first. No atomic rename, write-ahead journal, replication or cross-process lock exists. Merge unions record arrays with client wins for the same ID, so deletions can reappear and stale state transitions overwrite newer business decisions. A sufficiently new baseVersion bypasses merge; it is not an optimistic-lock precondition.

[authRoutes.ts](../../authRoutes.ts):202 catches patient save failures yet registration/profile APIs return success. Browser localStorage can throw or be cleared; many service catches fall back to seeded data. The sync bridge mirrors only eligible keys, not React state or arbitrary module ledgers. Server disk persistence is real but single-host and best-effort; it is not PostgreSQL durability or a cloud backup.

## D06 — Critical — Clinical uncertainty is not faithfully represented

[clinicalEvaluationService.ts](../../src/services/clinicalEvaluationService.ts):318 seeds patient histories, supports unscoped name/phone substring lookup and writes reviews to localStorage. Safety evaluation uses selected hardcoded drug-name substring rules and defaults missing patient history to empty arrays; zero alerts yields highestSeverity=none without a distinct unknown/incomplete state. This proves incomplete coverage semantics, not a particular missed clinical interaction in production. Pharmacist-reviewed scenario validation is required.

[usePrescriptionProcessing.ts](../../src/hooks/usePrescriptionProcessing.ts):231 invents missing patient age/gender/phone, prescriber/licence/hospital, dose/frequency/duration, price and quantity. Its total calculation uses missing quantity as 1 while the item defaults it to 10. These fields can be presented as extracted clinical facts. Mandatory provenance, unresolved fields and explicit pharmacist signoff must precede dispensing; a local client decision must not be the only safety gate.

## D07 — Critical — Backup and restore evidence is manufactured

[migration 022](../../supabase/migrations/022_backup_and_disaster_recovery_engine.sql):389 inserts a completed backup with fixed sizes, constructed S3 URLs, and MD5(random/time) in checksum_sha256. Its restore RPC at :441 inserts passed_rto_compliant, fixed row/table counts, checksum_verified=true and future completion timestamps, then marks the snapshot verified. It does not create/read a backup artifact or restore a database.

[backupDisasterRecoveryService.ts](../../src/services/backupDisasterRecoveryService.ts):337 falls back to fabricated snapshots/drills when RPC/auth fails. [disasterRecoveryService.ts](../../src/services/disasterRecoveryService.ts) has another seeded backup catalog and simulated recovery implementation. No real RPO/RTO or restore capability was verified; this is not evidence that provider-managed backups do not exist outside the repository.

## D08 — High — Database contracts conflict with runtime adapters

- [migration 007](../../supabase/migrations/007_subscription_payment_accounting.sql):31 requires invoice_number, fiscal_receipt_number, tenant_id and accounting fields; [server.ts](../../server.ts):2193 inserts user_id/order_id/provider/transaction_reference/amount instead. [supabase_setup.sql](../../supabase_setup.sql):1110 defines that alternative shape. CREATE TABLE IF NOT EXISTS does not reconcile them. payment_events exists only in the root setup path. **Confirmed source contract conflict; deployed failure depends on applied schema.**
- Patient auth produces PAT-UG identifiers; [migration 008](../../supabase/migrations/008_patient_portal_and_ai_triage.sql) patient_orders/teleconsultations refer to UUID patient_profiles. mirrorPatientToSupabase upserts by phone without mapping the generated DB ID back to token sub. **Confirmed mapping omission; API insertion failure against the numbered schema is expected but not replayed.**
- Legacy POS/Rx repositories and v2 service models target different tables. Text tenant defaults and UUID tenancy are mixed. No canonical schema generation/check guards these divergent DTOs.
- RLS-enabled tables with no applicable write policy can fail direct SDK operations; more permissive tables may succeed insecurely. The frontend's fallback success/mocks can conceal both failure types.

## D09 — High — Real subscription provider workflow lacks financial invariants

[server.ts](../../server.ts):2164 accepts amount/tier/userId from request rather than authenticated account and server-priced plan. Pending payment insert ignores DB error. Webhook at :2322 checks a secret and calls Flutterwave verify, which is a real integration, but compares verified amount to **webhook amount**, not the stored order; it does not assert verified transaction status and matching tx_ref against the expected pending row. Event/settlement writes ignore errors, and acknowledgment can succeed without DB. Provider-event uniqueness/replay protection and a transaction linking accounting/subscription activation are absent from this path.

Suspected runtime risks: underpayment activation, duplicate events, lost settlement and status leakage. Prove these using sandbox payloads and failure injection, without sending live charges. Provider signature protocol/version compatibility also needs verification.

## D10 — High — Audit history and actor provenance are not authoritative

Browser logAuditEvent calls accept actor/tenant/context; other services keep editable local decision/audit arrays. Sync staff can overwrite shared audit-like records. Many v2 SQL audit tables allow broad mutation (S05). POS and stock export paths use static actor/tenant defaults, and local IDs differ from persisted generated IDs. Database audit inserts are separate from the business write, so either can succeed alone. “Tamper-proof” comments and UI labels do not establish an immutable audit trail.

## D11 — High — Read failure can silently retain demo or prior-tenant data

[App.tsx](../../src/App.tsx):266 initializes critical collections with mock fixtures. loadData uses Promise.allSettled at :298 and only processes fulfilled results; rejected queries do not reach the outer catch. A failed fetch therefore retains old arrays without an explicit error. On a tenant change the same behavior can retain previous-tenant records. **Confirmed control flow; cross-tenant screen reproduction pending.** Other Supabase-facing services treat empty results/errors as reasons to display seeded records, including security and backup services.

## D12 — Medium — File completion is not object completion

[server.ts](../../server.ts):2064 changes metadata to active without HEAD/checksum/size verification of the R2 object. Upload preregistration errors are logged but signing still succeeds. The caller can receive successful completion with an empty download URL when DB is absent. [usePrescriptionProcessing.ts](../../src/hooks/usePrescriptionProcessing.ts):126 falls back to a local preview after upload failure; this must remain explicitly unsaved and cannot be treated as a durable prescription attachment.
