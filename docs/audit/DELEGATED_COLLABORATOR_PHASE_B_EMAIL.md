# Delegated Collaborator Management — Phase B Email Infrastructure

**Completed:** 1 December 2026  
**Phase boundary:** Centralized email configuration, delivery implementation, diagnostics, tracking, templates, UI feedback, and validation. Database restructuring and the complete activation state machine remain deferred to Phases C and D.

## Outcome

The application now has a centralized server-only SMTP service, normalized diagnostics, connection verification, timeouts, controlled transient retry, in-process duplicate-send prevention, responsive HTML/plain-text invitation templates, and explicit provider-acceptance terminology.

The current configured provider is **not operational**. A connection-only verification reaches the provider but receives SMTP `535` authentication rejection (`EAUTH`). No live test or invitation email can be accepted until the external provider credential is corrected. The application now reports this as an authentication failure rather than incorrectly claiming that SMTP is not configured.

## Root causes addressed

1. SMTP code was embedded directly in the collaborator route and recreated without centralized validation.
2. The UI treated every absent delivery status as missing SMTP configuration.
3. Delivery results were discarded and invitation creation always claimed dispatch success.
4. Provider acceptance was incorrectly called inbox delivery.
5. Delivery attempts, timestamps, categories, and message identifiers were absent from the local invitation record.
6. Missing timestamps were passed to `Date`, producing `Invalid Date`.
7. `SMTP_FROM` existed but the route always used `SMTP_USER` as the sender.
8. Errors were reduced to a generic “email was not sent” response.

## Implementation

### Central email service

`emailService.ts` now provides:

- Server-only environment parsing with no browser exports.
- Compatibility with `APP_URL`/`SMTP_FROM` and preferred `APP_PUBLIC_URL`/`EMAIL_FROM_ADDRESS` names.
- Validated host, port, TLS mode, credentials, sender, reply-to, and public URL.
- SMTP connection/authentication verification.
- Ten-second connection and greeting timeouts and a twenty-second socket timeout.
- A maximum of one retry for transient connection/socket/timeout failures.
- No retry for authentication or permanent provider rejection.
- Safe normalized statuses: not configured, incomplete, operational, authentication failed, connection failed, and provider unavailable.
- In-process idempotency protection for a successfully accepted invitation/token pair.
- Branded responsive HTML and plain-text invitation messages.
- HTML escaping of administrator-supplied and invitee-supplied content.
- No password or SMTP credential in email content.

### Invitation delivery route

`collaboratorRoutes.ts` now:

- Uses the centralized service.
- Records creation, delivery attempt, provider acceptance, acceptance, and revocation timestamps in the current persistence layer.
- Records attempt count, normalized error category, delivery state, and provider message ID.
- Returns actionable delivery results to the client.
- Uses `PROVIDER_ACCEPTED` rather than claiming inbox delivery.
- Exposes connection diagnostics only to a verified Super Admin.
- Emits separate audit events for provider acceptance and delivery failure.
- Resets delivery metadata when a token is rotated.

### Administrative interface

The collaborator workspace now:

- Displays an actionable email-health banner.
- Can rerun restricted diagnostics.
- Distinguishes not sent, delivery failed, and provider accepted.
- States that provider acceptance does not prove inbox delivery.
- Reports invitation creation separately from email sending.
- Displays `Not recorded` instead of `Invalid Date` for legacy records.
- Uses the recorded creation date when no provider-acceptance timestamp exists.

### Environment contract

`.env.example` documents placeholders for:

```text
EMAIL_PROVIDER=smtp
APP_PUBLIC_URL=https://staging.example.invalid
SMTP_HOST=smtp.example.invalid
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
EMAIL_FROM_NAME=ZenithRx
EMAIL_FROM_ADDRESS=no-reply@example.invalid
EMAIL_REPLY_TO=support@example.invalid
```

Real values remain outside source control.

## Files modified

- `.env.example`
- `emailService.ts` (new)
- `collaboratorRoutes.ts`
- `src/services/adminControlPlaneService.ts`
- `src/components/AdminControlPlane.tsx`
- `src/components/admin/InviteCollaboratorPage.tsx`
- `scripts/phase10/email-service.test.ts` (new)
- `package.json`

## Tests and actual results

| Command/check | Result |
|---|---|
| `npm run test:email` | Passed outside the Windows sandbox. Missing/incomplete configuration, secure port parsing, normalized auth/timeout/provider errors, HTML escaping, and template safety passed. |
| `npm run typecheck` | Passed. |
| `npm run test:security` | Passed. All invitation authorization, role escalation, token replay, tenant isolation, session, OTP, and legacy credential checks passed. |
| `npm run build` | Passed. Existing 2.466 MB main chunk warning remains. |
| SMTP connection-only verification | Failed with `EAUTH`, response `535`. No message sent. |
| Local server route smoke | `GET /adminDelegated` returned HTTP 200. |
| Browser screenshot validation | Not completed: the integrated browser remained in a loading state after the server restart even though HTTP smoke succeeded. |

The first sandboxed `tsx` email-test attempt failed with the known Windows `uv_os_get_passwd ENOMEM` sandbox error. The same test was rerun outside that sandbox and passed. This failure was not hidden or counted as an application failure.

## Manual provider configuration required

The configured SMTP account must be repaired before live email validation:

1. Confirm that `SMTP_USER` identifies the mailbox that owns the SMTP credential.
2. If using Gmail or Google Workspace, enable two-step verification and create a dedicated app password. An ordinary mailbox password is generally rejected.
3. Replace `SMTP_PASS` in the local/deployment secret store. Do not paste it into source files, issues, chat screenshots, or documentation.
4. Confirm the provider permits the configured sender address. Keep `EMAIL_FROM_ADDRESS` equal to an authorized sender or alias.
5. Restart the backend after changing secrets.
6. Open the delegated collaborator workspace and run diagnostics.
7. Send a synthetic invitation to a controlled test mailbox.
8. Record provider acceptance separately from observed inbox receipt.

Because this audit observed an existing SMTP credential but cannot establish its handling history, rotation is recommended rather than attempting to reuse it.

## Acceptance status

| Phase B criterion | Status |
|---|---|
| Central configuration and validation | Passed |
| Secrets remain server-side | Passed |
| Restricted diagnostics | Passed in code and authorization tests; browser rendering awaits recheck |
| Actionable error categories | Passed |
| Branded HTML/plain-text template | Passed |
| Timeouts and controlled retry | Passed by implementation/unit checks |
| Duplicate-send prevention | Implemented in process; durable cross-instance idempotency remains Phase D |
| Delivery attempts recorded | Implemented in current local persistence; durable database history remains Phase D |
| Live provider connection | **Failed — SMTP authentication rejected** |
| Live test email | **Blocked by provider authentication** |

Phase B is implemented, but live email delivery remains externally blocked. It must not be described as operational until the SMTP credential is corrected and a synthetic message test succeeds.

## Remaining risks and next phase

- Current delivery records still use the local invitation JSON store and are unsuitable for multi-instance production deployment.
- In-process idempotency does not protect multiple replicas or restarts.
- Bounce/delivery webhooks are unavailable with basic SMTP unless the provider exposes a separate event API.
- The full invitation/account lifecycle, legacy acceptance copy, credential setup experience, and token transition rules belong to Phase C.
- Durable database state, unique constraints, tenant sets, RLS alignment, and transactionally linked audit records belong to Phase D.

No production deployment or destructive migration was performed.
