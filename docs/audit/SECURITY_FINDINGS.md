# Security findings and SQL review

Severity: Critical = administrative compromise or broad sensitive-data control; High = isolation, confidentiality or integrity failure; Medium = hardening/availability gap. Status distinguishes source evidence from runtime proof. Acceptance criteria live in [Backlog](IMPLEMENTATION_BACKLOG.md).

## S01 — Critical — Administrative credential bypass

**Confirmed source and local runtime.** [authRoutes.ts](../../authRoutes.ts):427–510 accepts a known legacy key independently of configured master key, accepts a key merely matching a QNET-ROOT format paired with an engineer-ID format, and contains a fixed email/password alternative. The weak-key warning does not disable these acceptance conditions. [useAuth.ts](../../src/hooks/useAuth.ts):90 also exports hardcoded administrative credentials in browser source. Credential values are intentionally not repeated here.

Existing security test exits 1 because `legacy hardcoded keys rejected` fails. Consequence: a signed quantum_admin token, which bypasses API role gates and controls all sync keys. Production exploitation not tested. Remove all alternate acceptance paths, rotate compromised credentials/signing secrets as a separately controlled operational change, and test rejection in production mode.

## S02 — Critical — Public collaborator administration and credential exposure

**Confirmed source.** [server.ts](../../server.ts):134–140 exempts the entire collaborator prefix. Public list/invite handlers at 530/556 return complete stored objects. Public sync at 664 accepts arbitrary collaborator objects, registers supplied credentials for immediate engineer login, persists them and invokes service-role Supabase admin synchronization. The helper at 566 can create/update an auth account, reset its password and set app_metadata.is_super_admin. Login at 696 adopts the supplied password when none exists, without invitation-token proof. Plain passwords/master keys are stored and returned.

The public route-to-privilege path is confirmed; creation/reset of actual Supabase accounts is conditional on credentials and was not executed. Restrict admin mutations, use expiring single-use invitations, hash credentials and return redacted DTOs. SMTP send routes also inherit public access; no emails were sent in this audit.

## S03 — Critical — Sync is cross-tenant and accepts uncontrolled business fields

**Confirmed source.** [syncRoutes.ts](../../syncRoutes.ts):81–105 returns all shared values to non-patients; staff writes all except three named keys. tenantId is not part of keying or filtering. [authRoutes.ts](../../authRoutes.ts):514 issues staff tokens to any valid Supabase user and can trust user_metadata. A normal Supabase signup can therefore become an API staff principal without staff membership verification.

Patient writes filter ownership but retain arbitrary fields on new records, including status/financial/clinical fields (syncRoutes:163). Ownership is patient ID **or phone**, while patient profile updates accept unverified new phone numbers. Suspected runtime consequence: a patient can associate themselves with phone-owned records after a refreshed login. Existing tests exercise two patients, not two staff tenants or forged new-record states.

## S04 — Critical — Privilege derived from user-editable metadata and unsafe SQL profiles

**Confirmed SQL source; deployed effect unverified.** [migration 007](../../supabase/migrations/007_subscription_payment_accounting.sql):519 lets is_super_admin read user_metadata before app_metadata. [migration 041](../../supabase/migrations/041_fix_auth_user_trigger_and_sync.sql):68 defaults missing role to Super Admin, accepts role/owner/tenant/master-key values from raw_user_meta_data, recognizes admin-like email, and triggers on auth insert **and update**. Exceptions are silently swallowed. [migration 040](../../supabase/migrations/040_backfill_users_from_auth.sql) also derives privileged profile values during backfill.

[migration 038](../../supabase/migrations/038_certified_pharmacy_entities_and_owner_role_access.sql):388–403 uses the target row's is_super_admin field in policies and allows users to manage their own row without limiting privileged columns. The policy also queries users from a users policy: recursive-policy errors require isolated DB verification. Do not assume the older migration 002 policy remains in force: 038 explicitly drops it. Both insecure authorization and a possible availability failure must be tested.

