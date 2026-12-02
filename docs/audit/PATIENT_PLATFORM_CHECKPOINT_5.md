# Patient platform redesign — Checkpoint 5

Date: 30 November 2026  
Scope: private patient health profile and durable pharmacy notifications.

## Result

Checkpoint 5 is complete. The patient portal now presents a coherent health-profile workspace and notification center using only server-backed patient identity, reported health fields, and durable inbox records.

## Implemented

- Added a responsive private health profile matching the shared patient design system.
- Added editable server-backed full name, district, address, reported allergies, and reported medical conditions.
- Kept phone and email ownership read-only and directed changes through verified account recovery.
- Clearly labelled allergies and medical conditions as patient-reported.
- Added an explicit clinical boundary: the profile is not a diagnosis, verified medication history, or authorization to dispense.
- Added notification all/unread filtering, durable read-state commands, refresh, counts, timestamps, empty states, and safety wording.
- Preserved the existing verified session and patient ownership boundaries.
- Did not add unsupported sharing consent, two-factor, active-session, or medication-history controls.

## Files

- `../../src/components/patient/PatientHealthProfile.tsx`
- `../../src/components/patient/PatientNotifications.tsx`
- `../../src/components/patient/PatientWorkspace.tsx`
- `../../src/components/patient/patientPlatform.css`
- `../../scripts/phase8/patient-profile-notifications.spec.ts`
- `patient-platform-checkpoint5/`

## Validation

### TypeScript

```text
npm.cmd run typecheck
```

Result: passed after removing two stale profile-state references found by the first compiler run. That first run failed with two `TS2304` errors; they were corrected and not bypassed.

### Focused browser tests

```text
npx.cmd playwright test scripts/phase8/patient-profile-notifications.spec.ts --config=scripts/phase8/playwright.patient.config.ts
```

Final result: **4 passed in 3.1 minutes**.

Coverage:

- Profile at 390 × 844 and 1440 × 1000.
- Mobile horizontal-overflow check.
- Profile update sends only editable server-backed fields; phone and email are absent from the mutation.
- Allergy list replacement is confirmed by the returned profile.
- Notification unread filtering.
- Notification read uses the existing patient command and waits for confirmed persistence.
- Axe scans with WCAG 2 A/AA, WCAG 2.1 AA, and WCAG 2.2 AA tags; zero violations in the scanned profile and notification states.

The first browser run produced three passes and one failed notification assertion. The locator matched both the page heading and the temporary protected-state heading while session restoration was in progress. The test was changed to require the exact page heading and the durable inbox record. The complete suite was rerun and all four tests passed.

### Patient production build

```text
npm.cmd run build:patient
```

Result: passed in 30.09 seconds; 1,696 modules transformed.

| Output | Raw | Gzip |
|---|---:|---:|
| Patient HTML | 4.16 kB | 1.35 kB |
| Main CSS | 397.63 kB | 49.60 kB |
| React vendor | 3.90 kB | 1.52 kB |
| Icon vendor | 29.83 kB | 7.81 kB |
| Main JavaScript | 261.95 kB | 78.25 kB |

### Visual evidence reviewed

- `patient-platform-checkpoint5/profile-390.png`
- `patient-platform-checkpoint5/profile-1440.png`
- `patient-platform-checkpoint5/notifications-read-1440.png`

## Data and privacy boundaries

- Patient profile reads and writes still require a verified patient session.
- Identity ownership fields cannot be changed through the normal profile command.
- Notification records are loaded only through the patient-subject binding.
- Read-state changes use a stable operation identifier and require `committed: true` before the interface reloads the record.
- The interface does not claim that missing patient-reported data proves the absence of an allergy or condition.

## Remaining limitations

- The profile schema does not contain a backend-verified medication history or clinical verification provenance for each reported item.
- Patient-managed consent directives, active-session management, and two-factor controls do not yet have patient APIs and were therefore omitted.
- The notification inbox supports read state but not deletion, archive, channel preferences, or paging beyond the existing 200-record API limit.
- Browser tests use synthetic API records. Staging validation with real authentication, RLS, email, storage, and database records remains required.
- The standalone patient CSS and JavaScript bundles grew with these screens and should be code-split in a later performance pass.
- Health Companion remains the next patient-platform checkpoint.
