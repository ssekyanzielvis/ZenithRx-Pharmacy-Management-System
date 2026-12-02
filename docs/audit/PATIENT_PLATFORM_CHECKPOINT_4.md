# Patient platform redesign — Checkpoint 4

Date: 30 November 2026  
Scope: protected prescription submission/history and durable patient pickup-request tracking.

## Result

Checkpoint 4 is complete. The patient portal now presents prescription and order records in the shared patient shell, using only status, timestamp, amount, item, and review-note values returned by protected backend APIs.

## Implemented

- Added a responsive prescription workspace with participating-pharmacy selection, JPEG/PNG/PDF validation, selected-file feedback, privacy boundaries, durable status history, and explicit pharmacist-review language.
- Added a responsive pickup-request history with stored fulfillment and payment states, itemized totals, refresh controls, and clear boundaries around pending payment and stock reservation.
- Reused the established patient navigation and visual tokens at desktop, tablet, and mobile widths.
- Kept the backend's authoritative prescription states: `submitted`, `reviewed`, and `rejected`.
- Kept the backend's authoritative fulfillment states: `Processing`, `Verified`, `Dispatched`, `Delivered`, and `Cancelled`.
- Success is displayed only after the prescription command returns `committed: true`. Existing stable operation IDs still protect a retried patient command.
- Prescription review is described as document review. It is never presented as clinical approval, permission to dispense, or a completed sale.

## Files

- `../../src/components/patient/PatientPrescriptionCenter.tsx`
- `../../src/components/patient/PatientOrdersPage.tsx`
- `../../src/components/patient/PatientWorkspace.tsx`
- `../../src/components/patient/patientPlatform.css`
- `../../scripts/phase8/patient-prescriptions-orders.spec.ts`
- `patient-platform-checkpoint4/`

## Validation evidence

### TypeScript

Command:

```text
npm.cmd run typecheck
```

Result: passed. Both the main TypeScript project and the patient TypeScript project completed with no errors.

### Focused browser tests

Command:

```text
npx.cmd playwright test scripts/phase8/patient-prescriptions-orders.spec.ts --config=scripts/phase8/playwright.patient.config.ts
```

Final result: **4 passed in 2.9 minutes**.

Covered:

- Prescription history at 390 × 844 and 1440 × 1000.
- No horizontal overflow at the mobile viewport.
- Automated axe scans using WCAG 2 A/AA, WCAG 2.1 AA, and WCAG 2.2 AA tags; zero violations in both scanned prescription views and the order view.
- Signed-in protected history.
- File selection, signed upload, upload completion, and one committed prescription command.
- Durable order state, line items, totals, pending-payment warning, and committed-sale collection language.

The initial browser run recorded two failed assertions because the word `Reviewed` correctly appeared in both a status badge and a timestamp label. The selector was narrowed to the status badge and the complete suite was rerun. The final run passed all four tests; the earlier failure was not hidden.

### Patient production build

Command:

```text
npm.cmd run build:patient
```

Result: passed in 38.39 seconds; 1,694 modules transformed.

| Output | Raw | Gzip |
|---|---:|---:|
| Patient HTML | 4.16 kB | 1.34 kB |
| Main CSS | 391.71 kB | 48.74 kB |
| React vendor | 3.90 kB | 1.52 kB |
| Icon vendor | 27.89 kB | 7.42 kB |
| Main JavaScript | 254.64 kB | 76.96 kB |

### Screenshots reviewed

- `patient-platform-checkpoint4/prescriptions-390.png`
- `patient-platform-checkpoint4/prescriptions-1440.png`
- `patient-platform-checkpoint4/orders-1440.png`

The screenshots were visually reviewed for hierarchy, spacing, responsive stacking, status differentiation, and readable safety language.

## Data and safety boundaries

- Prescription documents remain protected files and are sent only to the selected pharmacy through the existing signed-upload flow.
- A submitted prescription does not authorize dispensing.
- A reviewed prescription still requires pharmacist clinical and stock checks.
- A processing pickup request does not reserve stock.
- A pending payment is explicitly shown as unconfirmed.
- A request is described as collected only when the durable backend state is `Delivered`; the backend transition requires a matching committed sale.

## Remaining limitations

- Browser tests use synthetic API records; a staging run with real object storage, authentication, and database policies remains required before release.
- The backend provides no public pharmacy name on the patient prescription history response, so the interface does not invent one.
- The three-state prescription model does not represent clarification exchanges or prescription expiry. Adding such states would require an approved database and workflow change outside this UI checkpoint.
- The standalone patient CSS bundle remains large because it includes existing global application styles. Bundle splitting is still a performance opportunity.
- Notifications, profile, and Health Companion remain for later patient-platform checkpoints.
