# Phase 2 service persistence inventory

This is a reproducible source inventory, not a claim that every match is a defect. Storage calls and mutable collections are confirmed source facts. Whether a cache is authoritative, tenant-safe, or a pure reference catalogue requires its call path to be reviewed. Empty or seed-free arrays alone do not prove durability. Line numbers refer to this working tree.

77 service files inspected.

| Service | Browser storage lines | Mutable collection lines | Seed/simulation matches |
|---|---|---|---|
| [adherenceRefillService.ts](../../src/services/adherenceRefillService.ts) | 77, 79, 101 | — | 13, 79, 80, 85 |
| [adminControlPlaneService.ts](../../src/services/adminControlPlaneService.ts) | — | 264, 291 | 235, 264, 266, 291 |
| [adminGovernanceService.ts](../../src/services/adminGovernanceService.ts) | 63, 65, 87, 120, 130, 132, 150, 159, 161, 174 | — | 12, 40, 49, 65, 66, 70, 132, 133, 137, 161, 162, 166 |
| [adminMessagingService.ts](../../src/services/adminMessagingService.ts) | 77, 88 | 119 | 7, 82, 83 |
| [adrReportingService.ts](../../src/services/adrReportingService.ts) | 75, 77, 102, 123 | — | 10, 77, 78, 83 |
| [advancedAnalyticsService.ts](../../src/services/advancedAnalyticsService.ts) | — | — | — |
| [advancedStockAndScanningService.ts](../../src/services/advancedStockAndScanningService.ts) | 281, 291 | — | 123, 169, 204, 536, 614, 637, 649, 673, 718, 741, 774 |
| [aiService.ts](../../src/services/aiService.ts) | — | — | — |
| [analyticsWarehouseService.ts](../../src/services/analyticsWarehouseService.ts) | — | — | — |
| [assistivePrescriptionAIService.ts](../../src/services/assistivePrescriptionAIService.ts) | 406, 408, 482, 509, 511, 522 | 448 | 143, 408, 409, 414 |
| [auditLogger.ts](../../src/services/auditLogger.ts) | — | — | — |
| [authSession.ts](../../src/services/authSession.ts) | 22, 51 | — | — |
| [backgroundQueueService.ts](../../src/services/backgroundQueueService.ts) | — | 95, 96, 101 | — |
| [backupDisasterRecoveryService.ts](../../src/services/backupDisasterRecoveryService.ts) | — | — | 13, 14, 37, 109, 130, 189, 261, 264, 278, 281, 295, 298, 312, 315, 329, 332, 417 |
| [batchManagementService.ts](../../src/services/batchManagementService.ts) | — | 24, 25, 26 | 1, 17, 19, 21, 24, 25, 26 |
| [cacheService.ts](../../src/services/cacheService.ts) | — | 60 | — |
| [capacityService.ts](../../src/services/capacityService.ts) | 71, 88, 96, 106 | 211 | — |
| [clinicalEvaluationService.ts](../../src/services/clinicalEvaluationService.ts) | 319, 321, 362, 750, 753 | — | 21, 321, 322, 327 |
| [collaboratorService.ts](../../src/services/collaboratorService.ts) | — | — | — |
| [controlledSubstanceService.ts](../../src/services/controlledSubstanceService.ts) | 407, 409, 425, 427, 493, 557, 568, 570, 673, 705 | — | 21, 158, 297, 409, 410, 414, 427, 428, 433, 570, 571, 576 |
| [csvExportPolicyService.ts](../../src/services/csvExportPolicyService.ts) | — | 144 | — |
| [customerSupportService.ts](../../src/services/customerSupportService.ts) | 330, 342 | — | 169, 337 |
| [dataPrivacyService.ts](../../src/services/dataPrivacyService.ts) | — | — | 12, 93, 161, 229, 255, 258, 301, 304, 384, 387, 401, 404 |
| [deliveryLogisticsService.ts](../../src/services/deliveryLogisticsService.ts) | — | — | — |
| [disasterRecoveryService.ts](../../src/services/disasterRecoveryService.ts) | — | 289, 290, 291 | 81, 129, 154, 289, 290, 291, 362, 387 |
| [dispensingRegisterService.ts](../../src/services/dispensingRegisterService.ts) | 113, 115, 141 | — | 10, 115, 116, 121 |
| [durableOperations.ts](../../src/services/durableOperations.ts) | — | — | — |
| [electronicReceiptService.ts](../../src/services/electronicReceiptService.ts) | — | — | — |
| [exportJobService.ts](../../src/services/exportJobService.ts) | — | — | 57, 114, 158, 159, 164, 165, 213, 228 |
| [exportService.ts](../../src/services/exportService.ts) | — | — | — |
| [feedbackService.ts](../../src/services/feedbackService.ts) | 60, 72 | — | 4, 67 |
| [fefoDispensingService.ts](../../src/services/fefoDispensingService.ts) | — | 79 | — |
| [fileService.ts](../../src/services/fileService.ts) | — | — | — |
| [financialAccountingService.ts](../../src/services/financialAccountingService.ts) | — | 67, 193, 233 | 23, 67, 70, 193, 196, 233, 495 |
| [formatters.ts](../../src/services/formatters.ts) | — | — | — |
| [genericEquivalenceService.ts](../../src/services/genericEquivalenceService.ts) | — | — | — |
| [healthEducationService.ts](../../src/services/healthEducationService.ts) | 84, 86, 108 | — | 11, 86, 87, 92 |
| [invoiceMatchingService.ts](../../src/services/invoiceMatchingService.ts) | — | 48, 49, 50, 139, 144, 150, 151, 162, 163 | — |
| [medicineKnowledgeBaseService.ts](../../src/services/medicineKnowledgeBaseService.ts) | 569, 571, 716, 718, 728 | — | 117, 571, 572, 577 |
| [medicineRecallService.ts](../../src/services/medicineRecallService.ts) | — | 19 | 1, 16, 19 |
| [medicineSafetyService.ts](../../src/services/medicineSafetyService.ts) | 621, 656 | 617, 618 | 28, 627, 645, 648 |
| [multiTenantService.ts](../../src/services/multiTenantService.ts) | — | — | 24, 419 |
| [ndaComplianceService.ts](../../src/services/ndaComplianceService.ts) | 56, 67, 146, 153 | — | 9, 61, 62 |
| [ndaRegistryService.ts](../../src/services/ndaRegistryService.ts) | — | 437 | 21 |
| [notificationCenterService.ts](../../src/services/notificationCenterService.ts) | 334, 346 | — | 148, 341 |
| [notificationService.ts](../../src/services/notificationService.ts) | 65, 76, 84, 94 | — | 20, 70, 71 |
| [patientAuthService.ts](../../src/services/patientAuthService.ts) | 98, 128, 172 | 91 | — |
| [patientMedicationTimelineService.ts](../../src/services/patientMedicationTimelineService.ts) | — | 178, 241, 242 | 199 |
| [paymentOrchestrationService.ts](../../src/services/paymentOrchestrationService.ts) | — | 169 | 123 |
| [pharmacistInterventionService.ts](../../src/services/pharmacistInterventionService.ts) | 311, 313, 428 | — | 19, 313, 314, 319 |
| [pharmacistVerificationService.ts](../../src/services/pharmacistVerificationService.ts) | 56, 58, 85 | — | 10, 58, 59, 63 |
| [pharmacyDiscoveryService.ts](../../src/services/pharmacyDiscoveryService.ts) | — | 250, 273, 364 | 10, 109 |
| [pharmacyOwnerService.ts](../../src/services/pharmacyOwnerService.ts) | 100, 102, 113, 115, 139, 165 | — | 11, 59, 102, 103, 107, 115, 116, 120 |
| [pharmacyRegistrationService.ts](../../src/services/pharmacyRegistrationService.ts) | 138, 152 | — | 54, 146, 147 |
| [pharmacyServicesCatalogueService.ts](../../src/services/pharmacyServicesCatalogueService.ts) | 444, 456 | — | 104, 451, 468, 483, 508, 532, 552 |
| [physicalQueueService.ts](../../src/services/physicalQueueService.ts) | 235, 237, 249, 251, 321, 359, 385, 424, 452 | — | 87, 135, 237, 238, 243, 251, 252, 257 |
| [planEnforcementService.ts](../../src/services/planEnforcementService.ts) | 127, 137 | — | — |
| [posDispensingService.ts](../../src/services/posDispensingService.ts) | — | 4 | — |
| [prescriptionLifecycleService.ts](../../src/services/prescriptionLifecycleService.ts) | — | 5 | — |
| [prescriptionOcrService.ts](../../src/services/prescriptionOcrService.ts) | 96, 98, 123, 150 | — | 10, 98, 99, 104 |
| [prescriptionSubstitutionService.ts](../../src/services/prescriptionSubstitutionService.ts) | — | — | 9, 136, 139 |
| [procureToPayService.ts](../../src/services/procureToPayService.ts) | — | 33 | 1, 31, 33 |
| [quantumAuthService.ts](../../src/services/quantumAuthService.ts) | — | — | — |
| [refillEligibilityService.ts](../../src/services/refillEligibilityService.ts) | 349, 386 | 341 | 182, 354, 380 |
| [returnsManagementService.ts](../../src/services/returnsManagementService.ts) | — | 185 | 16, 185 |
| [safetyInvariantService.ts](../../src/services/safetyInvariantService.ts) | — | — | — |
| [searchEngineService.ts](../../src/services/searchEngineService.ts) | — | — | — |
| [securityHardeningService.ts](../../src/services/securityHardeningService.ts) | — | — | 52, 71, 83, 137, 181, 337, 340, 351, 359, 362, 377, 380, 394, 397, 411, 414 |
| [stockControlService.ts](../../src/services/stockControlService.ts) | — | — | — |
| [stockReconciliationService.ts](../../src/services/stockReconciliationService.ts) | — | 23, 24 | 1, 18, 20, 23, 24 |
| [storageAndTransferService.ts](../../src/services/storageAndTransferService.ts) | — | — | 1, 13, 15, 17, 19 |
| [subscriptionAccountingService.ts](../../src/services/subscriptionAccountingService.ts) | 204, 219 | 214, 385 | 23, 211 |
| [supplierMarketplaceService.ts](../../src/services/supplierMarketplaceService.ts) | 123, 125, 136, 138, 150, 171 | — | 12, 66, 125, 126, 130, 138, 139, 144 |
| [syncBridge.ts](../../src/services/syncBridge.ts) | — | 28, 29, 30, 31 | — |
| [teleconsultationService.ts](../../src/services/teleconsultationService.ts) | 68, 70, 95, 123 | — | 11, 70, 71, 76 |
| [telemetryService.ts](../../src/services/telemetryService.ts) | — | — | 45 |
| [verifiedIdentity.ts](../../src/services/verifiedIdentity.ts) | — | — | — |

## Confirmed remaining integration work

- Phase 3 routes batch/FEFO, stocktake, procurement receiving, location transfers and stock recalls through stockControlService and rejects legacy simulation mutations. Clinical evaluation, controlled substances, returns/disposal, financial accounting, backup/disaster recovery, patient notifications, refill eligibility, adherence and teleconsultation still require integration review; passing stock tests do not certify those services.
- Historical migrations also create parallel inventory and transaction models. The new core path uses drugs, stock_movements, prescriptions/prescription_items, pos_transactions/pos_transaction_items, purchase_orders/purchase_order_items, and customers. Phase 3 adds stock_lots and stock_lot_movements for canonical batch accounting. Other models must not be treated as synchronized automatically.
- The generic synchronization bridge no longer accepts these critical records. That is containment, not a completed migration of every caller.
- Preserve legacy browser/server stores for reviewed import; do not import fabricated seed rows or automatically link patients by phone.

Regenerate with `npx tsx scripts/phase2/inventory.ts`.
