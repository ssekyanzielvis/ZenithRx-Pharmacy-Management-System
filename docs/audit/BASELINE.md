# ZenithRx baseline audit

Audit date: 2026-11-10 (Africa/Kampala). Repository: https://github.com/ssekyanzielvis/ZenithRx-Pharmacy-Management-System.

**Release assessment: remediation required before treating this implementation as a reliable production pharmacy system.** Builds and type checks pass, but an existing security test fails, administrative access can be obtained through unsafe authentication paths, tenant isolation is inconsistent, and multiple workflows report completion without durable or external confirmation.

## Scope and provenance

- Dedicated branch: `audit/baseline-2026-11-10`, based on `28055bf3a5d6cc76b85bb549a1c10f8af540ebac`.
- Starting branch was `main`. Existing uncommitted edits in [authRoutes.ts](../../authRoutes.ts), [server.ts](../../server.ts), and [migration 041](../../supabase/migrations/041_fix_auth_user_trigger_and_sync.sql) were preserved. Findings describe **the working tree**, including those edits, not solely the published commit. Initial diff: 96 insertions, 8 deletions across those three files.
- No application fixes, migrations, production requests, deployments, emails, payment requests, commits, or pushes were performed. Only audit documents were added to tracked source scope. Local dependencies and build outputs were generated.
- Inventory covers every Git-tracked file, both package manifests/locks, all 41 numbered migrations and both root SQL scripts. Source searches also covered hidden repository configuration, excluding Git internals, dependencies and generated outputs. No repository AGENTS.md or CI workflow was found.
- This is a source audit plus local build/test baseline, not a penetration test or certification. Inventory coverage is not a claim that every UI state or line of code was manually executed. Images and the Word manual were inventoried as assets, not clinically or visually validated.
- **Confirmed (source):** demonstrable control flow, schema definition, or omitted enforcement in this working tree. **Confirmed (runtime):** reproduced locally. **Suspected / runtime verification required:** depends on deployed schema, database grants, provider configuration, browser state or concurrency. Confirmed source flaws do not establish that production was exploited.

## Reports

| Report | Contents |
|---|---|
| [Architecture](ARCHITECTURE.md) | Entry points, trust boundaries, routes, core operation traces, storage inventory |
| [Security findings](SECURITY_FINDINGS.md) | Authentication/authorization, RLS and migration-by-migration review |
| [Data integrity findings](DATA_INTEGRITY_FINDINGS.md) | Persistence, payments, dispensing, clinical evaluation, recovery |
| [Feature matrix](FEATURE_MATRIX.md) | Actual integration status and every service/repository/domain adapter |
| [UX findings](UX_FINDINGS.md) | Misleading completion, mock presentation, offline and deployment behavior |
| [Implementation backlog](IMPLEMENTATION_BACKLOG.md) | Priorities, evidence, acceptance criteria and proposed Phase 1 |

## Environment and commands

Windows PowerShell; Node `v24.14.1`; npm `11.11.0`; Supabase CLI `2.90.0`. Root and patient locks were installed without modification. `npm.cmd` was used because the host execution policy blocks `npm.ps1`; the policy was not changed. Installation used a temporary workspace cache with `--no-audit --no-fund`; this is **not a dependency vulnerability scan**.

| Command / operation | Result and limitations |
|---|---|
| `git status --short`, `git branch --show-current`, `git rev-parse HEAD`, `git ls-files`, `rg --files --hidden` | Baseline and complete tracked inventory captured; existing edits above |
| `git switch -c audit/baseline-2026-11-10` | Initial sandbox Git-ref access failure; approved retry succeeded |
| `node --version`; `npm --version` | Node reported version; npm PowerShell wrapper rejected by execution policy; npm.cmd subsequently worked |
| Root: `npm.cmd ci --cache .audit-npm-cache --no-audit --no-fund` | Initial downloads repeatedly failed EACCES; stopped that attempt (exit 1). Approved retry succeeded: 281 packages in 53s. Deprecated node-domexception warning |
| Patient: `npm.cmd ci --cache ../.audit-npm-cache --no-audit --no-fund --fetch-retries=0` | Sandbox attempt failed with `Exit handler never called!` after download issues. Approved retry succeeded: 128 packages in 34s |
| Root: `npm.cmd run lint` | Exit 0; script is `tsc --noEmit`, not ESLint. Root tsconfig excludes patient sources, but imports server dependencies transitively |
| `node patient/node_modules/typescript/bin/tsc --noEmit -p patient/tsconfig.json` | Exit 0; includes patient sources and shared src |
| Root: `npm.cmd run build` | Initial exit 1: esbuild `Cannot read directory ../../..: Access is denied`, unable to resolve Vite config. Approved retry exit 0: Vite 10.17s, server bundle 115.7 kB. Main browser chunk 2,655.55 kB / gzip 539.51 kB, exceeds 800 kB warning threshold |
| Root: `npm.cmd run build:patient` | Same sandbox config failure; approved retry exit 0, 7.59s; main chunk 695.82 kB / gzip 182.10 kB |
| Patient: `npm.cmd run build` | Same sandbox config failure; approved retry exit 0, 6.41s; entry 507.53 kB, vendor-icons 561.52 kB, vendor-supabase 280.23 kB |
| `node --import tsx ../../../scripts/security.test.ts` from isolated local audit test directory | First attempt exit 1: tsx user-info call `uv_os_get_passwd` ENOMEM under sandbox. Approved retry **exit 1: one assertion failed**, `legacy hardcoded keys rejected`. All other printed assertions passed. No assertion or application code was changed |
| `supabase --version`; `supabase status` | Version available; sandbox denied CLI home-directory access. Approved status retry failed: Docker named pipe not found. CLI selected home workdir, not a configured repository project. No local database replay was possible; no remote fallback attempted |
| `Get-Command psql,docker,supabase` | Only Supabase CLI resolved. PostgreSQL client and Docker executable unavailable in PATH |
| SQL/source searches | One rg call used literal Windows wildcard arguments and failed OS error 123; repeated with `-g` glob filters successfully. A search for SQL `decrement_drug_stock` definition found none |

PowerShell wrappers printed the actual child exit codes because subsequent output commands otherwise make the wrapper exit zero. Build stderr produced PowerShell `NativeCommandError` formatting around warnings; successful child exits above are explicit. Original environment failures remain recorded rather than being counted as application failures or erased by retries.

### Final verification

