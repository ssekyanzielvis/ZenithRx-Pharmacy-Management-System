# Phase 7 UX audit

2026-11-18. Dedicated branch `development/phase7-design-system`. This inventory covers every source component, with focused implementation review of navigation, dashboards, POS, medicine inventory, batch receiving/reconciliation/procurement, clinical review, patient requests and patient self-service. Static counts identify review candidates; they are not proof that each legacy component is accessible or operational.

## Cross-product findings

| Finding | Evidence / implication | Phase 7 response |
| --- | --- | --- |
| Confirmed: many task links are irrelevant to the active role | Sidebar categories originally rendered denied tasks as clickable locked items; dashboard navigation had no explicit task priority | Filter by the existing permission function, add task search and role priorities; retain backend guards |
| Confirmed: foundation tokens exist but shared controls are sparse | Shared UI initially had badge, stat, medicine card, theme toggle and error boundary; newer workflows use unrelated inline styles | Shared semantic foundations, control/feedback/dialog/table primitives and common patient/pharmacy styles |
| Confirmed: seven POS/inventory overlays lack dialog semantics and focus containment | Fixed div overlays in checkout receipts, reversals, prescription loading, medicine editing/adjustment/import | Native dialog, named heading, inert background, Escape cancellation and focus return |
| Confirmed: visible field labels are sometimes not programmatically associated | Customer name/phone and numerous stock form labels are siblings without for/id | Explicit accessible names and association corrections; browser named-control checks |
| Confirmed: rigid page gutters waste mobile width | Authenticated main used centimetre-based minimum padding | Responsive spacing token |
| Confirmed: service error can coexist with perpetual loading text | Stock workspace used missing-data state as loading even after fetch rejection | Explicit unavailable state and safe reload |
| Confirmed: reversal copy contradicted the stock policy | POS void description promised active returned stock | Explain quarantine and reviewed return without changing ledger behavior |
| Confirmed: reduced motion and focus need one product-wide rule | Bespoke animation and focus utility styles across modules | Visible focus, reduced-motion and forced-color foundation rules |
| Verification required: complete WCAG 2.2 AA conformance | Automated checks sample representative component states, not every configuration or assistive technology | Report tested boundaries and manual review gates; do not claim certification |
| Verification required: unused/legacy module behavior | Older specialist consoles remain in the repository | Inventory retained; styling does not certify backend completion or revive mocks |

## Workflow review

- Platform administrator: tenant registry, incidents and clinical credential review are prioritized; no pharmacy privilege is added.
- Pharmacy owner: business overview, checkout, inventory, reporting and staff actions stay permission-filtered.
- Pharmacist: prescription review, patient requests, dispensing register and inventory retain clinical attestation and stock checks.
- Cashier: checkout first; patient information and restricted modules remain governed by existing authorization.
- Inventory / procurement: batch receiving, supplier references, transfers and reconciliation retain auditable drafts, revision checks and explicit commit actions. Procurement is a task within existing granted roles; no new security role is invented.
- Finance: accounting, invoice matching, reports and claims shortcuts; refunds/voids continue through verified backend actions.
- Patient: shared colors, readable medicine cards, mobile navigation, consent and private records; request submission remains distinct from payment or stock reservation.

## Complete component inventory

Inputs counts and fixed overlays are static heuristics. Active routes are listed separately below; this inventory includes inactive legacy components to avoid implying that every source file is a live feature.

