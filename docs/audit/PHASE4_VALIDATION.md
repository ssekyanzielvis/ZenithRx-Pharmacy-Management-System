# Phase 4 implementation and validation

Date: 2026-11-12. Branch: `development/phase4-clinical-dispensing`. Phase 0–3 and user working-tree changes preserved. No production changes, data deletion, real account creation, commit or push. Synthetic auth rows exist only inside isolated test databases.

**Implemented; local database, type, security and build validation passed.** Actual Supabase/PostgREST/GoTrue integration and licensed pharmacist acceptance remain release gates. See [clinical migration/runbook](PHASE4_CLINICAL_RUNBOOK.md).

## Confirmed defects and changes

| Confirmed defect | Change and evidence |
|---|---|
| Browser-seeded pharmacist credentials could be marked verified with a client name | [Credential service](../../src/services/pharmacistVerificationService.ts), [admin view](../../src/components/admin/AdminPharmacistVerification.tsx), [047](../../supabase/migrations/047_clinical_authorization_and_events.sql): only reviewed server credentials, expiry/revocation and live clinical roles authorize commands. No replacement users/credentials seeded. |
| Clinical profiles/decisions used localStorage and name fallback | [Evaluation service](../../src/services/clinicalEvaluationService.ts) retires those writes/lookups; exact patient links and current canonical profile versions are required. Clinical SQL reads are restricted; direct browser decisions are revoked. |
| A local callback claimed an override without a durable decision | [Clinical workbench](../../src/components/ClinicalPrescriptionReview.tsx) records interventions and supervised, evidenced resolutions; re-review remains mandatory. Database journals capture human versus AI provenance and committed movement references. |
| Full dispense success appeared before awaiting the request | [Prescription screen](../../src/components/PrescriptionProcessing.tsx) and [hook](../../src/hooks/usePrescriptionProcessing.ts) await backend confirmation; errors remain visible. The [application](../../src/App.tsx) receives the reviewed local prescription version and refreshes authoritative records. |
| Printed slips contained fabricated pharmacist/certification and raw HTML interpolation | Printouts now use text nodes, recorded actor/status/quantities/batches, and explicitly distinguish dispensing from payment. |
| OCR/default form values invented prescribers, patient data, doses and identifiers | Pending intake removes invented identities/doses, uses UUIDs, and manual entry selects exact inventory IDs. Ambiguous/incomplete OCR medicine mappings fail for manual review. Original clinical details must be reviewed before authorization. |
| Hardcoded dose/allergy checks could report “verified safe” without coverage | [Safety service](../../src/services/safetyInvariantService.ts) returns review-required results. Legacy heuristics always carry an unvalidated warning and cannot persist decisions. |
| Patient OCR queue used a stock image and browser-only approval/submission | [OCR service](../../src/services/prescriptionOcrService.ts), [admin OCR view](../../src/components/admin/AdminPrescriptionOCRQueue.tsx), [patient app](../../src/PatientApp.tsx) retire simulated approval and explicitly reject disconnected submission. |

Additional changed files: [lifecycle service](../../src/services/prescriptionLifecycleService.ts), [prescription repository](../../src/repositories/prescriptionRepository.ts), [durable operations](../../src/services/durableOperations.ts), [POS service](../../src/services/posDispensingService.ts), [POS component](../../src/components/PointOfSale.tsx), [domain types](../../src/types.ts), [database types](../../src/lib/database.types.ts). Canonical revisions, profile links, clinical histories, actor/time and item counters override client metadata. Prescription POS sales use the same clinical boundary. Legacy substitutions require a new reviewed prescription and cannot leave a misleading local substitution record.

## Automated evidence

The [isolated validator](../../scripts/phase2/validate.ts) replays every migration and runs real PostgreSQL transactions with synthetic tenant/staff/patient fixtures, never production records. [Clinical tests](../../scripts/phase2/clinical-workflows.test.ts) cover reviewed-credential requirements, expiry/revocation, role/tenant access, private-helper denial, explicit review/version checks, AI annotation isolation, interventions/overrides, restricted/expired/inactive/unavailable stock, duplicate/concurrent/partial/excess dispensing, audit-failure rollback and recovery, profile changes, immutable history, cancellation/amendment, Rx POS sales and legacy partial-record recovery. Existing [transaction tests](../../scripts/phase2/transactions.test.ts) now supply explicit synthetic clinical credentials and returned patient revisions rather than relying on the former permissive verification command. Existing stock tests are retained.

