# Phase 6 patient integration validation

Date: 2026-11-18. Branch: `development/phase6-patient-workflows`.

Implementation and local validation only. No production deployment, production migration, account import, account replacement, or deletion was performed. Earlier Phase 0-5 working changes remain intact. Hosted integration and operator acceptance remain outstanding; this is not production certification.

## Implemented boundaries and workflows

- [Authentication routes](../../authRoutes.ts) and [patient identity store](../../patientIdentityStore.ts) use database-backed accounts, existing scrypt credentials, verified live session versions and durable revocation. Browser profile data cannot grant identity. Registration creates a new identity atomically; it never claims an existing profile by phone. Recovery requires recorded operator identity review and an expiring, single-use token. Phone/email ownership is not automatically verified.
- [Patient API](../../patientDataRoutes.ts) binds protected reads and commands to the authenticated subject. Public discovery exposes published pharmacy availability and eligible lot totals. Missing database configuration fails closed; there are no seeded availability or order fallbacks.
- [Patient workspace](../../src/components/patient/PatientWorkspace.tsx), [entry point](../../src/PatientApp.tsx), [authentication client](../../src/services/patientAuthService.ts), and [portal client](../../src/services/patientPortalService.ts) provide mobile navigation, labeled forms, search/barcodes, prices, stock warnings, server-confirmed profile updates, prescription submission, pickup requests, status tracking and durable notification read state. Health profile data stays in memory and is cleared at logout; the existing bearer session mechanism remains, so XSS prevention remains important.
- [Pharmacy queue](../../src/components/PatientOnlineOrdersQueue.tsx) loads current publication settings and accepts only backend-confirmed changes. Document review requires a current clinical credential; it does not authorize dispensing. Collection requires a matching committed Phase 5 sale and recipient attestation. Refund/void propagation updates the patient's payment status atomically.
- [Server](../../server.ts) validates upload ownership, tenant, size, MIME and file signature. Confirmed patient uploads are copied using an ETag condition to a fresh private key before activation, preventing a reusable PUT URL from replacing the confirmed document. Downloads expire within five minutes and use attachment disposition. AI requests require consent; patient history is not automatically sent or saved, and suggestions never authorize clinical action.
- [Migration 050](../../supabase/migrations/050_patient_portal_boundaries.sql), [051](../../supabase/migrations/051_patient_pharmacy_workflows.sql), and [052](../../supabase/migrations/052_patient_legacy_recovery_and_file_privacy.sql) add service-only identity, recovery, portal settings, prescription submissions, inbox and audit persistence. They restrict file metadata writes and clinical reads, preserve existing records and provide reviewed legacy imports.

## Actual flow

Patient registration/login -> verified API token -> live account/session-version lookup -> subject/profile binding -> own-record API filter -> service-only database command -> order/submission and inbox event in one transaction -> committed response -> UI refresh. Pharmacy action -> verified tenant staff -> supervisor/current clinical credential where required -> database transition -> durable patient notification. Pickup payment uses the existing POS; requesting medicine neither reserves stock nor proves payment. The final sale rechecks stock and clinical safety.

## Verification

| Command/check | Result |
| --- | --- |
| `npm install --save-dev @playwright/test --ignore-scripts` | Completed; local browser runner added, no downloaded browser required |
| `npx tsc --noEmit` | Passed |
| `npx tsc --noEmit -p patient/tsconfig.json` | Passed |
| `npm run test:security` | Passed, including 10 real-server boundary checks; fixture store injection is test-only |
| `npm run test:payments` | Passed provider, payment route and client integrity suites |
| `npx tsx scripts/phase2/patient-routes.test.ts` | Passed own-record, forged-subject, role and unavailable-catalogue checks |
| `npm run test:data` | All 52 migrations and isolated database checks passed; 16 patient checks including expired recovery and reviewed legacy import, plus 3 restart checks (112 business/restart checks overall) |
| `npx playwright test --config scripts/phase2/patient-browser.config.ts` | Two Chrome mobile-viewport tests passed using explicit synthetic API fixtures |
| `npm run build:all` | Pharmacy frontend, Node server and standalone patient builds passed |
| `npm audit --json` | Exit 1: 8 vulnerabilities (1 critical, 6 high, 1 moderate); not suppressed |

