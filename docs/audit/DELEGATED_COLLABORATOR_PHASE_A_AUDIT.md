# Delegated Collaborator Management — Phase A Technical Audit

**Audit date:** 1 December 2026  
**Scope:** `/adminDelegated`, invitation creation, delivery, acceptance, authorization, persistence, migrations, and operational configuration.  
**Phase boundary:** Audit and root-cause analysis only. Email infrastructure redesign, schema changes, and UI redesign are deferred pending approval.

## Executive conclusion

The screenshot combines two real lifecycle states with several confirmed defects. `INVITATION_PENDING` is legitimate until the addressed, verified identity accepts the invitation. The labels `Pending SMTP Config`, `Invalid Date`, and `Awaiting Password Setup` are not authoritative representations of the current backend state.

SMTP variables are present in the local server environment. A connection-only `nodemailer.verify()` check, which sent no email and printed no secret, reached the provider but failed authentication with SMTP response `535` (`EAUTH`). Automated delivery is therefore currently blocked by provider authentication. Separately, the application fails to persist delivery attempts and always maps missing delivery state to “SMTP not configured,” so the same label would remain misleading even after a successful send.

Production release of this subsystem is blocked. Invitations currently use a local JSON file rather than the available database schema; delivery and invitation timestamps are absent; platform-wide tenant scope is implicit; the application grant model is inconsistent with the database RLS grant function; and the interface can claim dispatch success after email failure.

## Architecture and actual data flow

1. The invite form constructs identity, role, domain, permissions, `assignedTenants: ['ALL']`, and access expiry in `src/components/admin/InviteCollaboratorPage.tsx` or `src/components/AdminControlPlane.tsx`.
2. `src/services/adminControlPlaneService.ts` posts the request to `POST /api/collaborators/invitations`.
3. `collaboratorRoutes.ts` authenticates the actor, validates role/scope, creates a random 32-byte token, stores only its SHA-256 hash, and writes the invitation to `.data/verified-invitations.json` by temporary-file rename.
4. The raw token and invitation URL are returned to the browser. The browser then calls `POST /api/collaborators/send-invite-email` with the invitation ID and raw token.
5. The server creates a new Nodemailer transport for that request and calls `sendMail`. It does not verify SMTP at startup, persist the attempt, retain a provider message ID, or distinguish provider acceptance from inbox delivery.
6. The frontend catches delivery failure and returns it as an `emailDelivery` object, but does not merge that result into the collaborator record. The management table later reloads a DTO that has no delivery fields.
7. The invitee link identifies the invitation by the bearer token. Acceptance additionally requires a Supabase session for the same verified email. The server revalidates the issuer, prevents token replay with an `ACCEPTING` intermediate state, writes an app-metadata grant through the identity provider, then marks the local invitation `ACTIVE`.
8. The SQL `collaborator_grants` table is not used by this flow.

## Configuration evidence

The following variables are present and non-empty in the local `.env`; values were not printed or copied into this report:

- `APP_URL`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

`server.ts` imports `dotenv/config`, so the local server loads `.env` before registering routes. The SMTP code ignores `SMTP_FROM` and uses `SMTP_USER` as the sender.

Connection-only provider verification result:

```text
smtpVerification: failed
category: EAUTH
responseCode: 535
```

This confirms that host connectivity proceeded far enough for the provider to reject authentication. Likely causes include an invalid/expired app password, an ordinary mailbox password where the provider requires an app password, a username/app-password mismatch, or provider-side SMTP restrictions. The exact provider account setting requires manual verification; no secret should be supplied through source control or screenshots.

## Findings

### DC-A-01 — SMTP authentication is rejected

