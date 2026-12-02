# Delegated Collaborator Phase E — Activation Reconciliation

Date: 1 December 2026

## Outcome

Phase E closes the recoverable portion of the distributed activation gap between Supabase Auth metadata and the collaborator database. Activation now records the intended user before applying the provider grant. If provider authority succeeds but final database persistence is interrupted, an authorized operator can verify and finalize only an exact grant match.

## Safety properties

- Reconciliation works only for an `ACCEPTING` invitation with a recorded identity.
- The operator must already be authorized to manage that invitation's role and tenant or platform scope.
- The server reloads the identity from the trusted provider.
- Verified email, role, rank, tenant, domain, permission set, active state, and access expiry must match.
- The endpoint never writes, repairs, expands, or substitutes identity-provider authority.
- Mismatches remain in review and create a security failure event.
- Revision checking prevents concurrent reconciliation from finalizing twice.
- Activation timestamps and error categories persist for operational review.

## User-interface changes

The authority matrix now displays `ACTIVATION REVIEW` for interrupted records and offers a scoped **Reconcile** action. Legacy “Awaiting Password Setup” wording was replaced with “Awaiting verified acceptance.” The client-generated `mailto:` action was removed because it embedded the raw invitation token in a browser-generated mail URL and bypassed authoritative delivery recording.

## Validation

| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm run test:security` | Passed, including exact-match reconciliation and mismatched-grant denial |
| `npm run test:data` | Passed migration replay 001–053, collaborator database checks, all transactional suites, and restart persistence checks |

## Remaining deployment blockers

- Migration 053 still requires remote Supabase staging application and PostgREST verification.
- SMTP authentication still requires repair and real mailbox evidence.
- Legacy invitation reconciliation requires a reviewed operator procedure and target-environment backup.
- A fully automated outbox worker is not included. Recovery is deliberately operator initiated because IAM mismatches must not be resolved autonomously.
- Production deployment remains unauthorized and was not attempted.