| Component | Area | Native form controls | Fixed overlay candidates |
| --- | --- | ---: | ---: |
| [AdherenceRefillTracker](../../src/components/AdherenceRefillTracker.tsx) | Pharmacy / shared | 1 | 0 |
| [AdminAccessMatrix](../../src/components/admin/AdminAccessMatrix.tsx) | Platform administration | 0 | 0 |
| [AdminDualControl](../../src/components/admin/AdminDualControl.tsx) | Platform administration | 3 | 1 |
| [AdminExecutiveCockpit](../../src/components/admin/AdminExecutiveCockpit.tsx) | Platform administration | 0 | 0 |
| [AdminHealthEducationCMS](../../src/components/admin/AdminHealthEducationCMS.tsx) | Platform administration | 6 | 1 |
| [AdminIncidentResponse](../../src/components/admin/AdminIncidentResponse.tsx) | Platform administration | 0 | 0 |
| [AdminMedicineSafetyCatalogue](../../src/components/admin/AdminMedicineSafetyCatalogue.tsx) | Platform administration | 4 | 1 |
| [AdminMessagingHub](../../src/components/admin/AdminMessagingHub.tsx) | Platform administration | 8 | 1 |
| [AdminPharmacistVerification](../../src/components/admin/AdminPharmacistVerification.tsx) | Platform administration | 0 | 0 |
| [AdminPoliciesPanel](../../src/components/admin/AdminPoliciesPanel.tsx) | Platform administration | 6 | 0 |
| [AdminPrescriptionOCRQueue](../../src/components/admin/AdminPrescriptionOCRQueue.tsx) | Platform administration | 0 | 0 |
| [AssistivePrescriptionAIDesk](../../src/components/admin/AssistivePrescriptionAIDesk.tsx) | Platform administration | 8 | 1 |
| [CapacityMonitorPanel](../../src/components/admin/CapacityMonitorPanel.tsx) | Platform administration | 6 | 1 |
| [FiscalReceiptModal](../../src/components/admin/FiscalReceiptModal.tsx) | Platform administration | 0 | 1 |
| [InviteCollaboratorPage](../../src/components/admin/InviteCollaboratorPage.tsx) | Platform administration | 8 | 0 |
| [PharmacyRegistryPanel](../../src/components/admin/PharmacyRegistryPanel.tsx) | Platform administration | 2 | 0 |
| [QuantumAdminGate](../../src/components/admin/QuantumAdminGate.tsx) | Platform administration | 0 | 0 |
| [QuantumEngineeringWorkbench](../../src/components/admin/QuantumEngineeringWorkbench.tsx) | Platform administration | 0 | 0 |
| [SubscriptionPaymentModal](../../src/components/admin/SubscriptionPaymentModal.tsx) | Platform administration | 2 | 1 |
| [SubscriptionRevenueLedger](../../src/components/admin/SubscriptionRevenueLedger.tsx) | Platform administration | 2 | 0 |
| [AdminControlPlane](../../src/components/AdminControlPlane.tsx) | Pharmacy / shared | 22 | 4 |
| [AdminPackages](../../src/components/AdminPackages.tsx) | Pharmacy / shared | 25 | 0 |
| [AdrReportingModule](../../src/components/AdrReportingModule.tsx) | Pharmacy / shared | 10 | 1 |
| [AICounselingModal](../../src/components/AICounselingModal.tsx) | Pharmacy / shared | 3 | 1 |
| [AuditLogViewer](../../src/components/AuditLogViewer.tsx) | Pharmacy / shared | 2 | 1 |
| [AcceptCollaboratorInvitePage](../../src/components/auth/AcceptCollaboratorInvitePage.tsx) | Authentication | 4 | 0 |
| [AdminLoginPage](../../src/components/auth/AdminLoginPage.tsx) | Authentication | 3 | 1 |
| [EmailVerificationScreen](../../src/components/auth/EmailVerificationScreen.tsx) | Authentication | 1 | 0 |
| [LoginPage](../../src/components/auth/LoginPage.tsx) | Authentication | 6 | 1 |
| [RegisterPharmacyPage](../../src/components/auth/RegisterPharmacyPage.tsx) | Authentication | 16 | 0 |
| [SignUpPage](../../src/components/auth/SignUpPage.tsx) | Authentication | 0 | 0 |
| [SubscriptionCheckoutModal](../../src/components/auth/SubscriptionCheckoutModal.tsx) | Authentication | 6 | 2 |
| [SubscriptionPage](../../src/components/auth/SubscriptionPage.tsx) | Authentication | 0 | 0 |
| [AutomatedReordering](../../src/components/AutomatedReordering.tsx) | Pharmacy / shared | 1 | 0 |
| [BackupDisasterRecoveryConsole](../../src/components/BackupDisasterRecoveryConsole.tsx) | Pharmacy / shared | 2 | 1 |
| [BarcodeScannerModal](../../src/components/BarcodeScannerModal.tsx) | Pharmacy / shared | 1 | 1 |
| [BatchManagementConsole](../../src/components/BatchManagementConsole.tsx) | Pharmacy / shared | 25 | 4 |
| [CashUpModal](../../src/components/CashUpModal.tsx) | Pharmacy / shared | 4 | 1 |
| [ClinicalPrescriptionReview](../../src/components/ClinicalPrescriptionReview.tsx) | Pharmacy / shared | 5 | 0 |
| [CollaboratorManagement](../../src/components/CollaboratorManagement.tsx) | Pharmacy / shared | 11 | 1 |
| [CustomerProfiles](../../src/components/CustomerProfiles.tsx) | Pharmacy / shared | 16 | 2 |
| [CustomerSupportDeskConsole](../../src/components/CustomerSupportDeskConsole.tsx) | Pharmacy / shared | 10 | 1 |
| [DataPrivacyConsole](../../src/components/DataPrivacyConsole.tsx) | Pharmacy / shared | 0 | 0 |
| [DeliveryLogisticsModule](../../src/components/DeliveryLogisticsModule.tsx) | Pharmacy / shared | 9 | 2 |
| [DigitalReceiptModal](../../src/components/DigitalReceiptModal.tsx) | Pharmacy / shared | 0 | 1 |
| [DispensingRegister](../../src/components/DispensingRegister.tsx) | Pharmacy / shared | 30 | 4 |
| [ExpiryAlerts](../../src/components/ExpiryAlerts.tsx) | Pharmacy / shared | 1 | 0 |
| [ExportArchiveModal](../../src/components/ExportArchiveModal.tsx) | Pharmacy / shared | 0 | 1 |
| [FefoBatchSelector](../../src/components/FefoBatchSelector.tsx) | Pharmacy / shared | 2 | 1 |
| [FinancialAccountingConsole](../../src/components/FinancialAccountingConsole.tsx) | Pharmacy / shared | 4 | 0 |
| [FinancialReconciliationView](../../src/components/FinancialReconciliationView.tsx) | Pharmacy / shared | 5 | 1 |
| [GenericSubstitutionFinderModal](../../src/components/GenericSubstitutionFinderModal.tsx) | Pharmacy / shared | 5 | 1 |
| [Header](../../src/components/Header.tsx) | Pharmacy / shared | 0 | 0 |
| [InsuranceSchemes](../../src/components/InsuranceSchemes.tsx) | Pharmacy / shared | 17 | 2 |
| [InvoiceReconciliationConsole](../../src/components/InvoiceReconciliationConsole.tsx) | Pharmacy / shared | 4 | 0 |
| [LandingPage](../../src/components/LandingPage.tsx) | Pharmacy / shared | 0 | 2 |
| [MainRoleDashboard](../../src/components/MainRoleDashboard.tsx) | Pharmacy / shared | 0 | 0 |
| [MedicineCard](../../src/components/MedicineCard.tsx) | Pharmacy / shared | 0 | 0 |
| [MedicineKnowledgeBaseConsole](../../src/components/MedicineKnowledgeBaseConsole.tsx) | Pharmacy / shared | 3 | 0 |
| [MedicineRecallConsole](../../src/components/MedicineRecallConsole.tsx) | Pharmacy / shared | 7 | 2 |
| [MultiTenantDashboard](../../src/components/MultiTenantDashboard.tsx) | Pharmacy / shared | 0 | 0 |
| [NdaRegistryViewer](../../src/components/NdaRegistryViewer.tsx) | Pharmacy / shared | 4 | 0 |
| [NotificationCenterConsole](../../src/components/NotificationCenterConsole.tsx) | Pharmacy / shared | 13 | 1 |
| [PharmacyOwnerDashboard](../../src/components/owner/PharmacyOwnerDashboard.tsx) | Owner | 7 | 1 |
| [PharmacyServiceCatalogueConsole](../../src/components/owner/PharmacyServiceCatalogueConsole.tsx) | Owner | 17 | 2 |
| [PatientAICopilot](../../src/components/patient/PatientAICopilot.tsx) | Patient | 1 | 1 |
| [PatientAICopilotPage](../../src/components/patient/PatientAICopilotPage.tsx) | Patient | 1 | 0 |
| [PatientAuthModal](../../src/components/patient/PatientAuthModal.tsx) | Patient | 0 | 1 |
| [PatientAuthPage](../../src/components/patient/PatientAuthPage.tsx) | Patient | 12 | 0 |
| [PatientBranchesPage](../../src/components/patient/PatientBranchesPage.tsx) | Patient | 1 | 0 |
| [PatientCartPage](../../src/components/patient/PatientCartPage.tsx) | Patient | 4 | 0 |
| [PatientHealthPassportPage](../../src/components/patient/PatientHealthPassportPage.tsx) | Patient | 0 | 1 |
| [PatientLandingPage](../../src/components/patient/PatientLandingPage.tsx) | Patient | 3 | 2 |
| [PatientMedicineDetailPage](../../src/components/patient/PatientMedicineDetailPage.tsx) | Patient | 2 | 0 |
| [PatientNotificationCenter](../../src/components/patient/PatientNotificationCenter.tsx) | Patient | 2 | 0 |
| [PatientPortal](../../src/components/patient/PatientPortal.tsx) | Patient | 0 | 0 |
| [PatientProfilePage](../../src/components/patient/PatientProfilePage.tsx) | Patient | 7 | 1 |
| [PatientSidebar](../../src/components/patient/PatientSidebar.tsx) | Patient | 0 | 2 |
| [PatientSupportHub](../../src/components/patient/PatientSupportHub.tsx) | Patient | 7 | 1 |
| [PatientWorkspace](../../src/components/patient/PatientWorkspace.tsx) | Patient | 16 | 0 |
| [PatientClinicalProfileInspector](../../src/components/PatientClinicalProfileInspector.tsx) | Pharmacy / shared | 1 | 1 |
| [PatientMedicationTimeline](../../src/components/PatientMedicationTimeline.tsx) | Pharmacy / shared | 3 | 0 |
| [PatientOnlineOrdersQueue](../../src/components/PatientOnlineOrdersQueue.tsx) | Pharmacy / shared | 5 | 0 |
| [PaymentOrchestratorModal](../../src/components/PaymentOrchestratorModal.tsx) | Pharmacy / shared | 2 | 1 |
| [PharmacistInterventionConsole](../../src/components/PharmacistInterventionConsole.tsx) | Pharmacy / shared | 20 | 2 |
| [PharmacyAnalyticsSuite](../../src/components/PharmacyAnalyticsSuite.tsx) | Pharmacy / shared | 0 | 0 |
| [PharmacyFeedbackModal](../../src/components/PharmacyFeedbackModal.tsx) | Pharmacy / shared | 6 | 1 |
| [PhysicalPharmacyQueueConsole](../../src/components/PhysicalPharmacyQueueConsole.tsx) | Pharmacy / shared | 6 | 0 |
| [PlanEnforcementGuard](../../src/components/PlanEnforcementGuard.tsx) | Pharmacy / shared | 0 | 0 |
| [PointOfSale](../../src/components/PointOfSale.tsx) | Pharmacy / shared | 15 | 0 |
| [PosPaymentPanel](../../src/components/PosPaymentPanel.tsx) | Pharmacy / shared | 1 | 0 |
| [PrescriptionProcessing](../../src/components/PrescriptionProcessing.tsx) | Pharmacy / shared | 26 | 4 |
| [PrescriptionSubstitutionConsole](../../src/components/PrescriptionSubstitutionConsole.tsx) | Pharmacy / shared | 19 | 0 |
| [ProcureToPayConsole](../../src/components/ProcureToPayConsole.tsx) | Pharmacy / shared | 36 | 8 |
| [PromoBannerView](../../src/components/PromoBannerView.tsx) | Pharmacy / shared | 0 | 2 |
| [QueueCacheControlPanel](../../src/components/QueueCacheControlPanel.tsx) | Pharmacy / shared | 0 | 0 |
| [RefillEligibilityConsole](../../src/components/RefillEligibilityConsole.tsx) | Pharmacy / shared | 13 | 3 |
| [ReturnsManagementConsole](../../src/components/ReturnsManagementConsole.tsx) | Pharmacy / shared | 23 | 3 |
| [RoleAccessGuard](../../src/components/RoleAccessGuard.tsx) | Pharmacy / shared | 0 | 0 |
| [SalesReports](../../src/components/SalesReports.tsx) | Pharmacy / shared | 1 | 0 |
| [SecurityComplianceCentre](../../src/components/SecurityComplianceCentre.tsx) | Pharmacy / shared | 0 | 0 |
| [SecurityHardeningConsole](../../src/components/SecurityHardeningConsole.tsx) | Pharmacy / shared | 2 | 1 |
| [Sidebar](../../src/components/Sidebar.tsx) | Pharmacy / shared | 1 | 1 |
| [StockControlWorkspace](../../src/components/StockControlWorkspace.tsx) | Pharmacy / shared | 26 | 0 |
| [StockForecastingAndReservationsConsole](../../src/components/StockForecastingAndReservationsConsole.tsx) | Pharmacy / shared | 4 | 0 |
| [StockInventory](../../src/components/StockInventory.tsx) | Pharmacy / shared | 19 | 0 |
| [StockReconciliationConsole](../../src/components/StockReconciliationConsole.tsx) | Pharmacy / shared | 18 | 4 |
| [StorageAndTransferConsole](../../src/components/StorageAndTransferConsole.tsx) | Pharmacy / shared | 12 | 3 |
| [SupplierManagement](../../src/components/SupplierManagement.tsx) | Pharmacy / shared | 5 | 1 |
| [SystemHealthDashboard](../../src/components/SystemHealthDashboard.tsx) | Pharmacy / shared | 0 | 0 |
| [SystemNotificationBell](../../src/components/SystemNotificationBell.tsx) | Pharmacy / shared | 0 | 0 |
| [TeleconsultationHub](../../src/components/TeleconsultationHub.tsx) | Pharmacy / shared | 8 | 2 |
| [Badge](../../src/components/ui/Badge.tsx) | Shared UI | 0 | 0 |
| [DesignSystem](../../src/components/ui/DesignSystem.tsx) | Shared UI | 0 | 0 |
| [ErrorBoundary](../../src/components/ui/ErrorBoundary.tsx) | Shared UI | 0 | 0 |
| [MedicineCard](../../src/components/ui/MedicineCard.tsx) | Shared UI | 0 | 1 |
| [StatCard](../../src/components/ui/StatCard.tsx) | Shared UI | 0 | 0 |
| [ThemeToggle](../../src/components/ui/ThemeToggle.tsx) | Shared UI | 1 | 0 |

