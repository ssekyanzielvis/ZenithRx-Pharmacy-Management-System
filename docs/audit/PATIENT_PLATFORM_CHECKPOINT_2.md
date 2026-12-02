# ZenithRx Patient Platform - Checkpoint 2 validation

Date: 30 November 2026  
Status: complete; awaiting approval before Checkpoint 3  
Scope: patient design-system extensions, responsive application shell, mobile navigation, and authenticated patient home dashboard

## Outcome

Checkpoint 2 establishes a shared responsive shell around the active patient workspace and adds the first authenticated patient home dashboard. The main and standalone patient entry points continue to use the same `PatientWorkspace`, so this implementation does not introduce a second patient portal or duplicate its security model.

No API contract, authorization check, database migration, clinical rule, payment flow, or inventory transaction was changed. All private dashboard content comes from the existing verified profile, patient-owned prescriptions, patient-owned pickup requests, and patient-owned notifications.

## Implemented components

### Shared application shell

`src/components/patient/PatientAppShell.tsx` adds:

- grouped desktop navigation for Overview, Pharmacy, My health, and Preferences;
- a collapsible desktop sidebar;
- a compact top bar with the current page, medicine search, pickup count, unread count, and account controls;
- mobile bottom navigation for the highest-frequency patient tasks;
- an accessible mobile navigation drawer for all supported destinations;
- the existing browser-history Back action;
- a skip link and visible keyboard focus treatment.

The shell deliberately omits a decorative Help destination because no active support workflow currently exists. It can be added when a real, configured support route is implemented.

### Authenticated patient home

`src/components/patient/PatientHomeDashboard.tsx` adds:

- a time-aware greeting based on the verified profile name;
- an authoritative medicine-search entry point;
- quick actions linked to the active Medicines, Prescriptions, Orders, and Health Companion routes;
- recent prescription and pickup-request summaries from authorized API responses;
- honest empty states when those arrays are empty;
- a health summary limited to patient-reported allergies and conditions, explicitly labeled as not clinically verified;
- an unread-notification callout based on patient-owned inbox records;
- a Health Companion invitation that does not claim a clinician is live or provide fabricated advice;
- a local CSS/vector healthcare illustration without stock imagery or invented patient facts.

### Patient visual system

`src/components/patient/patientPlatform.css` defines the patient shell and dashboard presentation using the approved ZenithRx palette:

| Purpose | Value |
| --- | --- |
| Primary | `#096b4d` |
| Primary hover/deep surface | `#07543d` |
| Text | `#18392f` |
| Supporting text | `#52665e` |
| Canvas | `#f3f7f5` |
| Surface | `#ffffff` |
| Border | `#c5d2cc` |
| Focus | `#145bc7` |
| Error | `#b42332` |

The CSS includes desktop and mobile shell layouts, responsive dashboard grids, minimum touch targets, focus-visible states, reduced-motion behavior, safe bottom spacing for mobile navigation, and status/empty-state presentation.

### Workspace integration

`src/components/patient/PatientWorkspace.tsx` now:

- keeps authenticated users on Home instead of redirecting them to Medicines;
- sends successful patient authentication to the dashboard;
- wraps active workspace pages in the shared shell;
- reuses the current medicine-discovery function for top-bar and dashboard searches;
- clears private dashboard state on sign-out;
- retains the public welcome page for signed-out Home and the focused authentication experience for signed-out Account routes.

The existing medicine, pickup, prescription, order, notification, profile, AI, and account page bodies remain functionally unchanged. Their complete redesign belongs to later checkpoints.

## Security and data-integrity review

- The synthetic dashboard fixture is installed only inside Playwright request interception. It never reaches Supabase and is not bundled as application data.
- Browser storage supplies a test token only for the fixture. The intercepted `/api/auth/me` and profile responses model the existing verified-session flow; production authorization remains server-side.
- Signed-out Home still renders the public welcome experience and does not request private records.
- Dashboard prescriptions, orders, profile details, and notifications use the arrays loaded only after `patientAuthService.refreshProfile()` succeeds.
- Search continues through the public patient medicine endpoints and does not query staff inventory routes.
- The UI does not present medicine availability as a reservation, prescription submission as approval, pickup submission as payment, or patient-reported health information as clinically verified.