## S05 — Critical — Permissive or missing RLS across sensitive tables

**Confirmed SQL definitions; effective grants and deployment require runtime verification.** Examples:

- [008](../../supabase/migrations/008_patient_portal_and_ai_triage.sql):252 patient_profiles permits `auth.uid() IS NULL` for all operations.
- [009](../../supabase/migrations/009_prescription_lifecycle_and_partial_dispensing.sql):200 allows missing app.current_tenant and unrestricted child/event access; [010](../../supabase/migrations/010_deep_medicine_master_data_products_formulations_packages.sql):148 “Admin” management is USING(true).
- 011–014 unrestricted batch, audit, stocktake, return and recall mutation; 015–017 authenticated-wide controlled-substance and clinical mutation; 018–021 authenticated-wide procurement/financial reads. SQL names mentioning isolation or audit immutability are not enforcement.
- [030](../../supabase/migrations/030_customer_support_and_complaints.sql):87 public reads all tickets; [031](../../supabase/migrations/031_patient_and_staff_notification_inbox.sql):56 public reads notifications; authenticated roles can manage all. 032–033 public all-operation policies expose reservations/metrics.
- [037](../../supabase/migrations/037_electronic_digital_receipts_and_invoices.sql):82 receipt “verification by hash” actually permits all-row SELECT without a hash predicate. [038](../../supabase/migrations/038_certified_pharmacy_entities_and_owner_role_access.sql):411 has unconditional OR TRUE for online-order management.
- 004 and 022–026 introduce sensitive tables without RLS enabling/policies in those scripts; whole-chain scan found no later enabling for these table groups. Access still depends on grants/exposed schemas, which were not inspected live.
- 027 and 034–037 treat client-001 as an unconditional allowed tenant. Adding restrictive-looking permissive policies alone will not neutralize an existing permissive policy: PostgreSQL combines applicable permissive policies with OR.

See per-script ledger below. Public reference-data reads can be intentional; public mutation of catalog/clinical/financial data and unscoped PHI reads are not equivalent.

## S06 — High — Service-role file and patient/payment operations omit object authorization

**Confirmed source; exploitation against real resources untested.** [server.ts](../../server.ts):1988 accepts tenantId/uploadedBy from body; 2064 updates a file by ID and returns download access; 2102 resolves any supplied file ID using service role. None checks resource tenant/patient ownership. Staff patient queries can specify another patient's identity without tenant checks; payment status looks up reference only. RLS cannot protect service-role requests. Require server-derived identities and object-level authorization before all reads/writes/signing.

## S07 — High — Custom API sessions are not revoked or MFA-enforced

**Confirmed source.** Token validation in [authRoutes.ts](../../authRoutes.ts):65 checks HMAC and expiry but not active user, tenant membership, session revocation or second factor. [securityHardeningService.ts](../../src/services/securityHardeningService.ts) marks DB sessions revoked and returns success even in catch; its recovery codes use Math.random. SQL session/MFA records do not affect custom bearer validation. Demo API issuance is possible in production with ALLOW_DEMO_LOGIN=true, and missing production AUTH_SECRET logs an error but continues with a per-process key.

## S08 — Medium — Weak perimeter and outbound TLS configuration

**Confirmed source.** [server.ts](../../server.ts):46 accepts arbitrary *.vercel.app origins and LAN origins; :76 trusts arbitrary X-Forwarded-For for rate limits; :248 SMTP transport disables certificate validation. CSP broadly allows https scripts and unsafe-inline. Auth and API rate state is process-local. Abuse rate and deployment proxy behavior remain untested. Tighten concrete origins/proxy trust, validate SMTP TLS and persist shared rate limits where needed.

## S09 — High — Shared-device PHI/session residue and SSE query tokens

