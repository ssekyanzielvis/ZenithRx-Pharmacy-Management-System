# ZenithRx Health Companion — Stage A integration repair

Date: 30 November 2026  
Scope: AI provider audit and repair only. Conversation persistence, the premium chat interface, patient-platform tools, and advanced clinical behavior belong to later approved stages.

## Root cause

The server hardcoded `gemini-2.0-flash` in prescription extraction, interaction checking, counseling, and patient-copilot handlers. The configured provider account no longer permits that retired model. A separate duplicate counseling handler hardcoded `gemini-3.6-flash`, but it was unreachable because Express matched the earlier route first.

The affected catch blocks returned provider exception messages directly as API `error` values. This allowed provider JSON, model names, and operational details to appear in patient or staff interfaces.

## Repository audit

Confirmed provider-backed features:

| Feature | Route | Previous model | Result |
| --- | --- | --- | --- |
| Prescription image/text extraction | `POST /api/ai/parse-prescription` | `gemini-2.0-flash` | Migrated to the centralized vision model |
| Drug interaction and allergy suggestion | `POST /api/ai/drug-check` | `gemini-2.0-flash` | Migrated to the centralized chat model |
| Counseling draft | `POST /api/ai/counseling` | `gemini-2.0-flash` | Migrated; duplicate route removed |
| Patient AI assistance | `POST /api/ai/patient-copilot` | `gemini-2.0-flash` | Migrated to the centralized chat model |
| Duplicate counseling handler | `POST /api/ai/counseling` | `gemini-3.6-flash` | Removed as unreachable |

`assistivePrescriptionAIService.ts` is currently a browser-side workflow service and does not call Gemini directly. `clinicalEvaluationService.ts` and `safetyInvariantService.ts` use deterministic/local logic and preserve pharmacist authorization boundaries. Existing AI conversation tables and RLS appear in migration `008_patient_portal_and_ai_triage.sql`; Stage B must validate and adapt them before enabling durable conversation history.

## Verified provider configuration

The installed package resolves to `@google/genai` 2.15.0. A live model-list request using the configured development account confirmed that `gemini-3.8-flash`, `gemini-3.5-flash-lite`, and other listed models advertise `generateContent`.

Live generation probes produced these actual results:

- `gemini-3.8-flash`: provider `503 UNAVAILABLE` because of temporary high demand.
- `gemini-2.5-flash`: provider `404 NOT_FOUND`; it is listed but is unavailable to new users. It was rejected as a fallback.
- `gemini-3.7-flash`: provider `503 UNAVAILABLE` because of temporary high demand.
- `gemini-3.5-flash-lite`: successful response in the configured development environment.

The resulting defaults are:

```text
GEMINI_CHAT_MODEL=gemini-3.8-flash
GEMINI_VISION_MODEL=gemini-3.8-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
AI_REQUEST_TIMEOUT_MS=30000
```

Provider keys remain server-side. Actual secret values were neither logged nor added to documentation.

## Implementation

`aiProvider.ts` now owns provider construction, model selection, bounded request timeouts, caller cancellation, one limited retry for transient failures, fallback selection, response validation, and safe operational events. It emits request identifiers, capability, selected model, fallback status, and normalized error codes without prompts, patient content, provider response bodies, or credentials.

Provider failures are normalized to stable application codes for configuration, authentication, missing models, rate limits, timeouts, invalid input, provider outages, and invalid responses. API responses no longer include raw provider exception text.

Clinical AI routes require an authenticated staff role. Patient assistance continues to require a verified patient session and explicit message consent. Server-side input limits reject missing or unsupported requests before provider use. Failed patient messages remain in the form so they can be retried.

The disconnected legacy client service no longer reports a fabricated successful AI response after a network failure.

## Validation evidence

| Command/check | Result |
| --- | --- |
| Provider model discovery | Passed; supported model names and actions returned |
| Minimal `gemini-3.5-flash-lite` generation | Passed |
| `npm run test:ai` | Passed; configuration and six normalized error categories verified; raw details excluded |
| `npm run typecheck` | Passed |
| Independent server bundle (`esbuild server.ts ...`) | Passed; `build/server.cjs` generated |
| `npm run build` | Failed/unverified; Vite process was terminated during `transforming...` under current machine memory pressure, without an application compiler diagnostic |
| `git diff --check` | Passed; line-ending warnings only |

An initial `tsx` test launch failed twice before assertions with Node `uv_os_get_passwd` / `ENOMEM`. The test command was changed to Node's built-in TypeScript stripping, after which the same test suite passed. This environmental failure is retained here rather than hidden.

The full production build was attempted in the sandbox and outside it. The sandbox attempt was denied access to `vite.config.ts`; unrestricted attempts then terminated during Vite transformation under the same machine memory pressure. The changed server entry point was bundled independently and passed. A clean-machine full build remains required before merge or deployment.

## Remaining risks and blockers

- The primary `gemini-3.8-flash` model was discoverable but temporarily capacity constrained during live validation. The verified lighter fallback succeeded. Provider capacity and quotas require operational monitoring.
- Model availability is account-specific and time-sensitive. Staging preflight must repeat discovery and a minimal generation probe before release.
- AI-generated clinical content remains advisory and requires licensed professional review. No claim is made that model output is a comprehensive or clinically validated decision system.
- Stage B must validate conversation ownership, persistence, RLS, consent records, retention, safety events, and context minimization before multi-turn history is enabled.
- Stage C must replace the existing form interface. The supplied visual references inform that later design stage; no chat UI was implemented during Stage A.
