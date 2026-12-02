# Delegated Collaborator Phase G — Local Runtime and UI Validation

Date: 2 December 2026

## Runtime result

The current application starts successfully on port 3000 and prints the pharmacy and patient URLs. HTTP probes returned 200 for `/adminDelegated` and `/api/health`.

The integrated shared browser initially returned an empty accessibility snapshot, but a direct DOM inspection subsequently confirmed that the React application rendered. The protected `/adminDelegated` route correctly stopped at administrator authentication; the matrix was not inspected by bypassing authentication. The development server remained responsive to independent HTTP probes.

The rendered login exposed a separate confirmed security defect: a simulated six-digit 2FA value was displayed in the administrator UI even though the value was not part of the verified provider flow. The simulator and its unused input state were removed, and the misleading “Admin Master Password” label was changed to “Password.”

## UI corrections completed

- Added an `ACTIVATION REVIEW` state and exact-match reconciliation action.
- Replaced password-setup language with verified-identity acceptance language.
- Replaced “Delivered via SMTP” with “Accepted by provider.”
- Replaced generic “Pending SMTP Configuration” with persisted `Not sent` or `Delivery failed` states.
- Removed collaborator `mailto:` actions that embedded invitation URLs or raw tokens in browser-generated email URLs.
- Removed copy-email actions that placed invitation tokens in untracked clipboard content.
- Retained the dedicated secure-link control for an authorized administrator to use through an approved channel when server delivery fails.
- Updated SMTP success and failure feedback so it does not claim inbox delivery or expose configuration details.
- Removed the administrator login's visible simulated OTP and unused client-side OTP field.

The remaining `mailto:` action in `AdminControlPlane.tsx` is for a customer-support ticket response and does not contain collaborator invitation credentials.

## Validation

| Check | Result |
| --- | --- |
| Development server startup | Passed on port 3000 |
| `/adminDelegated` HTTP response | 200 |
| `/api/health` HTTP response | 200 |
| Legacy collaborator security-copy search | No remaining password-setup, root-credential, token-email, or generic SMTP-configuration matches in the invitation components |
| `npm run typecheck` | Passed |
| `npm run build` | Passed |
| Protected-route browser inspection | Passed: React rendered and required administrator authentication |
| Simulated administrator OTP absent | Passed after correction |
| `npm run test:security` | Passed outside the sandbox; all focused cases and 10 real-server checks passed |
| Collaborator matrix visual inspection | Unverified: requires a synthetic verified administrator in isolated staging |

The first sandboxed security-test attempt failed before test execution with Node/tsx `uv_os_get_passwd` `ENOMEM`. The unchanged command passed when rerun outside the sandbox. Both results are retained rather than treating the infrastructure failure as a test failure or hiding it.

The final sandboxed production-build attempt also failed before compilation because Vite/esbuild was denied access while resolving `vite.config.ts`. The unchanged `npm run build` command passed outside the sandbox. The successful build retained the known mixed-import warning and approximately 2.45 MB main-bundle warning.

The build retains the known mixed import warning and approximately 2.45 MB main bundle warning.

## Required manual browser verification

With a synthetic verified administrator in isolated staging:

1. Open the delegated collaborator matrix and confirm all status badges and timestamps are readable at desktop, tablet, and mobile widths.
2. Create a synthetic invitation and verify that creation and provider delivery are reported separately.
3. Force a provider failure and confirm the UI says the invitation was created but the email was not accepted.
4. Confirm no control opens a mail client containing a token.
5. Create an `ACCEPTING` fixture with an exact grant and verify **Reconcile** activates it once.
6. Repeat with a mismatched grant and verify the UI retains review status and displays a safe error.
7. Verify keyboard focus, dialog semantics, screen-reader labels, and visible focus states.

No visual pass is claimed until these checks produce retained browser evidence.

## Local invitation persistence diagnosis — 2 December 2026

An administrator received `Could not persist invitation` while creating a collaborator. The read-only hosted-schema preflight failed with Supabase/PostgREST code `PGRST205`, confirming that the configured project did not expose `collaborator_invitations`; migration 053 had not been applied to that project. No remote migration was applied because the configured project was not proven to be isolated staging.

For local development only, `.env` was explicitly configured with `ZENITHRX_INVITATION_STORE=local`. The production environment validator rejects this value, so staging and production continue to fail closed. A synthetic local invitation was created, read back, and removed successfully. The first ad hoc validation command failed before execution because Node evaluated the snippet as CommonJS; the corrected module-mode command passed and confirmed cleanup.