**Confirmed storage design; cross-session disclosure requires browser verification.** [authSession.ts](../../src/services/authSession.ts):25 clears only token/role keys. [clinicalEvaluationService.ts](../../src/services/clinicalEvaluationService.ts):318 stores profiles and decisions in localStorage. [public/sw.js](../../public/sw.js):66 caches successful GET /api responses without user partition or logout purge, including potentially snapshots/profiles. API responses do not establish authorization-specific Vary behavior. Sync SSE puts tokens in URL queries, exposing them to URL logging systems. Verify two accounts on a shared device offline and clear/account-scope sensitive caches; avoid caching authenticated PHI responses.

## S10 — High — Privileged database functions lack explicit authority boundaries

**Confirmed source omissions; execution exposure requires grants inspection.** SECURITY DEFINER functions in migrations 022–024 accept actor/user/patient identifiers and perform writes without caller authorization checks or a pinned search_path; no accompanying execute revocations were found. Backup/drill functions fabricate evidence; session revocation and consent/PHI logging can misattribute actors. Functions must check authenticated scope, use a safe search_path, have minimum execution grants and record server-derived actor identity. Do not equate PostgreSQL's default public execute privilege with a tested exposed RPC endpoint.

## Migration review ledger

All 41 numbered files and both alternate scripts were scanned for tables, constraints, indexes, triggers, functions, RLS enablement and policies. Security-sensitive definitions were traced through later overrides. No SQL was applied. The ledger is a static review, not a successful clean migration replay.

| Migration | Actual scope and review result |
|---|---|
| 001 | Core tenants/users/drugs/stock/customer/Rx/POS/PO/files/audit tables; UUID identities and FK/check constraints. RLS added separately by 002 |
| 002 | 15 RLS-enabled tables; tenant/super-admin helpers read top-level JWT claims; broad tenant CRUD on users, not column privileges. Claim edge function mentioned but absent |
| 003 | Reference pharmacy seed/table; authenticated read intentionally broad. Demo data mixed into migration workflow |
| 004 | Enterprise branch/IAM/MFA/supplier/payment/claims/export additions; no RLS statements for new tables (S05) |
| 005 | Performance indexes/materialized views and SECURITY DEFINER refresh; assess refresh grants and data exposure in DB replay |
| 006 | Capacity/governance/notifications/compliance tables; tenant/admin policies rely on mutable helpers later redefined in 007 |
| 007 | Subscription accounting, GL posting trigger, invoice sequence, seeded financial records; is_super_admin trusts user_metadata (S04); schema differs from server/setup (D08) |
| 008 | Patient profile/Rx/order/adherence/teleconsult/AI tables; anonymous profile policy (S05). Some RLS-enabled child tables have no policies and may deny browser integration |
| 009 | Parallel v2 Rx/partial dispense/amendments; missing tenant setting permits access; children unrestricted |
| 010 | Medicine master/formulation/package fields; unconditional public read and all-operation “admin” policy |
| 011 | Pharmacy batches, batch audit and recall patient ledger; unrestricted reads/mutations |
| 012 | Adjustments and stocktakes/count items; unrestricted reads/mutations |
| 013 | Medicine returns; unrestricted reads/mutations |
| 014 | Recall incidents/holdings/dispensing audit; unrestricted reads/mutations |
| 015 | Controlled substance master/register/reconciliation; authenticated-wide access, no tenant filter |
| 016 | Medication profiles/rules/review audit; authenticated-wide PHI mutation, no tenant filter |
| 017 | Pharmacist intervention records; authenticated-wide read/write |
| 018 | Ten P2P tables with RLS; seven authenticated-global SELECT policies; item tables lack policies and no general write integration demonstrated |
| 019 | Parallel POS sale/items/credit tables; authenticated-global SELECT only; not legacy repository tables |
| 020 | Cash drawer/expenses/reconciliation/profitability; authenticated-global SELECT only |
| 021 | Three-way match invoice lines/config/sessions/details/disputes; authenticated-global SELECT only |
| 022 | Five backup/DR tables, no RLS; definer RPCs insert synthetic backup and successful restore records (D07/S10) |
| 023 | Six MFA/password/session/threat/quarantine tables, no RLS; definer revoke/login RPCs not linked to API token enforcement |
| 024 | Consent, PHI logs, retention, privacy requests; no RLS; definer functions accept caller-selected subjects/actors |
| 025 | Branches/bins/allocations/transfers/audit; no RLS, competing inventory model |
| 026 | Substitution/interchange records; no RLS |
| 027 | Refill depletion trigger and records; client-001 bypass with custom tenant setting |
| 028 | Public schedules SELECT; no owner-write policy defined here, so browser writes may fail |
| 029 | Enabled public service catalog SELECT; authenticated unrestricted management |
| 030 | Support tickets/attachments/responses; public unscoped ticket reads/inserts and noninternal response reads, authenticated global management; attachment RLS has no matching policy |
| 031 | Inbox; public unscoped reads, authenticated global mutation |
| 032 | Reservation/waitlist/forecast/barcode events; public all-operation policies |
| 033 | Operational/inventory/clinical analytics; public all-operation policies |
| 034 | Assistive OCR/audits; tenant setting plus unconditional client-001 access |
| 035 | Medicine knowledge public SELECT; evaluation mutation allows client-001 |
| 036 | Queue categories public SELECT; ticket mutation allows client-001 |
| 037 | Receipts; all-row public SELECT despite “by hash” name, client-001 management bypass |
| 038 | Pharmacy registry/users/online orders, auth trigger and replacement policies; self-row privileged writes, target-row admin checks, possible recursion, online orders OR TRUE |
| 039 | Medicine visual/highlight columns and index; no correction of inherited catalog access policy |
| 040 | Backfills public.users from auth metadata and special email; privilege provenance unsafe, environment-specific effects require replay |
| 041 | Replaces auth trigger on insert/update; defaults admin, derives privileges from metadata/email, swallows all errors. Existing local changes included in audit |
| Root setup SQL | Alternative concatenated setup with different subscription_payments schema and payment_events absent from numbered chain. Repeats core policies and patient anonymous bypass; cannot be treated as equivalent migration history |
| Root registration SQL | Near-duplicate of 038, including unsafe users/order policies; another manual upgrade path that can reintroduce defects |

