# Phase 5 validation - POS, payments and finance

Date: 2026-11-17. Branch: `development/phase5-pos-finance`. **Local automated validation passed; external provider and hosted Supabase acceptance remain deployment gates.** No production infrastructure, merchant account, production branch or production data was modified. Existing uncommitted Phase 0-4 work was preserved.

## Implemented boundaries and evidence

| Requirement | Implementation / evidence | Classification |
|---|---|---|
| Atomic cash/electronic sale | [048](../../supabase/migrations/048_pos_financial_ledger.sql) wraps the existing clinical/FEFO transaction. Receipt, items, lot movements, immutable operation, cost snapshot, financial entry and payment consumption commit together. Injected finance failure rolls everything back. | Confirmed by PostgreSQL regression |
| Trusted external payment | [provider adapter](../../paymentProvider.ts), [routes](../../posPaymentRoutes.ts), [049](../../supabase/migrations/049_verified_provider_events.sql): durable claim before provider call, signature plus independent API verification, exact stored amount/currency/reference/ID, unique provider ID. | Confirmed locally with synthetic provider; real merchant payloads unverified |
| Duplicate protection | Same-key transaction replay; locked payment consumption; unique provider IDs/events; single-use initiation/refund claims. Ambiguous initiation is not resent. | Confirmed database and HTTP tests |
| Controlled returns | Supervisor-only full cash refund/void; explicit cash-return/goods attestations; electronic reversal requires confirmed disbursement. Returned lots are quarantined by default; saleable restoration rechecks eligibility; prescription counters are never reset. | Confirmed database tests for quarantine, cash void, provider refund |
| Cash and reporting | [financial service](../../src/services/financialAccountingService.ts), [console](../../src/components/FinancialAccountingConsole.tsx): real ledger, drawer opening/counting, retained variance, recorded cash movements. Synthetic P&L and browser financial persistence removed. | Confirmed local data tests; operator UI acceptance pending |
| Checkout and receipts | [POS](../../src/components/PointOfSale.tsx), [sale service](../../src/services/posDispensingService.ts), [payment panel](../../src/components/PosPaymentPanel.tsx), [payment service](../../src/services/posPaymentService.ts): verified status gate, submission guard, same-request recovery, barcode Enter, committed receipt before refresh, real transaction status/reference. | TypeScript/build and receipt tests passed; browser workflow pending |
| Reconciliation | [payment orchestration](../../src/services/paymentOrchestrationService.ts) rejects duplicate/orphan references, amount/status/channel/fee inconsistencies. Mismatches never count as reconciled. | Confirmed pure-function tests; bank statement ingestion not integrated |
| Tenant and role boundaries | Browser DML revoked on financial tables, tenant RLS, verified command authorization, service-only provider event procedure, account-owned payment routes. Existing API authentication and rate limiting retained. | Confirmed local PostgreSQL and server security tests |

Additional changed files: [server](../../server.ts), [POS repository](../../src/repositories/posRepository.ts), [durable operations](../../src/services/durableOperations.ts), [test scripts](../../scripts/phase2/), [package scripts](../../package.json). Earlier-phase files remain in the working tree; they are not all Phase 5 changes.

## Commands and outcomes

| Command | Result |
|---|---|
| `npm.cmd run test:data` | PASS: migrations 001-049; 32 Phase 2 checks, 22 stock checks, 23 clinical checks, 16 financial checks, 2 restart checks (95 total). Final retained isolated cluster: `.data/phase2/postgres-Siubdq`. Schema: 165 tables, 615 policies, 8 pre-existing NOT VALID constraints. |
| `git diff --check` | FAIL on pre-existing trailing whitespace in migration 041 lines 203/207; preserved, not bypassed. |
| `npm.cmd run test:security` | PASS, including 12 real Express server checks. |
| `npx.cmd tsx scripts/phase2/payment-provider.test.ts` | PASS: signature, exact payment evidence, refund finality, provider errors. |
| `npx.cmd tsx scripts/phase2/payment-routes.test.ts` | PASS: invalid signature, failed durable write, mismatched amount, foreign actor denial, ambiguous initiation without resend, independent API verification. Synthetic provider and repository adapter; no network charges. |
| `npx.cmd tsx scripts/phase2/client-integrity.test.ts` | PASS: recorded receipts, forbidden mock success, refund/void status, settlement discrepancies. |
| `npx.cmd tsc --noEmit` | PASS. |
| `npx.cmd tsc --noEmit -p patient/tsconfig.json` | PASS. |
| `npm.cmd run build:all` | PASS PMS, backend and patient artifacts; no deployment. Existing warnings retained: large main bundle (~2.37 MB) and static/dynamic import overlap. |

`npm.cmd run test:payments` now groups the three payment/client test scripts. Dependencies were already installed; no dependency versions were changed in Phase 5. Prior dependency-audit findings remain open; this phase does not claim a clean dependency audit.

## Failures encountered and corrected

- Initial new wrapper checked a cash drawer before clinical role authorization. The existing clinical regression received `query returned no rows`. Authorization now runs before drawer lookup, and missing drawers receive an actionable error.
- The next run correctly returned SQLSTATE `42501` with `Active clinical staff grant required`; the previous test expected a different message. The test now asserts the precise permission-denied code and message rather than weakening the authorization expectation.
- A TypeScript check rejected a React `key` prop under the repository's current type declarations. The payment panel now uses an explicit reset property and effect.
- The financial regression found SQLSTATE `42702`: provider-event deduplication variable `event_key` conflicted with the column name. Renaming the variable fixed it; the full migration and transaction suite passed afterward.
- Local process helpers required sandbox escalation for PostgreSQL/tsx/build tools. Validation used approved local commands, not production databases.

## Remaining risks and release gates

1. **External verification required:** no Flutterwave sandbox credentials/environment were supplied. Rehearse actual hosted checkout, failure, duplicate webhook, refund disbursement, lost initiation/refund responses and operator recovery against the configured merchant. The provider is off unless explicitly configured for one tenant.
2. **Hosted environment required:** local PostgreSQL uses minimal Supabase contracts. Validate deployed PostgREST/RLS, real identity claims, operator browser flows, tablet/scanner ergonomics and multi-instance rate limiting in isolated hosted staging.
3. **Known limits:** stock is not reserved during hosted payment. Paid but unfulfilled requests require reconciliation/refund. Partial refunds, split tender, insurance settlement, certified fiscal receipts, bank-feed ingestion and full general-ledger accounting are unavailable. They are not represented as successful operations.
4. **Historical records:** pre-Phase-5 sales have no new financial entry/cost snapshot. Financial reports explicitly cover new entries; historical reversals require reviewed migration. No fabricated backfill or destructive conversion was performed.
5. **Operational recovery:** a lost refund response without a saved provider refund ID needs an operator to retrieve and verify the original provider record. Automatic resend is intentionally blocked. See the recovery procedure.
6. **Accounting policy review:** quarantined/destructed returns retain cost of sales until reviewed accounting disposition; these reports are not certified tax/P&L statements. Full return-only handling must be accepted by operators.
7. Legacy subscription initiation is disabled because it trusted client amounts and lacked a durable provider claim. Existing callback verification is hardened; replacement subscription billing is outside this phase.
8. Existing NOT VALID constraints, earlier dependency advisories and build warnings remain documented rather than suppressed. Browser end-to-end acceptance has not been performed.

Read the [migration, provider, recovery and rollback runbook](PHASE5_PAYMENT_RUNBOOK.md) before any deployment. Stop at Phase 5; no Phase 6 work or production enablement is included.