- **Classification:** Confirmed configuration failure
- **Severity:** High
- **Evidence:** Connection-only Nodemailer verification returns `EAUTH`, SMTP response `535`.
- **Affected code:** `collaboratorRoutes.ts`
- **Impact:** Automated invitations cannot be sent from the current environment.
- **Remediation:** Correct the provider credential outside source control, then verify the connection and send a synthetic test email. Use an app password or provider-approved SMTP credential where required. Rotate the current SMTP credential because its handling history cannot be established by this audit.
- **Acceptance:** Restricted diagnostics report operational connection/authentication, and a synthetic message is accepted by the configured provider without exposing credentials.

### DC-A-02 — “Pending SMTP Config” is a false diagnostic

- **Classification:** Confirmed defect
- **Severity:** High
- **Evidence:** `collaboratorDto()` does not map delivery state. The backend invitation record has no delivery state. The table treats every value other than `SENT`, including `undefined`, as “Pending SMTP Config.”
- **Affected code:** `src/services/adminControlPlaneService.ts`, `src/components/AdminControlPlane.tsx`, `src/components/admin/InviteCollaboratorPage.tsx`, `collaboratorRoutes.ts`
- **Impact:** Operators cannot distinguish incomplete configuration, authentication rejection, network failure, provider rejection, or an unsent invitation.
- **Remediation:** Centralize mail configuration and diagnostics; persist delivery attempts and normalized failure categories; render explicit authoritative states.
- **Acceptance:** Each configured failure mode is displayed distinctly and is derived from a persisted backend record.

### DC-A-03 — Invitation creation reports success even when delivery fails

- **Classification:** Confirmed defect
- **Severity:** Critical
- **Evidence:** `createDelegatedCollaborator()` always returns `success: true` after invitation persistence. `handleCreateCollaborator()` displays “Official invitation dispatched” without checking `emailDelivery.delivered`.
- **Impact:** An administrator can reasonably believe an invitee received an invitation when no message left the system.
- **Remediation:** Separate “invitation created” from “email accepted by provider”; propagate delivery failure; never use “dispatched” unless the provider accepted the message.
- **Acceptance:** A forced SMTP authentication failure produces a durable failed-delivery state and no success copy claiming dispatch.

### DC-A-04 — Delivery lifecycle is not persisted

- **Classification:** Confirmed defect
- **Severity:** Critical
- **Evidence:** The local invitation model contains no queued/sending/sent/failed timestamps, attempt count, normalized error, or provider message ID. Reloading loses all delivery outcome information.
- **Impact:** No reliable resend decisions, diagnostics, audit evidence, idempotency, or operational reporting are possible.
- **Remediation:** Add authoritative invitation and delivery tables or extend a reviewed schema with state constraints and append-only attempts.
- **Acceptance:** Restarting the application preserves the invitation and every delivery attempt with timestamps and outcomes.

### DC-A-05 — “Invalid Date” is generated from absent timestamps

- **Classification:** Confirmed defect
- **Severity:** Medium
- **Evidence:** The server DTO exposes no invitation creation/sent timestamp. `collaboratorDto()` assigns `grantedAt: ''`; the table evaluates `new Date(c.grantedAt)` when `invitationSentAt` is absent.
- **Impact:** The authority matrix displays fabricated/unusable lifecycle information.
- **Remediation:** Persist separate timestamps and use a guarded formatter that displays “Not recorded” for valid legacy omissions.
- **Acceptance:** No `Invalid Date` is rendered; timestamps correspond to stored events.

### DC-A-06 — Invitation persistence is local and unsuitable for production

- **Classification:** Confirmed architectural defect
- **Severity:** Critical
- **Evidence:** Invitations are stored in `.data/verified-invitations.json`; `.data/` is ignored by Git. `vercel.json` only rewrites routes to `index.html`. The existing `collaborator_grants` SQL table is not used.
- **Impact:** Records are host-local, unavailable across replicas, vulnerable to loss on ephemeral/serverless deployments, and cannot support transactional concurrency.
- **Remediation:** Introduce a non-destructive Supabase migration for invitations, delivery attempts, and lifecycle events; move state transitions into transactional server operations.
- **Acceptance:** Two application instances observe the same records; restart persistence, unique constraints, and concurrent acceptance/resend tests pass.