| Command | Result |
|---|---|
| `npm.cmd run test:data` | PASS: all 47 migrations, 32 retained transaction checks, 22 stock checks, 23 clinical checks and 2 restart checks (79 checks total). Final isolated directory: `.data/phase2/postgres-SFc9o0`; 160 tables, 611 policies, 8 retained NOT VALID constraints. |
| `npx.cmd tsc --noEmit` | PASS (exit 0). |
| `npx.cmd tsc --noEmit -p patient/tsconfig.json` | PASS (exit 0). |
| `npm.cmd run test:security` | Passed, including 12 real Express/server checks. |
| `npx.cmd tsx scripts/phase2/clinical-advisory.test.ts` | PASS: no automatic clinical clearance, inferred identity or browser decision persistence. |
| `npx.cmd tsx scripts/phase2/client-integrity.test.ts` | PASS: recorded receipt provenance and rejection of simulated payment success. |
| `npm.cmd run build:all` | PASS: final PMS, server and patient builds (exit 0). Existing chunk-size and mixed-import warnings remain. |

## Failures encountered, not bypassed

- Initial sandbox test execution failed before tests with Node `uv_os_get_passwd` / `ENOMEM`; rerun used approved execution outside that sandbox. Test authorization checks were not disabled.
- First migration replay passed, but the retained Rx verification fixture assumed patient revision 1. Customer creation returns a later revision; fixture corrected to submit the actual returned version. The database check remained enforced.
- First new clinical fixture failed PostgreSQL parameter inference (`text versus uuid`); explicit UUID casts corrected the synthetic fixture.
- Initial TypeScript check caught the credential query result inferred as `never` and this repository's React `key` typing. Return typing/component props corrected; checks subsequently passed.
- A patient typecheck attempted nonexistent `tsconfig.patient.json` and failed TS5058. Correct path is `patient/tsconfig.json`; final result recorded above.
- Historical migration 041 already has trailing whitespace. No unrelated user-owned migration cleanup was performed. Targeted Phase 4 tracked-file whitespace checks pass; the overall check still fails on those pre-existing lines. LF/CRLF conversion notices also remain.

- A report-update helper initially failed Windows default text decoding; rerun used explicit UTF-8. No source or test result was altered by that failed attempt.

## Remaining risks and unverified behavior

- **Runtime verification required:** actual Supabase deployment, token exchange/schema cache/nested relationship queries, browser account switching, tablet/scanner UX, disconnect/reconnect and end-to-end licensed review have not been exercised against an identified staging project. Local real PostgreSQL tests prove database behavior, not the entire hosted stack.
- **Confirmed deployment prerequisite:** existing clinicians require independently reviewed credential records before controlled actions resume. Existing pending/partial records require exact patient linkage and re-review; browser approvals are not migrated as trusted evidence. Login accounts remain intact.
- **Confirmed integration gaps:** patient portal prescription inbox/upload is unavailable; automatic prescriber/licensing-registry verification, validated interaction knowledge source, clinical substitution, independent controlled-substance witness and electronic settlement are not delivered by this phase. UI does not claim these are completed. See the runbook for safe workflow boundaries and human review requirements.
- **Clinical review required:** dose, allergy, interaction, condition/ADR, route/unit and special-population rules are not comprehensive or clinically validated. Human attestations record an accountable decision but cannot prove its clinical correctness. No autonomous clinical authorization was introduced.
- Prior dependency vulnerabilities, retained historical schema inconsistencies/constraints and Phase 1–3 release gates remain; Phase 4 does not claim they are resolved. Secret rotation/session-revocation prerequisites remain documented in earlier reports.

Stop at Phase 4 validation. No Phase 5 development or broad database restructuring was started.