### Database acceptance boundary

Before any migration proposal is released, test anonymous, patient A/B, tenant A/B staff, owner and platform-admin identities against every table and RPC. Assert SELECT/INSERT/UPDATE/DELETE, forged owner/tenant/actor fields, missing claims, negative quantities, foreign-tenant parent-child references and privilege-column updates. Test functions with realistic Supabase grants, not the database owner. Record both clean install and upgrade paths; do not rewrite already-applied migrations as a substitute for forward fixes.

## Complete SQL file index

Counts describe declarations in each file, not effective deployed policies. Later replacements, grants and policy composition matter.

| SQL file | CREATE TABLE declarations | RLS enable statements | CREATE POLICY declarations | SECURITY DEFINER occurrences |
|---|---:|---:|---:|---:|
| [supabase/migrations/001_initial_schema.sql](../../supabase/migrations/001_initial_schema.sql) | 15 | 0 | 0 | 0 |
| [supabase/migrations/002_rls_policies.sql](../../supabase/migrations/002_rls_policies.sql) | 0 | 15 | 25 | 0 |
| [supabase/migrations/003_seed_data.sql](../../supabase/migrations/003_seed_data.sql) | 1 | 1 | 1 | 0 |
| [supabase/migrations/004_enterprise_schema_and_export_permissions.sql](../../supabase/migrations/004_enterprise_schema_and_export_permissions.sql) | 18 | 0 | 0 | 0 |
| [supabase/migrations/005_performance_optimization_indexes.sql](../../supabase/migrations/005_performance_optimization_indexes.sql) | 0 | 0 | 0 | 1 |
| [supabase/migrations/006_governance_compliance_capacity.sql](../../supabase/migrations/006_governance_compliance_capacity.sql) | 6 | 6 | 12 | 0 |
| [supabase/migrations/007_subscription_payment_accounting.sql](../../supabase/migrations/007_subscription_payment_accounting.sql) | 5 | 5 | 8 | 2 |
| [supabase/migrations/008_patient_portal_and_ai_triage.sql](../../supabase/migrations/008_patient_portal_and_ai_triage.sql) | 11 | 11 | 6 | 0 |
| [supabase/migrations/009_prescription_lifecycle_and_partial_dispensing.sql](../../supabase/migrations/009_prescription_lifecycle_and_partial_dispensing.sql) | 4 | 4 | 4 | 0 |
| [supabase/migrations/010_deep_medicine_master_data_products_formulations_packages.sql](../../supabase/migrations/010_deep_medicine_master_data_products_formulations_packages.sql) | 1 | 1 | 2 | 0 |
| [supabase/migrations/011_advanced_batch_management_and_recall_governance.sql](../../supabase/migrations/011_advanced_batch_management_and_recall_governance.sql) | 3 | 3 | 6 | 0 |
| [supabase/migrations/012_stock_adjustment_and_physical_stocktake.sql](../../supabase/migrations/012_stock_adjustment_and_physical_stocktake.sql) | 3 | 3 | 6 | 0 |
| [supabase/migrations/013_medicine_returns_management.sql](../../supabase/migrations/013_medicine_returns_management.sql) | 1 | 1 | 2 | 0 |
| [supabase/migrations/014_medicine_recall_incident_command.sql](../../supabase/migrations/014_medicine_recall_incident_command.sql) | 3 | 3 | 6 | 0 |
| [supabase/migrations/015_controlled_substances_and_safe_reconciliation.sql](../../supabase/migrations/015_controlled_substances_and_safe_reconciliation.sql) | 3 | 3 | 3 | 0 |
| [supabase/migrations/016_patient_medication_profile_and_clinical_interaction_engine.sql](../../supabase/migrations/016_patient_medication_profile_and_clinical_interaction_engine.sql) | 3 | 3 | 4 | 0 |
| [supabase/migrations/017_pharmacist_clinical_intervention_recording.sql](../../supabase/migrations/017_pharmacist_clinical_intervention_recording.sql) | 1 | 1 | 2 | 0 |
| [supabase/migrations/018_procure_to_pay_workflow.sql](../../supabase/migrations/018_procure_to_pay_workflow.sql) | 10 | 10 | 7 | 0 |
| [supabase/migrations/019_pos_dispensing_transactions_and_inventory_integration.sql](../../supabase/migrations/019_pos_dispensing_transactions_and_inventory_integration.sql) | 3 | 3 | 3 | 0 |
| [supabase/migrations/020_financial_accounting_controls_and_profitability.sql](../../supabase/migrations/020_financial_accounting_controls_and_profitability.sql) | 5 | 5 | 5 | 0 |
| [supabase/migrations/021_three_way_invoice_matching_engine.sql](../../supabase/migrations/021_three_way_invoice_matching_engine.sql) | 5 | 5 | 5 | 0 |
| [supabase/migrations/022_backup_and_disaster_recovery_engine.sql](../../supabase/migrations/022_backup_and_disaster_recovery_engine.sql) | 5 | 0 | 0 | 2 |
| [supabase/migrations/023_enterprise_security_hardening_and_mfa.sql](../../supabase/migrations/023_enterprise_security_hardening_and_mfa.sql) | 6 | 0 | 0 | 2 |
| [supabase/migrations/024_patient_consent_and_phi_privacy_governance.sql](../../supabase/migrations/024_patient_consent_and_phi_privacy_governance.sql) | 4 | 0 | 0 | 2 |
| [supabase/migrations/025_multi_location_storage_and_stock_transfers.sql](../../supabase/migrations/025_multi_location_storage_and_stock_transfers.sql) | 7 | 0 | 0 | 0 |
| [supabase/migrations/026_prescription_substitution_and_interchange.sql](../../supabase/migrations/026_prescription_substitution_and_interchange.sql) | 1 | 0 | 0 | 0 |
| [supabase/migrations/027_refill_eligibility_and_depletion_engine.sql](../../supabase/migrations/027_refill_eligibility_and_depletion_engine.sql) | 1 | 1 | 1 | 0 |
| [supabase/migrations/028_pharmacy_operational_availability_and_schedules.sql](../../supabase/migrations/028_pharmacy_operational_availability_and_schedules.sql) | 1 | 1 | 1 | 0 |
| [supabase/migrations/029_pharmacy_service_catalogue.sql](../../supabase/migrations/029_pharmacy_service_catalogue.sql) | 1 | 1 | 2 | 0 |
| [supabase/migrations/030_customer_support_and_complaints.sql](../../supabase/migrations/030_customer_support_and_complaints.sql) | 3 | 3 | 6 | 0 |
| [supabase/migrations/031_patient_and_staff_notification_inbox.sql](../../supabase/migrations/031_patient_and_staff_notification_inbox.sql) | 1 | 1 | 2 | 0 |
| [supabase/migrations/032_advanced_scanning_reservations_waitlist_and_forecasting.sql](../../supabase/migrations/032_advanced_scanning_reservations_waitlist_and_forecasting.sql) | 4 | 4 | 4 | 0 |
| [supabase/migrations/033_advanced_pharmacy_inventory_and_clinical_analytics.sql](../../supabase/migrations/033_advanced_pharmacy_inventory_and_clinical_analytics.sql) | 3 | 3 | 3 | 0 |
| [supabase/migrations/034_assistive_ai_ocr_prescription_engine.sql](../../supabase/migrations/034_assistive_ai_ocr_prescription_engine.sql) | 2 | 2 | 2 | 0 |
| [supabase/migrations/035_structured_medicine_knowledge_base_and_clinical_decision_engine.sql](../../supabase/migrations/035_structured_medicine_knowledge_base_and_clinical_decision_engine.sql) | 2 | 2 | 2 | 0 |
| [supabase/migrations/036_physical_pharmacy_appointment_and_smart_queue.sql](../../supabase/migrations/036_physical_pharmacy_appointment_and_smart_queue.sql) | 2 | 2 | 2 | 0 |
| [supabase/migrations/037_electronic_digital_receipts_and_invoices.sql](../../supabase/migrations/037_electronic_digital_receipts_and_invoices.sql) | 1 | 1 | 2 | 0 |
| [supabase/migrations/038_certified_pharmacy_entities_and_owner_role_access.sql](../../supabase/migrations/038_certified_pharmacy_entities_and_owner_role_access.sql) | 3 | 3 | 7 | 1 |
| [supabase/migrations/039_medicine_card_visuals_and_highlights.sql](../../supabase/migrations/039_medicine_card_visuals_and_highlights.sql) | 0 | 0 | 0 | 0 |
| [supabase/migrations/040_backfill_users_from_auth.sql](../../supabase/migrations/040_backfill_users_from_auth.sql) | 0 | 0 | 0 | 0 |
| [supabase/migrations/041_fix_auth_user_trigger_and_sync.sql](../../supabase/migrations/041_fix_auth_user_trigger_and_sync.sql) | 0 | 0 | 0 | 1 |
| [supabase_setup.sql](../../supabase_setup.sql) | 47 | 27 | 32 | 1 |
| [update_pharmacy_registration_and_roles.sql](../../update_pharmacy_registration_and_roles.sql) | 3 | 3 | 7 | 1 |