## Automated validation

### TypeScript

Command:

```text
npm.cmd run typecheck
```

Result: passed with exit code 0. Both the root and standalone patient TypeScript projects completed without diagnostics.

### Patient production build

Command:

```text
npm.cmd run build:patient
```

Result: passed with exit code 0 outside the restricted Windows sandbox. Vite transformed 1,690 modules and completed in 16.07 seconds.

Produced bundle measurements:

| Asset | Raw | Gzip |
| --- | ---: | ---: |
| Patient HTML | 4.16 kB | 1.35 kB |
| Main CSS | 373.11 kB | 45.67 kB |
| React vendor | 3.90 kB | 1.52 kB |
| Icon vendor | 23.24 kB | 6.69 kB |
| Main JavaScript | 238.11 kB | 73.32 kB |

The first sandboxed attempt failed before compilation because esbuild was denied access while resolving `vite.config.patient.ts`. The identical command passed when allowed to load the project configuration; this was an execution-environment restriction rather than a source or bundle failure.

### Responsive and accessibility browser test

Test: `scripts/phase8/patient-platform-shell.spec.ts`

Command:

```text
npx.cmd playwright test scripts/phase8/patient-platform-shell.spec.ts --config scripts/phase8/playwright.config.ts
```

Result: 2 passed in 2.6 minutes, including 132.678 seconds of one-time module warm-up.

Validated at 390 x 844 and 1440 x 1000:

- authenticated dashboard rendering;
- verified-profile greeting;
- patient-owned prescription and pickup summaries;
- desktop grouped navigation;
- mobile bottom navigation and open/close drawer behavior;
- absence of horizontal document overflow;
- axe scans for WCAG 2 A/AA, WCAG 2.1 AA, and WCAG 2.2 AA with zero violations;
- deterministic screenshots using synthetic, non-production data.

As with the production build, the first browser-test launch was blocked before Vite startup by the restricted Windows sandbox. The same isolated test passed outside that restriction.

## Browser evidence

- `patient-platform-checkpoint2/patient-home-390.png`
- `patient-platform-checkpoint2/patient-home-1440.png`

The screenshots show synthetic patient identity and records created by the Playwright fixture solely for visual and accessibility validation.

## Modified and added files

- `src/components/patient/PatientAppShell.tsx`
- `src/components/patient/PatientHomeDashboard.tsx`
- `src/components/patient/patientPlatform.css`
- `src/components/patient/PatientWorkspace.tsx`
- `scripts/phase8/patient-platform-shell.spec.ts`
- `docs/audit/patient-platform-checkpoint2/patient-home-390.png`
- `docs/audit/patient-platform-checkpoint2/patient-home-1440.png`
- `docs/audit/PATIENT_PLATFORM_CHECKPOINT_2.md`

## Remaining limitations

1. Medicine discovery, pickup list, prescriptions, orders, notifications, profile, Health Companion, and authenticated settings still use their earlier page bodies inside the new shell.
2. The shell and dashboard are extracted, but patient data orchestration remains inside `PatientWorkspace`. A dedicated orchestration hook should be introduced as page extraction proceeds, avoiding a high-risk all-at-once rewrite.
3. The global search and the Medicines page currently expose separate search fields. Checkpoint 3 should consolidate their interaction states while preserving deep links and catalogue errors.
4. The CSS bundle includes the wider application stylesheet and remains a future performance opportunity. This checkpoint did not remove shared styles because doing so could regress the staff application.
5. Automated axe checks do not replace manual screen-reader, zoom, switch-control, or physical-device testing.
6. The fixed mobile navigation intentionally remains visible while content scrolls. Full-page screenshots show it over one captured viewport boundary; interactive testing confirmed that bottom padding keeps the final controls reachable.

## Approval boundary

Checkpoint 2 is complete. Checkpoint 3 should address medicine discovery, medicine details, and the pickup-list workflow against the existing authoritative medicine and patient-order APIs. No Checkpoint 3 implementation has started.
