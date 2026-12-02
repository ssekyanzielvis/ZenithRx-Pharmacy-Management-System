# Pharmacy identity activation correction

Date: 2 December 2026

## Confirmed defect

Supabase successfully verified a pharmacy owner's email, but verification did not grant pharmacy access. The existing administrator approval service changed browser storage and a tenant flag without binding the verified Supabase identity to the registered pharmacy or creating a trusted server-side grant. Password authentication therefore succeeded at the identity provider but the ZenithRx session exchange correctly rejected the account for having no approved grant.

The confirmation page also used a generic **Continue** action even though the next required step was administrator approval.

## Correction

- Pharmacy registration must commit to authoritative server storage before Supabase signup begins. The local-only success fallback was removed.
- `POST /api/pharmacies/:id/approve` now requires a verified `quantum_admin` session.
- Approval finds the identity matching the registered contact email, requires confirmed email, and requires the immutable signup metadata `requested_pharmacy_id` to match the pharmacy being approved.
- Only after those checks does the server issue an active `Pharmacy Owner` grant scoped to that pharmacy.
- The pharmacy and tenant records are then activated. If either commit fails, the newly issued grant is revoked and the operation reports failure.
- The browser approval service now calls the protected server operation and shows actionable failure messages.
- The email-confirmation screen now explains that administrator review is pending and tells the owner to sign in with the same credentials after approval.

## Validation

- `npm run typecheck`: passed.
- `npm run test:security`: passed all focused cases and 10 real-server checks.
- `npm run build`: passed.
- Known build warnings remain for the mixed POS service import and the approximately 2.45 MB main bundle.

## Existing registrations

An already verified owner is not silently activated. A verified system administrator must review and approve the matching pharmacy registration. The registered email, confirmed identity, and `requested_pharmacy_id` must match. If an older account lacks that binding metadata, the UI reports that manual identity review is required; no replacement administrator or owner account is created automatically.
