# Patient platform redesign — Checkpoint 6

Date: 30 November 2026  
Scope: safety-controlled Health Companion and patient AI endpoint validation.

## Result

Checkpoint 6 is complete. The patient portal now has a responsive Health Companion that follows the supplied visual benchmark while keeping AI output visibly separate from professional healthcare decisions.

## Implemented

- Added a responsive, session-only conversation workspace with general pharmacy and health-information prompts.
- Added explicit per-session provider consent. The send action remains disabled until the patient consents.
- Confirmed that only the submitted message and `consent: true` are sent by the patient interface. The stored health profile and prior conversation are not attached.
- Added clear AI-generated labels, general-information, pharmacist-review, and urgent-care flags.
- Added persistent emergency guidance that does not depend on the AI provider responding.
- Added recoverable provider errors; the unsent question remains available for retry.
- Added current-session conversation clearing. The interface does not claim durable conversation storage.
- Restricted the server prompt from diagnosing, prescribing, authorizing treatment, confirming compatibility, or giving patient-specific dosing instructions.
- Replaced misleading absent-context text such as “none reported” with “not supplied to the AI.”
- Standardized the unconfigured-provider response as an explicit service error.
- Added strict server validation for provider JSON, triage values, response sizes, booleans, and suggested follow-ups before any response reaches the patient.

## Files

- `../../src/components/patient/PatientHealthCompanion.tsx`
- `../../src/components/patient/PatientWorkspace.tsx`
- `../../src/components/patient/patientPlatform.css`
- `../../server.ts`
- `../../aiProvider.ts`
- `../../scripts/phase8/patient-health-companion.spec.ts`
- `../../scripts/phase10/ai-provider.test.ts`
- `../../scripts/phase10/ai-live-smoke.ts`
- `patient-platform-checkpoint6/`

## Validation

### TypeScript

```text
npm.cmd run typecheck
```

Result: passed for the main and standalone patient TypeScript projects.

### AI provider validation

```text
node --import tsx scripts/phase10/ai-provider.test.ts
```

Result: passed outside the restricted sandbox.

Two sandboxed attempts failed before test execution with Node `ERR_SYSTEM_ERROR`, `uv_os_get_passwd`, and `ENOMEM`. The same exact test then passed outside the sandbox. The environment failures were not reported as passing runs.

The test now covers:

- Configured model defaults and timeout limits.
- Provider error normalization without exposing provider internals.
- Strict Health Companion response validation.
- Rejection of missing, empty, and unsupported triage responses.
- Maximum four sanitized follow-up prompts.

### Live provider smoke test

```text
node --import tsx scripts/phase10/ai-live-smoke.ts
```

The first run provided direct compatibility evidence: `gemini-3.8-flash` timed out once and was then reported unavailable by the provider's `generateContent` API; `gemini-3.5-flash-lite` succeeded as fallback. Configuration was updated so the verified model is primary. After restarting the server, the repeated smoke test passed directly on `gemini-3.5-flash-lite` with `fallback: false`. The smoke test prints the selected model and success state only; it does not print the API key or response content.

### Focused browser tests

```text
npx.cmd playwright test scripts/phase8/patient-health-companion.spec.ts --config=scripts/phase8/playwright.patient.config.ts
```

Result: **4 passed in 3.4 minutes**.

Covered:

- Consent screen at 390 × 844 and 1440 × 1000.
- Mobile horizontal-overflow check.
- Disabled send action before consent.
- Outbound payload contains only the question and consent; synthetic profile allergy data is absent.
- AI-generated and pharmacist-review labelling.
- Provider failure state, question retention, and safe retry.
- Urgent AI flag plus provider-independent emergency instructions.
- Axe scans with WCAG 2 A/AA, WCAG 2.1 AA, and WCAG 2.2 AA tags; zero violations in both scanned viewport states.

### Production builds

Patient build:

```text
npm.cmd run build:patient
```

Passed in 29.15 seconds; 1,697 modules transformed.

| Patient output | Raw | Gzip |
|---|---:|---:|
| HTML | 4.16 kB | 1.35 kB |
| Main CSS | 403.71 kB | 50.62 kB |
| React vendor | 3.90 kB | 1.52 kB |
| Icon vendor | 31.76 kB | 8.14 kB |
| Main JavaScript | 266.83 kB | 79.42 kB |

Main application and server build:

```text
npm.cmd run build
```

Passed. Vite completed in 34.69 seconds and esbuild produced the server bundle. The build reported two existing performance warnings: a POS module is both statically and dynamically imported, and the main application JavaScript chunk is 2,462.85 kB raw, exceeding the configured 800 kB warning level. These warnings remain open and were not suppressed.

### Visual evidence reviewed

- `patient-platform-checkpoint6/companion-390.png`
- `patient-platform-checkpoint6/companion-1440.png`
- `patient-platform-checkpoint6/companion-urgent-1440.png`

## Clinical and privacy boundaries

- Health Companion provides general AI-generated information only.
- It cannot diagnose, prescribe, verify a dose, confirm medicine compatibility, or authorize dispensing.
- Urgent-care instructions remain visible before and after an AI request.
- No stored patient health profile is attached to the AI request.
- Conversation state exists only in the current React session and is not represented as durable clinical history.
- A provider response must pass server validation before display.

## Remaining limitations

- The provider model still generates probabilistic text and requires continuing clinical safety evaluation by licensed professionals.
- A live `generateContent` smoke test found that this provider account accepts `gemini-3.5-flash-lite`; `gemini-3.8-flash` was unavailable on that API despite the retired-model error recommending it. The verified model is therefore the chat primary and 3.8 remains a fallback for environments where it is available.
- The shared limiter protects API requests by IP, but there is no dedicated per-patient AI quota or cost budget.
- AI conversation events are not stored in a patient-visible durable audit log. Adding storage would require explicit retention, consent, access, and deletion requirements.
- There is no connected pharmacist messaging or emergency-service integration in this interface.
- Browser tests use synthetic provider responses. A staging provider test with approved non-clinical prompts remains required.
- The patient CSS and JavaScript bundles increased; component-level code splitting remains a performance backlog item.