## Application route / module inventory

- `adminAdherenceRefill`
- `adminBilling`
- `adminCapacity`
- `adminConsultation`
- `adminControlPlane`
- `adminDelegated`
- `adminDualControl`
- `adminExecutive`
- `adminIncidents`
- `adminInviteCollaborator`
- `adminMatrix`
- `adminMessagingHub`
- `adminNotifications`
- `adminOrdersDelivery`
- `adminPharmacyRegistry`
- `adminPolicies`
- `adminQuantumWorkbench`
- `adminRegister`
- `adminRevenueLedger`
- `adminUsers`
- `adrReporting`
- `audit`
- `backupDisasterRecovery`
- `batchManagement`
- `collaborators`
- `customerSupport`
- `customers`
- `dataPrivacy`
- `dispensingRegister`
- `expiry`
- `financialAccounting`
- `insurance`
- `inventory`
- `invoiceReconciliation`
- `medicineRecall`
- `onlineOrders`
- `overview`
- `ownerDashboard`
- `pharmacistInterventions`
- `pharmacyServices`
- `pos`
- `prescriptionSubstitutions`
- `prescriptions`
- `procureToPay`
- `reordering`
- `reports`
- `returnsManagement`
- `securityHardening`
- `stockReconciliation`
- `storageAndTransfers`
- `supplierManagement`

## Final shell findings

Confirmed: authenticated overview rendered the public header branch, the online badge claimed unverified connectivity, and staff notices seeded fabricated capacity/compliance events. Phase 7 corrects the header condition, replaces the badge with a workspace label, and filters known seed notice IDs without clearing other saved records. Device notices are explicitly named; their existing local persistence is not authoritative delivery. Header viewport/axe checks and seed-preservation regression test pass. Remaining suspected issues in legacy notification delivery require runtime verification before delivery guarantees are made.