### DC-A-07 — Application grants and database RLS disagree

- **Classification:** Confirmed security/integration defect
- **Severity:** Critical
- **Evidence:** Application identity code recognizes `platform_admin`; migration `042_verified_identity_boundaries.sql` accepts only `quantum_admin/Super Admin` and approved `staff` grants. `platform_admin` therefore resolves to `NULL` in `zenithrx_grant()`.
- **Impact:** A delegated administrator may authenticate to Express but be denied or inconsistently handled by Supabase RLS. Expanding RLS incorrectly could also create cross-tenant access.
- **Remediation:** Design and stage a single canonical grant schema with explicit platform permissions and tenant sets. Update RLS only after policy tests prove least privilege.
- **Acceptance:** Scoped delegates can access only their permitted administrative resources in both Express and Supabase; cross-scope and cross-tenant tests fail closed.

### DC-A-08 — Tenant scope defaults to all tenants

- **Classification:** Confirmed least-privilege defect
- **Severity:** Critical
- **Evidence:** Both invite forms submit `assignedTenants: ['ALL']`; the server DTO maps a platform invitation without `tenantId` back to `['ALL']`. No selected-tenant set is persisted or enforced.
- **Impact:** The interface communicates platform-wide scope without an authoritative authorization record or explicit high-risk approval.
- **Remediation:** Require explicit tenant scope selection. Represent platform-wide scope separately and require a reviewed elevated action. Enforce the scope in every server and RLS operation.
- **Acceptance:** Default invitations have no tenant access until selected; a delegate cannot read or mutate another tenant.

### DC-A-09 — Displayed permissions can differ from granted permissions

- **Classification:** Confirmed defect
- **Severity:** High
- **Evidence:** The server returns a permission object, but `collaboratorDto()` overwrites every permission with `false` rather than mapping the response.
- **Impact:** Administrators cannot reliably review the granted authority; UI decisions may conflict with the identity grant.
- **Remediation:** Use a typed canonical DTO and reject unknown/missing fields. Display the persisted server grant.
- **Acceptance:** Create, list, accept, and details views show the same permission set and tests compare it with identity metadata.

### DC-A-10 — Granting administrator is replaced with generic text

- **Classification:** Confirmed audit defect
- **Severity:** High
- **Evidence:** The record stores `createdBy`, but the DTO omits it; the frontend substitutes `grantedBy: 'Verified administrator'`.
- **Impact:** The matrix cannot identify the accountable actor.
- **Remediation:** Resolve the immutable actor ID to an authorized display identity while retaining the authoritative ID in the audit trail.
- **Acceptance:** Invitation creation, resend, permission changes, acceptance, and revocation identify the actual actor.

### DC-A-11 — Audit events are operational logs, not a durable collaborator audit trail

- **Classification:** Confirmed defect
- **Severity:** High
- **Evidence:** Collaborator routes call `securityAudit()`, which emits structured process output. They do not write the collaborator lifecycle into the database `audit_logs` table. The browser audit repository contains mock fallback data and is not used by these routes.
- **Impact:** Required IAM evidence can disappear with process logs and is not transactionally linked to state changes.
- **Remediation:** Write append-only server-side audit rows in the same transactional boundary as lifecycle changes, excluding tokens and credentials.
- **Acceptance:** Every lifecycle transition produces an immutable record and failure rolls back consistently.

### DC-A-12 — Resend rotates the token before proving delivery

- **Classification:** Confirmed reliability risk
- **Severity:** High
- **Evidence:** `/resend` immediately invalidates the prior token and persists the replacement; email delivery occurs in a second browser-orchestrated request.
- **Impact:** A delivery failure invalidates the known link and may leave the invitee with no usable message. Concurrent resends can create confusing outcomes.
- **Remediation:** Implement an atomic/idempotent resend command with controlled token rotation and recorded delivery attempt.
- **Acceptance:** Concurrent resend tests produce one current token, preserve a recoverable state on provider failure, and never claim duplicate delivery.

