# ZenithRx Patient Platform - Checkpoint 3 validation

Date: 30 November 2026  
Status: complete; awaiting approval before Checkpoint 4  
Scope: medicine discovery, verified medicine details, and pickup-list workflow

## Outcome

Checkpoint 3 replaces the basic medicine form/cards and pickup form with responsive patient experiences backed by the existing authoritative catalogue and atomic patient-order command. It does not reuse the repository's older disconnected medicine-detail or cart pages because those components contain hardcoded pharmacy branches, prices, clinical directions, promotions, delivery promises, and mock payment behavior.

No backend route, SQL function, authorization rule, payment workflow, clinical rule, or database migration changed in this checkpoint.

## Medicine discovery

`src/components/patient/PatientMedicineDiscovery.tsx` provides:

- medicine or barcode search through `GET /api/medicines`;
- pharmacy filtering through the published patient-pharmacy endpoint;
- a result count and separate initial, loading, no-results, available, and unavailable states;
- responsive medicine cards showing only fields returned by `zenithrx_patient_catalog`;
- clear prescription-required indicators;
- explicit language that quantities represent eligible unexpired stock and are not reservations;
- prevention of unavailable items being added;
- one-pharmacy pickup-list enforcement with an actionable error if a patient attempts to mix pharmacies.

Catalogue results remain capped by the existing backend at 200 records. Search matching, publication status, tenant eligibility, archived-drug exclusion, billing status, stock-lot state, expiry, and active stock location remain server-controlled.

## Verified medicine details

The detail experience displays only:

- brand and generic names;
- dispensing unit;
- current listed price;
- eligible quantity;
- prescription requirement;
- supplying pharmacy and configured service/contact information.

It explicitly states that the page does not provide dosage, diagnosis, suitability, or permission to use a medicine. No hardcoded dosing, medical interaction, manufacturer, registration, delivery, stock-location, or alternative-medicine claim is shown.

## Pickup-list workflow

`src/components/patient/PatientPickupList.tsx` provides:

- quantity controls bounded by the catalogue's current eligible quantity;
- item removal and a current estimated total;
- a visible single-pharmacy request summary;
- cash-at-pharmacy wording matching the only backend-supported payment method;
- selection of a reviewed prescription belonging to the same pharmacy when any item requires one;
- a blocked submit action when identity, quantity, or prescription requirements are incomplete;
- sign-in guidance for signed-out patients;
- a direct route to prescription upload/history when no reviewed prescription is available;
- explicit confirmation boundaries: submission does not reserve stock, collect payment, confirm dispensing, or authorize a prescription.

`src/components/patient/PatientWorkspace.tsx` continues to submit through `patientCommand`. The command retains a stable operation UUID in session storage for an uncertain retry. The list is cleared only after a response with `committed: true`, then the patient is sent to Orders with language stating that pharmacy confirmation is pending.

## Security and integrity properties

- The browser never chooses the patient identity sent to the database; the server derives it from verified session claims and subject binding.
- The browser never authorizes prescription use; the atomic SQL command verifies ownership, tenant, pharmacy, and `reviewed` status.
- The browser estimate does not determine the committed price or stock eligibility.
- The backend rechecks the medicine tenant, archived state, eligible lots, expiry, location status, and quantity inside the patient command.
- Cross-pharmacy lists are blocked in the UI and rejected by tenant-bound backend lookups.
- Online payment is not offered. The request uses `CASH_ON_DELIVERY`, whose current product wording is payment at pharmacy pickup.
- A failed or unknown commit keeps the medicines and operation key intact for a safe retry.
- Synthetic browser fixtures are intercepted in Playwright and never reach Supabase.

## Automated validation

### TypeScript

Command:

```text
npm.cmd run typecheck
```

Result: passed with exit code 0 for the root and standalone patient TypeScript projects.

### Patient production build

Command:

```text
npm.cmd run build:patient
```

Result: passed with exit code 0. Vite transformed 1,692 modules and completed in 21.81 seconds.

