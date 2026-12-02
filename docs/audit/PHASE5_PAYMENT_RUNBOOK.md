# Phase 5 payment and financial operations runbook

Development branch: `development/phase5-pos-finance`. No production migration or provider charge was performed.

## Migration and rollout

1. Back up the target staging database and verify restoration. Confirm migrations 001-047, reviewed stock provenance, active tenant grants and pharmacist credentials. Review existing balances and unresolved sales with the operator.
2. Apply [048](../../supabase/migrations/048_pos_financial_ledger.sql), then [049](../../supabase/migrations/049_verified_provider_events.sql) in staging. Both are transactional, additive migrations; existing records are retained. They replace the public command boundary and privatize the previous implementation. Never expose the private command or provider-event RPC to browser roles.
3. Deploy the matching backend and frontend together in staging. Cashiers must open their own drawer with a counted float before cash checkout. Closing requires a count and reason; differences remain visible. Do not invent opening balances or backfill financial entries automatically from historical mock records.
4. Validate real Supabase JWT/RLS behavior, refresh/restart recovery, tablet/barcode use and the provider sandbox before any production enablement. Existing historical sales without financial ledger provenance cannot be reversed through the new command until reviewed migration is approved.
5. After approved staging acceptance, schedule a controlled rollout and operator reconciliation. No account creation, secret rotation or production rollout is automated by this change.

## Provider configuration

Server-only settings: `POS_FLUTTERWAVE_ENABLED=true`, `POS_FLUTTERWAVE_TENANT_ID` (one explicitly authorized pharmacy merchant), `POS_PAYMENT_RETURN_URL` (HTTPS), `FLUTTERWAVE_SECRET_KEY`, `FLUTTERWAVE_WEBHOOK_SECRET`. Use the deployment secret store; never put keys in Vite variables, reports or source. Disabled/missing settings fail closed. Each tenant must have an approved merchant arrangement; this implementation does not route arbitrary pharmacies through a shared account.

Configure the Flutterwave **v3** webhook at `/api/payments/webhook/flutterwave-pos`. The signature is `verif-hash`; the backend independently retrieves the transaction and compares its reference, exact UGX amount, currency, status and transaction ID against the stored quote. A webhook receives success only after durable verification. Provider verification proves payment, not fulfillment or bank settlement. Checkout stock is not reserved; inventory and clinical rules are checked again at sale commit.

Official references: [transaction verification](https://developer.flutterwave.com/docs/transaction-verification), [v3 webhooks](https://developer.flutterwave.com/docs/webhooks), [refunds](https://developer.flutterwave.com/docs/refunds), [refund lookup](https://developer.flutterwave.com/reference/get-transaction-refunds). In v3, refund status `completed` means initiated, not disbursed. Only the explicit final statuses accepted by the adapter authorize the financial reversal. Confirm the sandbox merchant's actual API payloads before enabling payments.

## Daily operation and recovery

- Open a counted cash drawer. Scan a barcode and press Enter to add its unique match; review quantities and totals before checkout. A sale receipt is issued only for the committed result. Reuse the pending operation after a connection failure. The tab stores an opaque retry key, never an authoritative sale.
- Electronic checkout creates a durable priced quote before contacting the provider. Complete hosted checkout, then check provider status and commit the sale. Recover existing requests from the payment panel; do not create a replacement charge for an uncertain request. Quotes are immutable; changed prices, stock, patient profile or prescription authorization can prevent fulfillment after payment.
- For a verified payment that cannot be fulfilled, a supervisor requests a full refund from Financial Accounting. Refund requests block future consumption of that payment. A provider refund remains pending until explicit verification of disbursement.
- For a completed electronic sale, request the full return from sales history, then send/check the existing refund in Financial Accounting. After verified disbursement, commit the specified return disposition. Do not release cash or stock based on a browser callback or provider initiation response.
- Cash refunds require a supervisor, an open drawer, a reason and explicit confirmation that cash was returned. Cash voids additionally require confirmation that goods were never handed over. Electronic voids and partial refunds are not implemented; use the full provider refund workflow. There is no supervisor PIN bypass.
- Returned goods default to quarantine. Saleable returns require an eligible original lot. Destruction records receipt and removal movements. A prescription return does not restore its authorized dispensing quantity. Quarantined/destructed returns do not reverse recorded cost of sales; accounting treatment and later stock release require reviewed policy.
- Close each drawer against its actual counted cash. The immutable ledger records sale/refund/void and cash movements. The sales register groups original sales by UTC creation date; use Financial Accounting for refund dates, cash counts and variances. Financial figures cover the new ledger only and are not certified tax statements or a bank settlement feed.

## Ambiguous provider requests

Claiming a payment/refund is durable and single-use. A timeout after sending a request may leave it `review_required`; retries never automatically send another charge/refund. Reconcile payments by reference. Refunds with a recorded provider refund ID can be checked through the UI. A refund whose response was lost before its ID was recorded requires an operator to retrieve the original provider record and bind it through the restricted provider-event procedure after matching original payment, amount and evidence. Do not reset its claim, invent an ID, or submit a second refund. Retain evidence in the provider event journal and operator incident record. This exceptional recovery procedure requires provider sandbox rehearsal before rollout.

## Rollback and precautions

Before applying migrations, rollback means aborting the transaction. After committed Phase 5 business activity, do not drop these tables or revert the command to a pre-financial implementation: that would orphan payment and stock evidence. Disable new electronic payment initiation, restrict checkout during incident handling, preserve all ledgers and resolve in-flight payments/refunds with a forward corrective migration. Restore backups only under a separately approved recovery plan that reconciles every external charge since the backup.

Legacy subscription initiation is deliberately unavailable (503): its client-authored amounts and unclaimed provider calls are unsafe. Existing subscription callbacks are verified against stored expectations. This release does not add replacement subscription billing, split tender, insurance settlement, partial refunds or fiscal certification. Coordinate these limitations with operators before rollout.

Keep provider keys server-only, rotate any historically exposed keys through the provider, update webhook secrets with a planned overlap/retry window, and revoke compromised application sessions using the existing Phase 1 procedure. Do not print secrets during validation.