### DC-A-13 — SMTP implementation lacks production controls

- **Classification:** Confirmed incomplete integration
- **Severity:** High
- **Evidence:** SMTP transport is created inline per request; there is no startup validation, centralized configuration, explicit timeouts, controlled retry, idempotency key, test endpoint, or normalized diagnostics. `SMTP_FROM` is ignored.
- **Impact:** Failures are opaque, sends may stall, and sender identity may be inconsistent.
- **Remediation:** Phase B centralized server-only email service with validation, verification, timeouts, safe logs, templates, and restricted diagnostics.
- **Acceptance:** The Phase B test matrix covers missing config, auth, host, network, TLS, provider rejection, successful verification, and duplicate prevention.

### DC-A-14 — SMTP acceptance is incorrectly named delivery

- **Classification:** Confirmed semantic defect
- **Severity:** Medium
- **Evidence:** A successful `sendMail()` is returned as `delivered: true`; SMTP acceptance does not prove inbox delivery.
- **Impact:** Operational and user-facing claims overstate evidence.
- **Remediation:** Use `PROVIDER_ACCEPTED`/`EMAIL_SENT`; reserve `DELIVERED` and `BOUNCED` for provider delivery events when supported.
- **Acceptance:** Status terminology matches available provider evidence.

### DC-A-15 — Account activation wording conflicts with the secure identity flow

- **Classification:** Confirmed UX defect; secure backend behavior is legitimate
- **Severity:** High
- **Evidence:** The UI says “Awaiting Password Setup,” “PASSWORD CONFIGURED,” and “Level-5 Root Credentials.” Actual acceptance signs in an existing verified Supabase identity and applies the scoped grant; it does not create or email a password or root credential.
- **Impact:** Invitees and administrators receive misleading security instructions and may misunderstand the privilege level.
- **Remediation:** Describe identity verification and invitation acceptance accurately; remove legacy root/quantum credential language.
- **Acceptance:** Acceptance copy matches tested behavior and never represents a scoped delegate as root.

### DC-A-16 — Duplicate invitations are unconstrained

- **Classification:** Confirmed data-integrity defect
- **Severity:** High
- **Evidence:** The local array and SQL `collaborator_grants` schema have no unique pending-invitation constraint for normalized email, role, and scope.
- **Impact:** Repeated submissions can create competing active tokens and repeated emails.
- **Remediation:** Add normalized identity constraints and an idempotent creation rule.
- **Acceptance:** Duplicate and concurrent submissions return the existing pending invitation or a deterministic conflict.

### DC-A-17 — Existing SQL grant table cannot represent the required invitation lifecycle

- **Classification:** Confirmed schema gap
- **Severity:** High
- **Evidence:** `collaborator_grants` requires an existing `user_id` and `tenant_id`, supports only active/suspended/revoked, and has no invitation token hash, delivery state, or invitation timestamps.
- **Impact:** It cannot directly replace the JSON invitation store without a reviewed additive migration.
- **Remediation:** Add separate invitation/delivery/event tables or a carefully normalized model. Do not destructively repurpose existing data.
- **Acceptance:** Migration replay and rollback documentation pass against an isolated database.

### DC-A-18 — Deployment architecture for the Express invitation API is unverified

- **Classification:** Suspected deployment blocker requiring staging verification
- **Severity:** High
- **Evidence:** `vercel.json` rewrites all paths to the SPA entry and does not declare an Express function. The release documentation already marks staging promotion incomplete.
- **Impact:** A frontend-only Vercel deployment may not host `/api/collaborators` or persist local invitation data.
- **Verification:** Deploy to isolated staging with the documented backend topology; call health, authenticated invitation, SMTP diagnostics, and acceptance endpoints.

