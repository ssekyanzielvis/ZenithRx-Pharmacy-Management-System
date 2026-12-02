# Delegated Collaborator Phase C — Invitation and Activation Lifecycle

Date: 1 December 2026  
Branch: `development/phase9-release-readiness`

## Outcome

Phase C establishes a verified-identity invitation acceptance flow without creating or emailing passwords. Invitation links now have explicit valid, expired, accepted, revoked, and processing states. Acceptance requires the identity provider to authenticate the exact invited email address before the server activates the grant.

This phase does not claim production readiness. SMTP authentication is still rejected by the configured provider, and invitation records still use the existing local control-plane store. Durable database persistence and transactional lifecycle enforcement remain Phase D work.

## Implemented lifecycle

1. An authorized administrator creates a scoped invitation.
2. The server rejects duplicate current invitations for the normalized email address.
3. The server stores only a hash of the invitation token; the raw token is returned only at creation or rotation for delivery.
4. The public inspection endpoint reports a specific state without activating authority.
5. A new invitee registers through Supabase Auth and must complete provider email confirmation.
6. An existing invitee signs in through Supabase Auth.
7. The server validates the provider access token, verified email, invited address, token hash, expiry, revocation state, and replay state.
8. Only then does the server activate the collaborator grant.

## Changed files

- `collaboratorRoutes.ts`: lifecycle state validation, duplicate prevention, resend throttling, token rotation, revoked and expired behavior, and server-side resend delivery.
- `src/services/adminControlPlaneService.ts`: invitation inspection, verified Supabase registration/sign-in, acceptance orchestration, and removal of legacy password/master-key interface fields.
- `src/components/auth/AcceptCollaboratorInvitePage.tsx`: secure invitation review and activation interface with accurate state-specific recovery guidance.
- `scripts/security.test.ts`: regression coverage for duplicate invitations, token replay, token rotation, resend throttling, and revoked invitations.

## Confirmed security behavior

| Control | Result | Evidence |
| --- | --- | --- |
| Unauthenticated invitation creation | Denied | Security regression test passes with HTTP 401 |
| Cashier invitation creation | Denied | Security regression test passes with HTTP 403 |
| Pharmacy owner platform-admin grant | Denied | Security regression test passes with HTTP 403 |
| Cross-tenant grant | Denied | Security regression test passes with HTTP 403 |
| Plaintext credential fields | Rejected | Security regression test passes with HTTP 400 |
| Duplicate current invitation | Rejected | Security regression test passes with HTTP 409 |
| Wrong identity acceptance | Denied | Provider identity email must match the invitation |
| Invitation replay | Rejected | Second acceptance returns HTTP 409 |
| Resend token reuse | Prevented | Resend rotates the token; the replaced token returns HTTP 404 |
| Resend abuse | Throttled | Immediate repeat returns HTTP 429 |
| Revoked invitation | Blocked | Inspection returns HTTP 410 |
| Browser-stored administrator role | No authority | Existing security regression remains passing |

## User-facing states

- **Valid:** displays invitee, verified email, role, domain, access expiry, invitation expiry, and assigned permissions before authentication.
- **Expired:** blocks acceptance and instructs the invitee to request a fresh invitation.
- **Accepted:** blocks replay and directs the collaborator to sign in.
- **Revoked:** blocks acceptance and directs the invitee to the administrator.
- **Processing:** prevents concurrent activation attempts.
- **Registration pending verification:** explains that access remains inactive until the identity provider verifies the email and acceptance succeeds.

The interface no longer refers to generated master keys, fake credentials, emailed passwords, or password storage by ZenithRx.

## Validation results

| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed: application and patient TypeScript projects |
| `npm run test:security` | Passed: all in-process regression cases and 10 real-server checks |
| `npm run build` | Passed: Vite client and bundled Express server |

The production build reports two non-failing pre-existing warnings:

- `posDispensingService.ts` is both statically and dynamically imported, so the dynamic import does not create a separate chunk.
- The main client bundle is approximately 2.45 MB minified and exceeds the configured 800 kB warning threshold.

## External dependency status

SMTP delivery is not verified. Provider connection testing in Phase B returned SMTP authentication failure `535 / EAUTH`. No report contains the submitted credential. The SMTP credential must be rotated or corrected, the sender must be authorized by the provider, and a real mailbox delivery test must pass before invitations can be described as delivered.

The UI distinguishes provider acceptance from actual mailbox delivery. A provider-accepted send is not presented as proof that the recipient received the message.

## Phase D requirements

Phase D must move invitation and collaborator authority records into authoritative database tables with transactions and row-level security. It must include:

1. Tenant and platform scope constraints enforced in SQL.
2. Unique constraints preventing concurrent duplicate active invitations.
3. Transactional token rotation, acceptance, revocation, and audit event creation.
4. Durable idempotency and delivery-attempt history.
5. RLS policies for Super Admin, scoped platform administrators, pharmacy owners, and invitees.
6. Migration compatibility and rollback documentation.
7. Supabase authorization metadata updates for the `platform_admin` role.
8. Isolated staging verification of cross-tenant and cross-role denial.

## Phase C decision

Phase C code validation passes. Production invitation delivery and database durability remain blocked pending SMTP repair and Phase D. No production deployment or destructive migration was performed.