- Existing security suite: **48 passed, 1 failed**; failure is the legacy administrative-key rejection assertion.
- `git diff --check` reports pre-existing trailing whitespace in migration 041 at lines 203 and 207. Those user edits were preserved, not reformatted to hide the failure.
- Final tracked application diff remains the same three original files (96 insertions, 8 deletions). Audit documents are the only new source deliverables. Installation caches and CLI-generated temporary files were moved under ignored local audit scratch storage after checking resolved paths remained inside this workspace.
- No functional fixes were made. The [Phase 1 proposal](IMPLEMENTATION_BACKLOG.md#proposed-phase-1-contain-security-exposure-and-establish-a-trustworthy-baseline) is ready for review.

### Existing test scope

[security.test.ts](../../scripts/security.test.ts) is the only discovered executable test file. Neither package defines a test script. It imports real auth/sync route modules but spins up **stub** AI, patient-order, file and payment handlers when no server is listening on localhost:3055. It does not cover the public collaborator routes, actual provider processing, RLS, POS transactions, clinical safety, backups or staff-to-staff tenant isolation.

The run used a separate working directory so its `.data` writes did not touch existing application stores; Supabase URL/service-role environment variables were cleared, BASE was localhost:3055, and test-only signing/master keys were supplied. No existing full server was used (local output showed route initialization and synthetic patient creation). These setup controls isolate the test without changing its assertions.

## Verification still required

1. Replay the ordered migration chain on a disposable Supabase/PostgreSQL environment; inspect actual grants, policy recursion, triggers and PostgREST schema cache. Compare with a read-only export of deployed schema only when separately authorized/configured.
2. Browser flows with two staff tenants and two patients: sign-in/out, offline cache, stock race, failed save, prescription review and restart recovery.
3. Provider sandbox tests for Flutterwave amount/reference/status validation, replay, refunds; R2 object ownership/completion; SMTP TLS and invitation lifecycle; Gemini/OCR failure and clinical review.
4. A real backup/restore drill with an artifact checksum and measured RPO/RTO. Existing UI/SQL records are not evidence of recoverability.
5. Dependency advisory scan, accessibility/device testing and production hosting configuration inspection. No clean bill of health is implied for unrun checks.

## Complete repository inventory

The following generated inventory enumerates all tracked baseline files. Counts exclude these newly created audit reports and ignored build/cache/test output. Source layer and persistence markers are indexed in [Feature matrix](FEATURE_MATRIX.md); backend routes are indexed in [Architecture](ARCHITECTURE.md); all SQL scripts are indexed in [Security findings](SECURITY_FINDINGS.md).

Tracked baseline files: **353**.

| Group | Files |
|---|---:|
| root | 23 |
| docs | 6 |
| patient | 10 |
| public | 10 |
| scripts | 1 |
| src/App.tsx | 1 |
| src/PatientApp.tsx | 1 |
| src/assets | 2 |
| src/components | 113 |
| src/context | 1 |
| src/data | 1 |
| src/domains | 31 |
| src/hooks | 12 |
| src/index.css | 1 |
| src/lib | 7 |
| src/main.tsx | 1 |
| src/patientMain.tsx | 1 |
| src/repositories | 8 |
| src/services | 74 |
| src/types.ts | 1 |
| src/types | 6 |
| src/vite-env.d.ts | 1 |
| supabase/migrations | 41 |

### root

| File | Lines / asset |
|---|---:|
| [.env.example](../../.env.example) | 88 |
| [.gitignore](../../.gitignore) | 13 |
| [README.md](../../README.md) | 21 |
| [additionals.md](../../additionals.md) | 845 |
| [authRoutes.ts](../../authRoutes.ts) | 544 |
| [flutterwave_integration.md](../../flutterwave_integration.md) | 359 |
| [icon.png](../../icon.png) | binary |
| [implementation-roadmap.md](../../implementation-roadmap.md) | 216 |
| [index.html](../../index.html) | 18 |
| [masterplan.md](../../masterplan.md) | 337 |
| [metadata.json](../../metadata.json) | 7 |
| [package-lock.json](../../package-lock.json) | 5231 |
| [package.json](../../package.json) | 47 |
| [patient.html](../../patient.html) | 76 |
| [server.ts](../../server.ts) | 2409 |
| [supabase_setup.sql](../../supabase_setup.sql) | 1400 |
| [syncRoutes.ts](../../syncRoutes.ts) | 288 |
| [technical.md](../../technical.md) | 1564 |
| [tsconfig.json](../../tsconfig.json) | 39 |
| [update_pharmacy_registration_and_roles.sql](../../update_pharmacy_registration_and_roles.sql) | 467 |
| [vercel.json](../../vercel.json) | 9 |
| [vite.config.patient.ts](../../vite.config.patient.ts) | 61 |
| [vite.config.ts](../../vite.config.ts) | 54 |

### docs

| File | Lines / asset |
|---|---:|
| [docs/CLIENT_OPERATIONS_MANUAL.docx](../../docs/CLIENT_OPERATIONS_MANUAL.docx) | binary |
| [docs/CLIENT_OPERATIONS_MANUAL.md](../../docs/CLIENT_OPERATIONS_MANUAL.md) | 712 |
| [docs/CLINICAL_CALM_DESIGN_SYSTEM.md](../../docs/CLINICAL_CALM_DESIGN_SYSTEM.md) | 200 |
| [docs/DISASTER_RECOVERY_AND_BACKUP_PLAN.md](../../docs/DISASTER_RECOVERY_AND_BACKUP_PLAN.md) | 108 |
| [docs/SYSTEM_ADMIN_MANUAL.md](../../docs/SYSTEM_ADMIN_MANUAL.md) | 720 |
| [docs/vercel-deployment.md](../../docs/vercel-deployment.md) | 95 |

### patient

| File | Lines / asset |
|---|---:|
| [patient/index.html](../../patient/index.html) | 84 |
| [patient/package-lock.json](../../patient/package-lock.json) | 2951 |
| [patient/package.json](../../patient/package.json) | 31 |
| [patient/public/icon.png](../../patient/public/icon.png) | binary |
| [patient/public/manifest.json](../../patient/public/manifest.json) | 20 |
| [patient/public/sw.js](../../patient/public/sw.js) | 95 |
| [patient/src/main.tsx](../../patient/src/main.tsx) | 29 |
| [patient/tsconfig.json](../../patient/tsconfig.json) | 23 |
| [patient/vercel.json](../../patient/vercel.json) | 38 |
| [patient/vite.config.ts](../../patient/vite.config.ts) | 96 |

### public

| File | Lines / asset |
|---|---:|
| [public/favicon.png](../../public/favicon.png) | binary |
| [public/icon.png](../../public/icon.png) | binary |
| [public/manifest.json](../../public/manifest.json) | 19 |
| [public/medicines/augmentin_625.jpg](../../public/medicines/augmentin_625.jpg) | binary |
| [public/medicines/calpol_suspension.jpg](../../public/medicines/calpol_suspension.jpg) | binary |
| [public/medicines/coartem.jpg](../../public/medicines/coartem.jpg) | binary |
| [public/medicines/panadol_extra.jpg](../../public/medicines/panadol_extra.jpg) | binary |
| [public/medicines/ventolin_evohaler.jpg](../../public/medicines/ventolin_evohaler.jpg) | binary |
| [public/patient-manifest.json](../../public/patient-manifest.json) | 86 |
| [public/sw.js](../../public/sw.js) | 158 |

### scripts

| File | Lines / asset |
|---|---:|
| [scripts/security.test.ts](../../scripts/security.test.ts) | 201 |

### src/App.tsx

| File | Lines / asset |
|---|---:|
| [src/App.tsx](../../src/App.tsx) | 1248 |

### src/PatientApp.tsx

| File | Lines / asset |
|---|---:|
| [src/PatientApp.tsx](../../src/PatientApp.tsx) | 2960 |

### src/assets

| File | Lines / asset |
|---|---:|
| [src/assets/icon.png](../../src/assets/icon.png) | binary |
| [src/assets/images/pharmacist_portrait_1784717590593.jpg](../../src/assets/images/pharmacist_portrait_1784717590593.jpg) | binary |

### src/components

| File | Lines / asset |
|---|---:|
| [src/components/AICounselingModal.tsx](../../src/components/AICounselingModal.tsx) | 132 |
| [src/components/AdherenceRefillTracker.tsx](../../src/components/AdherenceRefillTracker.tsx) | 253 |
| [src/components/AdminControlPlane.tsx](../../src/components/AdminControlPlane.tsx) | 2044 |
| [src/components/AdminPackages.tsx](../../src/components/AdminPackages.tsx) | 2853 |
| [src/components/AdrReportingModule.tsx](../../src/components/AdrReportingModule.tsx) | 440 |
| [src/components/AuditLogViewer.tsx](../../src/components/AuditLogViewer.tsx) | 366 |
| [src/components/AutomatedReordering.tsx](../../src/components/AutomatedReordering.tsx) | 205 |
| [src/components/BackupDisasterRecoveryConsole.tsx](../../src/components/BackupDisasterRecoveryConsole.tsx) | 879 |
| [src/components/BarcodeScannerModal.tsx](../../src/components/BarcodeScannerModal.tsx) | 363 |
| [src/components/BatchManagementConsole.tsx](../../src/components/BatchManagementConsole.tsx) | 1284 |
| [src/components/CashUpModal.tsx](../../src/components/CashUpModal.tsx) | 258 |
| [src/components/CollaboratorManagement.tsx](../../src/components/CollaboratorManagement.tsx) | 657 |
| [src/components/CustomerProfiles.tsx](../../src/components/CustomerProfiles.tsx) | 1017 |
| [src/components/CustomerSupportDeskConsole.tsx](../../src/components/CustomerSupportDeskConsole.tsx) | 765 |
| [src/components/DataPrivacyConsole.tsx](../../src/components/DataPrivacyConsole.tsx) | 638 |
| [src/components/DeliveryLogisticsModule.tsx](../../src/components/DeliveryLogisticsModule.tsx) | 564 |
| [src/components/DigitalReceiptModal.tsx](../../src/components/DigitalReceiptModal.tsx) | 460 |
| [src/components/DispensingRegister.tsx](../../src/components/DispensingRegister.tsx) | 1486 |
| [src/components/ExpiryAlerts.tsx](../../src/components/ExpiryAlerts.tsx) | 563 |
| [src/components/ExportArchiveModal.tsx](../../src/components/ExportArchiveModal.tsx) | 485 |
| [src/components/FefoBatchSelector.tsx](../../src/components/FefoBatchSelector.tsx) | 350 |
| [src/components/FinancialAccountingConsole.tsx](../../src/components/FinancialAccountingConsole.tsx) | 1315 |
| [src/components/FinancialReconciliationView.tsx](../../src/components/FinancialReconciliationView.tsx) | 693 |
| [src/components/GenericSubstitutionFinderModal.tsx](../../src/components/GenericSubstitutionFinderModal.tsx) | 487 |
| [src/components/Header.tsx](../../src/components/Header.tsx) | 394 |
| [src/components/InsuranceSchemes.tsx](../../src/components/InsuranceSchemes.tsx) | 1054 |
| [src/components/InvoiceReconciliationConsole.tsx](../../src/components/InvoiceReconciliationConsole.tsx) | 1288 |
| [src/components/LandingPage.tsx](../../src/components/LandingPage.tsx) | 170 |
| [src/components/MainRoleDashboard.tsx](../../src/components/MainRoleDashboard.tsx) | 704 |
| [src/components/MedicineCard.tsx](../../src/components/MedicineCard.tsx) | 3 |
| [src/components/MedicineKnowledgeBaseConsole.tsx](../../src/components/MedicineKnowledgeBaseConsole.tsx) | 795 |
| [src/components/MedicineRecallConsole.tsx](../../src/components/MedicineRecallConsole.tsx) | 654 |
| [src/components/MultiTenantDashboard.tsx](../../src/components/MultiTenantDashboard.tsx) | 520 |
| [src/components/NdaRegistryViewer.tsx](../../src/components/NdaRegistryViewer.tsx) | 594 |
| [src/components/NotificationCenterConsole.tsx](../../src/components/NotificationCenterConsole.tsx) | 880 |
| [src/components/PatientClinicalProfileInspector.tsx](../../src/components/PatientClinicalProfileInspector.tsx) | 459 |
| [src/components/PatientMedicationTimeline.tsx](../../src/components/PatientMedicationTimeline.tsx) | 402 |
| [src/components/PatientOnlineOrdersQueue.tsx](../../src/components/PatientOnlineOrdersQueue.tsx) | 591 |
| [src/components/PaymentOrchestratorModal.tsx](../../src/components/PaymentOrchestratorModal.tsx) | 430 |
| [src/components/PharmacistInterventionConsole.tsx](../../src/components/PharmacistInterventionConsole.tsx) | 842 |
| [src/components/PharmacyAnalyticsSuite.tsx](../../src/components/PharmacyAnalyticsSuite.tsx) | 590 |
| [src/components/PharmacyFeedbackModal.tsx](../../src/components/PharmacyFeedbackModal.tsx) | 494 |
| [src/components/PhysicalPharmacyQueueConsole.tsx](../../src/components/PhysicalPharmacyQueueConsole.tsx) | 767 |
| [src/components/PlanEnforcementGuard.tsx](../../src/components/PlanEnforcementGuard.tsx) | 124 |
| [src/components/PointOfSale.tsx](../../src/components/PointOfSale.tsx) | 1583 |
| [src/components/PrescriptionProcessing.tsx](../../src/components/PrescriptionProcessing.tsx) | 1949 |
| [src/components/PrescriptionSubstitutionConsole.tsx](../../src/components/PrescriptionSubstitutionConsole.tsx) | 835 |
| [src/components/ProcureToPayConsole.tsx](../../src/components/ProcureToPayConsole.tsx) | 1914 |
| [src/components/PromoBannerView.tsx](../../src/components/PromoBannerView.tsx) | 1105 |
| [src/components/QueueCacheControlPanel.tsx](../../src/components/QueueCacheControlPanel.tsx) | 664 |
| [src/components/RefillEligibilityConsole.tsx](../../src/components/RefillEligibilityConsole.tsx) | 884 |
| [src/components/ReturnsManagementConsole.tsx](../../src/components/ReturnsManagementConsole.tsx) | 1080 |
| [src/components/RoleAccessGuard.tsx](../../src/components/RoleAccessGuard.tsx) | 210 |
| [src/components/SalesReports.tsx](../../src/components/SalesReports.tsx) | 867 |
| [src/components/SecurityComplianceCentre.tsx](../../src/components/SecurityComplianceCentre.tsx) | 514 |
| [src/components/SecurityHardeningConsole.tsx](../../src/components/SecurityHardeningConsole.tsx) | 914 |
| [src/components/Sidebar.tsx](../../src/components/Sidebar.tsx) | 861 |
| [src/components/StockForecastingAndReservationsConsole.tsx](../../src/components/StockForecastingAndReservationsConsole.tsx) | 648 |
| [src/components/StockInventory.tsx](../../src/components/StockInventory.tsx) | 980 |
| [src/components/StockReconciliationConsole.tsx](../../src/components/StockReconciliationConsole.tsx) | 1119 |
| [src/components/StorageAndTransferConsole.tsx](../../src/components/StorageAndTransferConsole.tsx) | 973 |
| [src/components/SupplierManagement.tsx](../../src/components/SupplierManagement.tsx) | 414 |
| [src/components/SystemHealthDashboard.tsx](../../src/components/SystemHealthDashboard.tsx) | 1099 |
| [src/components/SystemNotificationBell.tsx](../../src/components/SystemNotificationBell.tsx) | 199 |
| [src/components/TeleconsultationHub.tsx](../../src/components/TeleconsultationHub.tsx) | 455 |
| [src/components/admin/AdminAccessMatrix.tsx](../../src/components/admin/AdminAccessMatrix.tsx) | 246 |
| [src/components/admin/AdminDualControl.tsx](../../src/components/admin/AdminDualControl.tsx) | 222 |
| [src/components/admin/AdminExecutiveCockpit.tsx](../../src/components/admin/AdminExecutiveCockpit.tsx) | 166 |
| [src/components/admin/AdminHealthEducationCMS.tsx](../../src/components/admin/AdminHealthEducationCMS.tsx) | 240 |
| [src/components/admin/AdminIncidentResponse.tsx](../../src/components/admin/AdminIncidentResponse.tsx) | 138 |
| [src/components/admin/AdminMedicineSafetyCatalogue.tsx](../../src/components/admin/AdminMedicineSafetyCatalogue.tsx) | 582 |
| [src/components/admin/AdminMessagingHub.tsx](../../src/components/admin/AdminMessagingHub.tsx) | 504 |
| [src/components/admin/AdminPharmacistVerification.tsx](../../src/components/admin/AdminPharmacistVerification.tsx) | 154 |
| [src/components/admin/AdminPoliciesPanel.tsx](../../src/components/admin/AdminPoliciesPanel.tsx) | 171 |
| [src/components/admin/AdminPrescriptionOCRQueue.tsx](../../src/components/admin/AdminPrescriptionOCRQueue.tsx) | 219 |
| [src/components/admin/AssistivePrescriptionAIDesk.tsx](../../src/components/admin/AssistivePrescriptionAIDesk.tsx) | 904 |
| [src/components/admin/CapacityMonitorPanel.tsx](../../src/components/admin/CapacityMonitorPanel.tsx) | 506 |
| [src/components/admin/FiscalReceiptModal.tsx](../../src/components/admin/FiscalReceiptModal.tsx) | 252 |
| [src/components/admin/InviteCollaboratorPage.tsx](../../src/components/admin/InviteCollaboratorPage.tsx) | 639 |
| [src/components/admin/PharmacyRegistryPanel.tsx](../../src/components/admin/PharmacyRegistryPanel.tsx) | 466 |
| [src/components/admin/QuantumAdminGate.tsx](../../src/components/admin/QuantumAdminGate.tsx) | 216 |
| [src/components/admin/QuantumEngineeringWorkbench.tsx](../../src/components/admin/QuantumEngineeringWorkbench.tsx) | 346 |
| [src/components/admin/SubscriptionPaymentModal.tsx](../../src/components/admin/SubscriptionPaymentModal.tsx) | 295 |
| [src/components/admin/SubscriptionRevenueLedger.tsx](../../src/components/admin/SubscriptionRevenueLedger.tsx) | 494 |
| [src/components/auth/AcceptCollaboratorInvitePage.tsx](../../src/components/auth/AcceptCollaboratorInvitePage.tsx) | 786 |
| [src/components/auth/AdminLoginPage.tsx](../../src/components/auth/AdminLoginPage.tsx) | 334 |
| [src/components/auth/EmailVerificationScreen.tsx](../../src/components/auth/EmailVerificationScreen.tsx) | 558 |
| [src/components/auth/LoginPage.tsx](../../src/components/auth/LoginPage.tsx) | 808 |
| [src/components/auth/RegisterPharmacyPage.tsx](../../src/components/auth/RegisterPharmacyPage.tsx) | 898 |
| [src/components/auth/SignUpPage.tsx](../../src/components/auth/SignUpPage.tsx) | 27 |
| [src/components/auth/SubscriptionCheckoutModal.tsx](../../src/components/auth/SubscriptionCheckoutModal.tsx) | 1164 |
| [src/components/auth/SubscriptionPage.tsx](../../src/components/auth/SubscriptionPage.tsx) | 260 |
| [src/components/owner/PharmacyOwnerDashboard.tsx](../../src/components/owner/PharmacyOwnerDashboard.tsx) | 447 |
| [src/components/owner/PharmacyServiceCatalogueConsole.tsx](../../src/components/owner/PharmacyServiceCatalogueConsole.tsx) | 842 |
| [src/components/patient/PatientAICopilot.tsx](../../src/components/patient/PatientAICopilot.tsx) | 382 |
| [src/components/patient/PatientAICopilotPage.tsx](../../src/components/patient/PatientAICopilotPage.tsx) | 761 |
| [src/components/patient/PatientAuthModal.tsx](../../src/components/patient/PatientAuthModal.tsx) | 38 |
| [src/components/patient/PatientAuthPage.tsx](../../src/components/patient/PatientAuthPage.tsx) | 746 |
| [src/components/patient/PatientBranchesPage.tsx](../../src/components/patient/PatientBranchesPage.tsx) | 599 |
| [src/components/patient/PatientCartPage.tsx](../../src/components/patient/PatientCartPage.tsx) | 1121 |
| [src/components/patient/PatientHealthPassportPage.tsx](../../src/components/patient/PatientHealthPassportPage.tsx) | 1096 |
| [src/components/patient/PatientLandingPage.tsx](../../src/components/patient/PatientLandingPage.tsx) | 1158 |
| [src/components/patient/PatientMedicineDetailPage.tsx](../../src/components/patient/PatientMedicineDetailPage.tsx) | 1838 |
| [src/components/patient/PatientNotificationCenter.tsx](../../src/components/patient/PatientNotificationCenter.tsx) | 734 |
| [src/components/patient/PatientPortal.tsx](../../src/components/patient/PatientPortal.tsx) | 11 |
| [src/components/patient/PatientProfilePage.tsx](../../src/components/patient/PatientProfilePage.tsx) | 919 |
| [src/components/patient/PatientSidebar.tsx](../../src/components/patient/PatientSidebar.tsx) | 490 |
| [src/components/patient/PatientSupportHub.tsx](../../src/components/patient/PatientSupportHub.tsx) | 811 |
| [src/components/ui/Badge.tsx](../../src/components/ui/Badge.tsx) | 52 |
| [src/components/ui/ErrorBoundary.tsx](../../src/components/ui/ErrorBoundary.tsx) | 110 |
| [src/components/ui/MedicineCard.tsx](../../src/components/ui/MedicineCard.tsx) | 533 |
| [src/components/ui/StatCard.tsx](../../src/components/ui/StatCard.tsx) | 55 |
| [src/components/ui/ThemeToggle.tsx](../../src/components/ui/ThemeToggle.tsx) | 379 |

### src/context

| File | Lines / asset |
|---|---:|
| [src/context/ThemeContext.tsx](../../src/context/ThemeContext.tsx) | 189 |

### src/data

| File | Lines / asset |
|---|---:|
| [src/data/mockData.ts](../../src/data/mockData.ts) | 1172 |

### src/domains

| File | Lines / asset |
|---|---:|
| [src/domains/ai-clinical/index.ts](../../src/domains/ai-clinical/index.ts) | 3 |
| [src/domains/ai-clinical/service.ts](../../src/domains/ai-clinical/service.ts) | 22 |
| [src/domains/ai-clinical/types.ts](../../src/domains/ai-clinical/types.ts) | 30 |
| [src/domains/clinical/index.ts](../../src/domains/clinical/index.ts) | 3 |
| [src/domains/clinical/service.ts](../../src/domains/clinical/service.ts) | 48 |
| [src/domains/clinical/types.ts](../../src/domains/clinical/types.ts) | 32 |
| [src/domains/communications/index.ts](../../src/domains/communications/index.ts) | 3 |
| [src/domains/communications/service.ts](../../src/domains/communications/service.ts) | 26 |
| [src/domains/communications/types.ts](../../src/domains/communications/types.ts) | 22 |
| [src/domains/iam/index.ts](../../src/domains/iam/index.ts) | 3 |
| [src/domains/iam/service.ts](../../src/domains/iam/service.ts) | 41 |
| [src/domains/iam/types.ts](../../src/domains/iam/types.ts) | 37 |
| [src/domains/index.ts](../../src/domains/index.ts) | 28 |
| [src/domains/insurance/index.ts](../../src/domains/insurance/index.ts) | 3 |
| [src/domains/insurance/service.ts](../../src/domains/insurance/service.ts) | 29 |
| [src/domains/insurance/types.ts](../../src/domains/insurance/types.ts) | 27 |
| [src/domains/inventory/index.ts](../../src/domains/inventory/index.ts) | 3 |
| [src/domains/inventory/service.ts](../../src/domains/inventory/service.ts) | 54 |
| [src/domains/inventory/types.ts](../../src/domains/inventory/types.ts) | 27 |
| [src/domains/pos-billing/index.ts](../../src/domains/pos-billing/index.ts) | 3 |
| [src/domains/pos-billing/service.ts](../../src/domains/pos-billing/service.ts) | 32 |
| [src/domains/pos-billing/types.ts](../../src/domains/pos-billing/types.ts) | 33 |
| [src/domains/procurement/index.ts](../../src/domains/procurement/index.ts) | 3 |
| [src/domains/procurement/service.ts](../../src/domains/procurement/service.ts) | 19 |
| [src/domains/procurement/types.ts](../../src/domains/procurement/types.ts) | 26 |
| [src/domains/reporting-audit/index.ts](../../src/domains/reporting-audit/index.ts) | 3 |
| [src/domains/reporting-audit/service.ts](../../src/domains/reporting-audit/service.ts) | 24 |
| [src/domains/reporting-audit/types.ts](../../src/domains/reporting-audit/types.ts) | 17 |
| [src/domains/tenant-branch/index.ts](../../src/domains/tenant-branch/index.ts) | 3 |
| [src/domains/tenant-branch/service.ts](../../src/domains/tenant-branch/service.ts) | 44 |
| [src/domains/tenant-branch/types.ts](../../src/domains/tenant-branch/types.ts) | 29 |

### src/hooks

| File | Lines / asset |
|---|---:|
| [src/hooks/useAdminPackages.ts](../../src/hooks/useAdminPackages.ts) | 184 |
| [src/hooks/useAuditLogs.ts](../../src/hooks/useAuditLogs.ts) | 154 |
| [src/hooks/useAuth.ts](../../src/hooks/useAuth.ts) | 1021 |
| [src/hooks/useCustomerProfiles.ts](../../src/hooks/useCustomerProfiles.ts) | 265 |
| [src/hooks/useExpiryAlerts.ts](../../src/hooks/useExpiryAlerts.ts) | 304 |
| [src/hooks/useFinancialLedger.ts](../../src/hooks/useFinancialLedger.ts) | 191 |
| [src/hooks/useInsuranceClaims.ts](../../src/hooks/useInsuranceClaims.ts) | 331 |
| [src/hooks/useInventory.ts](../../src/hooks/useInventory.ts) | 110 |
| [src/hooks/usePOS.ts](../../src/hooks/usePOS.ts) | 240 |
| [src/hooks/usePrescriptionProcessing.ts](../../src/hooks/usePrescriptionProcessing.ts) | 327 |
| [src/hooks/usePrescriptions.ts](../../src/hooks/usePrescriptions.ts) | 51 |
| [src/hooks/useStockInventory.ts](../../src/hooks/useStockInventory.ts) | 212 |

### src/index.css

| File | Lines / asset |
|---|---:|
| [src/index.css](../../src/index.css) | 403 |

### src/lib

| File | Lines / asset |
|---|---:|
| [src/lib/adminExports.ts](../../src/lib/adminExports.ts) | 115 |
| [src/lib/adminUserAccounts.ts](../../src/lib/adminUserAccounts.ts) | 71 |
| [src/lib/database.types.ts](../../src/lib/database.types.ts) | 650 |
| [src/lib/debounce.ts](../../src/lib/debounce.ts) | 35 |
| [src/lib/packageTierRules.ts](../../src/lib/packageTierRules.ts) | 72 |
| [src/lib/rolePermissions.ts](../../src/lib/rolePermissions.ts) | 554 |
| [src/lib/supabase.ts](../../src/lib/supabase.ts) | 47 |

### src/main.tsx

| File | Lines / asset |
|---|---:|
| [src/main.tsx](../../src/main.tsx) | 30 |

### src/patientMain.tsx

| File | Lines / asset |
|---|---:|
| [src/patientMain.tsx](../../src/patientMain.tsx) | 35 |

### src/repositories

| File | Lines / asset |
|---|---:|
| [src/repositories/auditRepository.ts](../../src/repositories/auditRepository.ts) | 220 |
| [src/repositories/customerRepository.ts](../../src/repositories/customerRepository.ts) | 109 |
| [src/repositories/drugRepository.ts](../../src/repositories/drugRepository.ts) | 186 |
| [src/repositories/insuranceRepository.ts](../../src/repositories/insuranceRepository.ts) | 50 |
| [src/repositories/posRepository.ts](../../src/repositories/posRepository.ts) | 130 |
| [src/repositories/prescriptionRepository.ts](../../src/repositories/prescriptionRepository.ts) | 161 |
| [src/repositories/purchaseOrderRepository.ts](../../src/repositories/purchaseOrderRepository.ts) | 112 |
| [src/repositories/tenantRepository.ts](../../src/repositories/tenantRepository.ts) | 106 |

### src/services

| File | Lines / asset |
|---|---:|
| [src/services/adherenceRefillService.ts](../../src/services/adherenceRefillService.ts) | 111 |
| [src/services/adminControlPlaneService.ts](../../src/services/adminControlPlaneService.ts) | 908 |
| [src/services/adminGovernanceService.ts](../../src/services/adminGovernanceService.ts) | 180 |
| [src/services/adminMessagingService.ts](../../src/services/adminMessagingService.ts) | 223 |
| [src/services/adrReportingService.ts](../../src/services/adrReportingService.ts) | 129 |
| [src/services/advancedAnalyticsService.ts](../../src/services/advancedAnalyticsService.ts) | 362 |
| [src/services/advancedStockAndScanningService.ts](../../src/services/advancedStockAndScanningService.ts) | 826 |
| [src/services/aiService.ts](../../src/services/aiService.ts) | 188 |
| [src/services/analyticsWarehouseService.ts](../../src/services/analyticsWarehouseService.ts) | 176 |
| [src/services/assistivePrescriptionAIService.ts](../../src/services/assistivePrescriptionAIService.ts) | 530 |
| [src/services/auditLogger.ts](../../src/services/auditLogger.ts) | 23 |
| [src/services/authSession.ts](../../src/services/authSession.ts) | 108 |
| [src/services/backgroundQueueService.ts](../../src/services/backgroundQueueService.ts) | 323 |
| [src/services/backupDisasterRecoveryService.ts](../../src/services/backupDisasterRecoveryService.ts) | 441 |
| [src/services/batchManagementService.ts](../../src/services/batchManagementService.ts) | 793 |
| [src/services/cacheService.ts](../../src/services/cacheService.ts) | 244 |
| [src/services/capacityService.ts](../../src/services/capacityService.ts) | 302 |
| [src/services/clinicalEvaluationService.ts](../../src/services/clinicalEvaluationService.ts) | 762 |
| [src/services/collaboratorService.ts](../../src/services/collaboratorService.ts) | 323 |
| [src/services/controlledSubstanceService.ts](../../src/services/controlledSubstanceService.ts) | 860 |
| [src/services/csvExportPolicyService.ts](../../src/services/csvExportPolicyService.ts) | 247 |
| [src/services/customerSupportService.ts](../../src/services/customerSupportService.ts) | 683 |
| [src/services/dataPrivacyService.ts](../../src/services/dataPrivacyService.ts) | 408 |
| [src/services/deliveryLogisticsService.ts](../../src/services/deliveryLogisticsService.ts) | 155 |
| [src/services/disasterRecoveryService.ts](../../src/services/disasterRecoveryService.ts) | 473 |
| [src/services/dispensingRegisterService.ts](../../src/services/dispensingRegisterService.ts) | 214 |
| [src/services/electronicReceiptService.ts](../../src/services/electronicReceiptService.ts) | 351 |
| [src/services/exportJobService.ts](../../src/services/exportJobService.ts) | 236 |
| [src/services/exportService.ts](../../src/services/exportService.ts) | 160 |
| [src/services/feedbackService.ts](../../src/services/feedbackService.ts) | 145 |
| [src/services/fefoDispensingService.ts](../../src/services/fefoDispensingService.ts) | 453 |
| [src/services/fileService.ts](../../src/services/fileService.ts) | 129 |
| [src/services/financialAccountingService.ts](../../src/services/financialAccountingService.ts) | 645 |
| [src/services/formatters.ts](../../src/services/formatters.ts) | 123 |
| [src/services/genericEquivalenceService.ts](../../src/services/genericEquivalenceService.ts) | 327 |
| [src/services/healthEducationService.ts](../../src/services/healthEducationService.ts) | 114 |
| [src/services/invoiceMatchingService.ts](../../src/services/invoiceMatchingService.ts) | 1106 |
| [src/services/medicineKnowledgeBaseService.ts](../../src/services/medicineKnowledgeBaseService.ts) | 734 |
| [src/services/medicineRecallService.ts](../../src/services/medicineRecallService.ts) | 605 |
| [src/services/medicineSafetyService.ts](../../src/services/medicineSafetyService.ts) | 777 |
| [src/services/multiTenantService.ts](../../src/services/multiTenantService.ts) | 446 |
| [src/services/ndaComplianceService.ts](../../src/services/ndaComplianceService.ts) | 166 |
| [src/services/ndaRegistryService.ts](../../src/services/ndaRegistryService.ts) | 441 |
| [src/services/notificationCenterService.ts](../../src/services/notificationCenterService.ts) | 535 |
| [src/services/notificationService.ts](../../src/services/notificationService.ts) | 253 |
| [src/services/patientAuthService.ts](../../src/services/patientAuthService.ts) | 283 |
| [src/services/patientMedicationTimelineService.ts](../../src/services/patientMedicationTimelineService.ts) | 256 |
| [src/services/paymentOrchestrationService.ts](../../src/services/paymentOrchestrationService.ts) | 639 |
| [src/services/pharmacistInterventionService.ts](../../src/services/pharmacistInterventionService.ts) | 622 |
| [src/services/pharmacistVerificationService.ts](../../src/services/pharmacistVerificationService.ts) | 91 |
| [src/services/pharmacyDiscoveryService.ts](../../src/services/pharmacyDiscoveryService.ts) | 368 |
| [src/services/pharmacyOwnerService.ts](../../src/services/pharmacyOwnerService.ts) | 171 |
| [src/services/pharmacyRegistrationService.ts](../../src/services/pharmacyRegistrationService.ts) | 393 |
| [src/services/pharmacyServicesCatalogueService.ts](../../src/services/pharmacyServicesCatalogueService.ts) | 576 |
| [src/services/physicalQueueService.ts](../../src/services/physicalQueueService.ts) | 491 |
| [src/services/planEnforcementService.ts](../../src/services/planEnforcementService.ts) | 265 |
| [src/services/posDispensingService.ts](../../src/services/posDispensingService.ts) | 628 |
| [src/services/prescriptionLifecycleService.ts](../../src/services/prescriptionLifecycleService.ts) | 511 |
| [src/services/prescriptionOcrService.ts](../../src/services/prescriptionOcrService.ts) | 156 |
| [src/services/prescriptionSubstitutionService.ts](../../src/services/prescriptionSubstitutionService.ts) | 252 |
| [src/services/procureToPayService.ts](../../src/services/procureToPayService.ts) | 1525 |
| [src/services/quantumAuthService.ts](../../src/services/quantumAuthService.ts) | 177 |
| [src/services/refillEligibilityService.ts](../../src/services/refillEligibilityService.ts) | 618 |
| [src/services/returnsManagementService.ts](../../src/services/returnsManagementService.ts) | 416 |
| [src/services/safetyInvariantService.ts](../../src/services/safetyInvariantService.ts) | 340 |
| [src/services/searchEngineService.ts](../../src/services/searchEngineService.ts) | 193 |
| [src/services/securityHardeningService.ts](../../src/services/securityHardeningService.ts) | 493 |
| [src/services/stockReconciliationService.ts](../../src/services/stockReconciliationService.ts) | 656 |
| [src/services/storageAndTransferService.ts](../../src/services/storageAndTransferService.ts) | 481 |
| [src/services/subscriptionAccountingService.ts](../../src/services/subscriptionAccountingService.ts) | 463 |
| [src/services/supplierMarketplaceService.ts](../../src/services/supplierMarketplaceService.ts) | 177 |
| [src/services/syncBridge.ts](../../src/services/syncBridge.ts) | 255 |
| [src/services/teleconsultationService.ts](../../src/services/teleconsultationService.ts) | 129 |
| [src/services/telemetryService.ts](../../src/services/telemetryService.ts) | 97 |

### src/types.ts

| File | Lines / asset |
|---|---:|
| [src/types.ts](../../src/types.ts) | 668 |

### src/types

| File | Lines / asset |
|---|---:|
| [src/types/backupDrTypes.ts](../../src/types/backupDrTypes.ts) | 137 |
| [src/types/privacyTypes.ts](../../src/types/privacyTypes.ts) | 95 |
| [src/types/securityTypes.ts](../../src/types/securityTypes.ts) | 98 |
| [src/types/storageAndTransferTypes.ts](../../src/types/storageAndTransferTypes.ts) | 121 |
| [src/types/substitutionTypes.ts](../../src/types/substitutionTypes.ts) | 90 |
| [src/types/v2Types.ts](../../src/types/v2Types.ts) | 2028 |

### src/vite-env.d.ts

| File | Lines / asset |
|---|---:|
| [src/vite-env.d.ts](../../src/vite-env.d.ts) | 17 |

### supabase/migrations

| File | Lines / asset |
|---|---:|
| [supabase/migrations/001_initial_schema.sql](../../supabase/migrations/001_initial_schema.sql) | 391 |
| [supabase/migrations/002_rls_policies.sql](../../supabase/migrations/002_rls_policies.sql) | 223 |
| [supabase/migrations/003_seed_data.sql](../../supabase/migrations/003_seed_data.sql) | 134 |
| [supabase/migrations/004_enterprise_schema_and_export_permissions.sql](../../supabase/migrations/004_enterprise_schema_and_export_permissions.sql) | 237 |
| [supabase/migrations/005_performance_optimization_indexes.sql](../../supabase/migrations/005_performance_optimization_indexes.sql) | 114 |
| [supabase/migrations/006_governance_compliance_capacity.sql](../../supabase/migrations/006_governance_compliance_capacity.sql) | 160 |
| [supabase/migrations/007_subscription_payment_accounting.sql](../../supabase/migrations/007_subscription_payment_accounting.sql) | 777 |
| [supabase/migrations/008_patient_portal_and_ai_triage.sql](../../supabase/migrations/008_patient_portal_and_ai_triage.sql) | 309 |
| [supabase/migrations/009_prescription_lifecycle_and_partial_dispensing.sql](../../supabase/migrations/009_prescription_lifecycle_and_partial_dispensing.sql) | 211 |
| [supabase/migrations/010_deep_medicine_master_data_products_formulations_packages.sql](../../supabase/migrations/010_deep_medicine_master_data_products_formulations_packages.sql) | 150 |
| [supabase/migrations/011_advanced_batch_management_and_recall_governance.sql](../../supabase/migrations/011_advanced_batch_management_and_recall_governance.sql) | 175 |
| [supabase/migrations/012_stock_adjustment_and_physical_stocktake.sql](../../supabase/migrations/012_stock_adjustment_and_physical_stocktake.sql) | 187 |
| [supabase/migrations/013_medicine_returns_management.sql](../../supabase/migrations/013_medicine_returns_management.sql) | 154 |
| [supabase/migrations/014_medicine_recall_incident_command.sql](../../supabase/migrations/014_medicine_recall_incident_command.sql) | 156 |
| [supabase/migrations/015_controlled_substances_and_safe_reconciliation.sql](../../supabase/migrations/015_controlled_substances_and_safe_reconciliation.sql) | 201 |
| [supabase/migrations/016_patient_medication_profile_and_clinical_interaction_engine.sql](../../supabase/migrations/016_patient_medication_profile_and_clinical_interaction_engine.sql) | 140 |
| [supabase/migrations/017_pharmacist_clinical_intervention_recording.sql](../../supabase/migrations/017_pharmacist_clinical_intervention_recording.sql) | 153 |
| [supabase/migrations/018_procure_to_pay_workflow.sql](../../supabase/migrations/018_procure_to_pay_workflow.sql) | 361 |
| [supabase/migrations/019_pos_dispensing_transactions_and_inventory_integration.sql](../../supabase/migrations/019_pos_dispensing_transactions_and_inventory_integration.sql) | 183 |
| [supabase/migrations/020_financial_accounting_controls_and_profitability.sql](../../supabase/migrations/020_financial_accounting_controls_and_profitability.sql) | 209 |
| [supabase/migrations/021_three_way_invoice_matching_engine.sql](../../supabase/migrations/021_three_way_invoice_matching_engine.sql) | 276 |
| [supabase/migrations/022_backup_and_disaster_recovery_engine.sql](../../supabase/migrations/022_backup_and_disaster_recovery_engine.sql) | 500 |
| [supabase/migrations/023_enterprise_security_hardening_and_mfa.sql](../../supabase/migrations/023_enterprise_security_hardening_and_mfa.sql) | 333 |
| [supabase/migrations/024_patient_consent_and_phi_privacy_governance.sql](../../supabase/migrations/024_patient_consent_and_phi_privacy_governance.sql) | 308 |
| [supabase/migrations/025_multi_location_storage_and_stock_transfers.sql](../../supabase/migrations/025_multi_location_storage_and_stock_transfers.sql) | 374 |
| [supabase/migrations/026_prescription_substitution_and_interchange.sql](../../supabase/migrations/026_prescription_substitution_and_interchange.sql) | 253 |
| [supabase/migrations/027_refill_eligibility_and_depletion_engine.sql](../../supabase/migrations/027_refill_eligibility_and_depletion_engine.sql) | 156 |
| [supabase/migrations/028_pharmacy_operational_availability_and_schedules.sql](../../supabase/migrations/028_pharmacy_operational_availability_and_schedules.sql) | 115 |
| [supabase/migrations/029_pharmacy_service_catalogue.sql](../../supabase/migrations/029_pharmacy_service_catalogue.sql) | 105 |
| [supabase/migrations/030_customer_support_and_complaints.sql](../../supabase/migrations/030_customer_support_and_complaints.sql) | 254 |
| [supabase/migrations/031_patient_and_staff_notification_inbox.sql](../../supabase/migrations/031_patient_and_staff_notification_inbox.sql) | 271 |
| [supabase/migrations/032_advanced_scanning_reservations_waitlist_and_forecasting.sql](../../supabase/migrations/032_advanced_scanning_reservations_waitlist_and_forecasting.sql) | 255 |
| [supabase/migrations/033_advanced_pharmacy_inventory_and_clinical_analytics.sql](../../supabase/migrations/033_advanced_pharmacy_inventory_and_clinical_analytics.sql) | 131 |
| [supabase/migrations/034_assistive_ai_ocr_prescription_engine.sql](../../supabase/migrations/034_assistive_ai_ocr_prescription_engine.sql) | 256 |
| [supabase/migrations/035_structured_medicine_knowledge_base_and_clinical_decision_engine.sql](../../supabase/migrations/035_structured_medicine_knowledge_base_and_clinical_decision_engine.sql) | 270 |
| [supabase/migrations/036_physical_pharmacy_appointment_and_smart_queue.sql](../../supabase/migrations/036_physical_pharmacy_appointment_and_smart_queue.sql) | 194 |
| [supabase/migrations/037_electronic_digital_receipts_and_invoices.sql](../../supabase/migrations/037_electronic_digital_receipts_and_invoices.sql) | 184 |
| [supabase/migrations/038_certified_pharmacy_entities_and_owner_role_access.sql](../../supabase/migrations/038_certified_pharmacy_entities_and_owner_role_access.sql) | 474 |
| [supabase/migrations/039_medicine_card_visuals_and_highlights.sql](../../supabase/migrations/039_medicine_card_visuals_and_highlights.sql) | 122 |
| [supabase/migrations/040_backfill_users_from_auth.sql](../../supabase/migrations/040_backfill_users_from_auth.sql) | 38 |
| [supabase/migrations/041_fix_auth_user_trigger_and_sync.sql](../../supabase/migrations/041_fix_auth_user_trigger_and_sync.sql) | 217 |