## Previously identified security concerns — current status

| Concern | Status | Evidence |
|---|---|---|
| Collaborator routes exempt from authentication | Resolved for management routes | Listing, creation, sending, resend, and revoke pass through verified authorization. Token lookup and acceptance are intentionally bearer-token endpoints. |
| Unauthorized synchronization | Resolved | `/api/collaborators/sync` returns `410`; client-defined synchronization is retired. |
| Hardcoded/default administrator credentials | No active acceptance found | Legacy key login is retired and security tests reject known/default keys. |
| Plaintext collaborator password storage | No active persistence found | Acceptance sends the password only to Supabase `signInWithPassword`; invitation records store no password. Legacy interfaces still contain obsolete password fields and misleading copy. |
| First supplied password activates account | Resolved in active service | Acceptance requires an existing verified Supabase session for the addressed email. |
| Client-side administrative fallback | No active authentication fallback found | Server-issued session claims remain authoritative. UI authorization alone must still not be treated as sufficient. |
| Fake authentication tokens | No active path found | Signed, expiring server tokens are validated against current identity grants. |
| Privilege escalation through collaborator records | Partly resolved, database mismatch remains | Server filters roles and permissions and rechecks issuer; RLS does not yet recognize scoped platform delegates. |

## Files inspected

- `server.ts`
- `authRoutes.ts`
- `collaboratorRoutes.ts`
- `securityIdentity.ts`
- `src/hooks/useAuth.ts`
- `src/lib/rolePermissions.ts`
- `src/services/adminControlPlaneService.ts`
- `src/services/collaboratorService.ts`
- `src/components/AdminControlPlane.tsx`
- `src/components/admin/InviteCollaboratorPage.tsx`
- `src/components/auth/AcceptCollaboratorInvitePage.tsx`
- `src/repositories/auditRepository.ts`
- `supabase/migrations/001_initial_schema.sql`
- `supabase/migrations/002_rls_policies.sql`
- `supabase/migrations/004_enterprise_schema_and_export_permissions.sql`
- `supabase/migrations/042_verified_identity_boundaries.sql`
- `.env` presence/length metadata only
- `.env.example`
- `.gitignore`
- `package.json`
- `vercel.json`
- operational release/runbook documentation

## Phase A commands and actual results

| Check | Result |
|---|---|
| Repository search for collaborator lifecycle, SMTP, dates, permissions, and migrations | Completed |
| Environment presence check without values | Six required/related variables present |
| Local persisted invitation shape check | Token hash present; invitation/sent/delivery timestamps and delivery status absent |
| SMTP connection/authentication verification | Failed: `EAUTH`, response `535`; no email sent |
| Security regression suite from the immediately preceding change | Passed, including authorized scoped invite, unauthorized creation, acceptance, and no Super Admin elevation |
| TypeScript check from the immediately preceding change | Passed |
| Production build from the immediately preceding change | Passed with existing large-bundle warning |

## Phase A modifications

No application source, database, environment, or infrastructure configuration was changed during this phase. This audit report is the only Phase A artifact.

## Proposed Phase B scope

1. Introduce a centralized server-only email configuration/service module using the existing SMTP provider and current variable convention with backward-compatible aliases.
2. Validate configuration without exposing values and provide a Super Admin-only diagnostics endpoint.
3. Normalize provider errors, add timeouts, and verify connections.
4. Create responsive HTML and plain-text invitation templates.
5. Persist delivery attempts only after an additive database design is agreed; until then, do not fabricate delivery state.
6. Correct creation feedback so invitation persistence and message acceptance are separate outcomes.
7. Add tests for missing configuration, `EAUTH`, connection/TLS failure, provider acceptance, idempotency, and safe diagnostics.

Phase B must not be reported complete until a configured synthetic recipient receives a real test invitation or the report explicitly records provider acceptance without claiming inbox delivery.