Database checks exercise real PostgreSQL with a minimal Supabase role/auth shim. They cover authoritative catalogues, ineligible lots, idempotency, notifications rolling back with orders, cross-patient access, browser credential-table denial, clinical file restrictions, reviewed documents, POS handover/refunds, recovery, logout and persistence after database restart. They do not substitute for hosted PostgREST/RLS configuration verification.

Browser checks use mocked external boundaries and synthetic identities: registration, recoverable checkout with the same operation UUID, pending payment, notification read, prescription upload, AI consent, clearing private state, mobile overflow and unavailable discovery. They do not verify real R2, AI or hosted identity services.

## Failures retained

- Earlier database run rejected a legacy online-payment fixture. The fixture now requests supported cash pickup; a separate assertion verifies online payment rejection.
- A SQL result-variable qualification failed with SQLSTATE 42P01; corrected and migrations rerun.
- An unreachable TypeScript role comparison failed TS2367; corrected and both project checks rerun.
- Restart validation detected logout still using local revocation. Fixed to increment the durable session version and added an assertion before restart.
- The standalone preview logged ECONNREFUSED for unmocked API calls because no real backend was attached. It was stopped after browser validation; intercepted browser fixtures do not establish live integration success.
- Integrated browser opening failed. Local Chrome/Playwright was used instead.
- Initial browser test timed out because its exact password label omitted helper text included in the accessible name. Locator corrected; both tests passed.
- A later browser run found an ambiguous status locator matching loading and confirmed-order messages. The assertion now selects the specific confirmed order; rerun result is reported above.
- Restricted npm audit could not reach the advisory endpoint. The approved retry completed and returned the vulnerabilities above.
- `git diff --check` still reports two pre-existing trailing-whitespace lines in migration 041 and line-ending warnings. These were not hidden or mixed into Phase 6 changes.
- Builds still warn about a large pharmacy chunk and a service imported both statically and dynamically. These warnings were not disabled.

## Release blockers and limits

1. **Confirmed dependency advisories:** critical `proxy-addr`; high `body-parser`, `picomatch`, `fdir`, `source-map-js`, `tinyglobby`, `vite`; moderate `qs`. Audit package severity is confirmed; exploitability in each deployed configuration has not been established. Resolve and rerun all regression/build checks before deployment; no forced dependency upgrades were applied during this phase.
2. **Runtime verification required:** hosted Supabase grants/schema cache, production-equivalent R2 private bucket/CORS/conditional-copy behavior, expired download links, object replacement attempts and device upload failures. Header/signature validation is not malware scanning; establish an approved scanning/handling policy before accepting untrusted clinical documents at scale.
3. **Operational acceptance required:** licensed pharmacist review of uploaded documents, existing Phase 4 clinical workflow, actual pickup/recipient verification, matching POS sale and refund. Self-reported patient health information is not silently merged into verified clinical records. Name matching plus staff attestation is not a government identity check.
4. **Recovery is manual:** no automatic email/SMS delivery or implied verified phone ownership. An authorized operator must prove identity and deliver the one-use token privately. Publish a real support/recovery contact before launch.
5. **Supported fulfillment is pickup/pay at pharmacy:** online patient charging, courier booking and teleconsult booking are unavailable. The UI makes no simulated success claims. Existing inactive legacy/demo modules remain in the tree and must not be re-enabled without separate validation.
6. **Notifications are durable in-app records**, refreshed every 30 seconds while signed in; no SMS/push delivery guarantee. Recent submissions/inbox are capped at 200, and other queries are subject to server limits; older records require support. No full-history export or pagination is claimed.
7. **AI provider gate:** verify provider privacy/retention configuration and consent wording before enabling. The app labels responses as AI suggestions requiring professional review; no clinical completeness claim is made.
8. Rate limits remain process-local; distributed throttling and abuse monitoring require deployment configuration. Failed storage calls cannot establish a new identity or claim a committed operation.

See the [migration and operations runbook](PHASE6_PATIENT_RUNBOOK.md). Stop at Phase 6; no Phase 7 work or UI/database redesign is authorized by this report.