| Asset | Raw | Gzip |
| --- | ---: | ---: |
| Patient HTML | 4.16 kB | 1.34 kB |
| Main CSS | 385.07 kB | 47.72 kB |
| React vendor | 3.90 kB | 1.52 kB |
| Icon vendor | 26.41 kB | 7.14 kB |
| Main JavaScript | 247.44 kB | 75.35 kB |

### Responsive catalogue and medicine details

Test: `scripts/phase8/patient-medicine-pickup.spec.ts`

Validated at 390 x 844 and 1440 x 1000:

- authoritative synthetic catalogue rendering;
- prescription indicators;
- detail navigation and clinical boundary wording;
- zero horizontal document overflow;
- axe WCAG 2 A/AA, WCAG 2.1 AA, and WCAG 2.2 AA scans with zero violations.

Result: 2 passed. The shared Phase 8 run required 136.007 seconds for its unrelated staff-dashboard warm-up, followed by 10.9-second mobile and 8.0-second desktop tests.

### Prescription and idempotency workflow

Command:

```text
npx.cmd playwright test scripts/phase8/patient-medicine-pickup.spec.ts --config scripts/phase8/playwright.patient.config.ts --grep "pickup request"
```

Result: passed. The synthetic test verifies:

- two items from one pharmacy;
- submit disabled before a reviewed prescription is selected;
- reviewed prescription binding;
- quantity increment;
- first request returning an unknown-commit error;
- medicines remaining available for retry;
- second request using the same operation UUID;
- `CASH_ON_DELIVERY` payment method;
- the expected prescription submission ID;
- committed success wording only after backend confirmation.

The Windows environment required approximately four minutes to cold-compile and serve the patient module graph. `scripts/phase8/playwright.patient.config.ts` provides a patient-only, isolated configuration with a measured cold-start allowance. Earlier runs also found and corrected two test-only locator problems caused by stateful button labels and non-exact text matching. A shared-config rerun timed out while warming the unrelated staff dashboard; it did not report a patient workflow defect.

## Evidence

- `patient-platform-checkpoint3/medicines-390.png`
- `patient-platform-checkpoint3/medicines-1440.png`
- `patient-platform-checkpoint3/pickup-confirmed-1440.png`

All screenshots use synthetic records. The confirmation screenshot intentionally shows the existing Orders page because successful requests route there; Orders redesign remains later scope.

## Modified and added files

- `src/components/patient/PatientMedicineDiscovery.tsx`
- `src/components/patient/PatientPickupList.tsx`
- `src/components/patient/PatientWorkspace.tsx`
- `src/components/patient/patientPlatform.css`
- `scripts/phase8/patient-medicine-pickup.spec.ts`
- `scripts/phase8/playwright.patient.config.ts`
- `docs/audit/patient-platform-checkpoint3/medicines-390.png`
- `docs/audit/patient-platform-checkpoint3/medicines-1440.png`
- `docs/audit/patient-platform-checkpoint3/pickup-confirmed-1440.png`
- `docs/audit/PATIENT_PLATFORM_CHECKPOINT_3.md`

## Remaining limitations

1. The catalogue API does not expose verified product images, pack sizes, strengths, manufacturers, NDA registration data, or patient-safe monographs. The UI correctly omits them.
2. Medicine details are an in-workspace view of the selected result. A refreshable deep link needs a backend record endpoint or a stable catalogue-record query and belongs to a later API enhancement.
3. Catalogue records can change between search and request. The backend rechecks eligibility; the UI therefore presents search quantities as current availability rather than reservation.
4. The pickup list is intentionally in-memory. No completed operation depends on it; persistence begins only with the atomic backend request. Cross-device draft baskets are not implemented.
5. Orders and prescription pages still use their earlier presentation. Their redesign is needed to complete the surrounding journey.
6. The patient CSS bundle grew by approximately 12 kB raw and 2.05 kB gzip from Checkpoint 2. Later page extraction should review shared CSS splitting without weakening the single design system.

## Approval boundary

Checkpoint 3 is complete. Checkpoint 4 should redesign prescription upload/history and patient order tracking while preserving existing ownership, file validation, pharmacist review, status, and atomic command controls. No Checkpoint 4 implementation has started.
