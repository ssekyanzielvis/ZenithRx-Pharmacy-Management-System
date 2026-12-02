# Feature implementation matrix

Status describes source wiring, not marketing intent. **DB adapter** means a real SDK/RPC call exists, not that migrations, permissions or end-to-end behavior have been verified. **Local/simulated** means no authoritative durable integration was established for the cited path. All runtime caveats are retained in [Baseline](BASELINE.md).

| Capability | Actual implementation | Status / evidence / verification gap |
|---|---|---|
| Staff login, OTP, magic link | Supabase Auth + users/pharmacy profile resolution | Real adapter; unsafe fallback/privilege sources and separate staff exchange (S01/S03/S04) |
| Patient accounts | Custom Express scrypt auth, JSON file, optional Supabase mirror | Local disk persistence; identity mismatch and failed-save success (D05/D08) |
| Admin/collaborator IAM | Custom HMAC tokens, memory/JSON credentials, service-role admin sync | Real privileged APIs, critically unsafe public entry points (S01/S02) |
| Roles, subscription and plan controls | React guards, permission helpers, local/configured data | Presentation plus partial DB enforcement; not a universal server policy |
| POS and cash-up | Component + module ledger + App callback to legacy DB repository | Partial DB integration; non-atomic, local batch state, immediate receipt (D01/D04) |
| Inventory/FEFO | React drugs, separate seeded batch stores, filters and repository | Main edits local; no canonical stock ledger or atomic sale path (D02) |
| Rx processing/partial dispensing | AI/file adapters, local lifecycle, App status callbacks, multiple SQL models | Mixed; actual main dispense callback local, invented extraction defaults (D02/D06) |
| Clinical safety/medication history | Seeded localStorage history + finite substring rules + separate knowledge/AI services | Assistive prototype; incomplete context not distinguished from no alerts (D06) |
| OCR/Gemini | Authenticated Express Gemini requests, structured output parsing, local verification queues | Real API adapter; no live provider/clinical validation performed |
| Patient catalog/discovery | Seeded master medicine/pharmacy services and server DB/catalog fallback | Hybrid; availability is not authoritative reservation evidence |
| Patient cart, delivery, cold chain | Local order creation, fixed courier/temperature, timer payment | Simulated completion exposed as actual (D03) |
| Patient REST orders | Service-role order/item inserts, fallback response | Real but unsafe/partial; price/payment and patient-ID contract defects |
| Split POS payments/refunds | In-memory payment ledger, timer webhook, fixed PINs | Simulated; no provider settlement/refund (D03/D04) |
| Subscription Flutterwave | Real charge/checkout/verify HTTP calls, DB writes/polling | Incomplete invariants and incompatible SQL path (D08/D09) |
| Procurement and invoice matching | Legacy PO repository plus P2P/invoice service datasets and SQL tables | Parallel models; reconcile state and verify write policies before use |
| Financial accounting/insurance | Repository/SDK adapters plus seeded service ledgers | Partial; no demonstrated atomic connection from all sales/payments to accounting |
| Controlled drugs/returns/recalls | Service/UI implementations and parallel SQL schemas | Prototype/mixed persistence; permissive RLS; authoritative stock/audit coupling unproven |
| Branch transfers/storage | Service/UI + branch/bin/transfer SQL | Mixed; missing RLS in 025; concurrency and stock conservation unverified |
| Reservations/waitlist/forecast/queue | Client stores/services + SQL models | No proven transactional stock reservation; public/default-tenant RLS bypasses |
| Notifications/support/refills/education | Browser stores, seed data, partial Supabase adapters and SQL | Cross-app sharing via sync; broad public/authenticated SQL policies; actual SMS/push delivery not demonstrated |
| Teleconsult/adherence/ADR | Local services + selected server DB routes | Meetings are generated URLs, not proven provider bookings; no-DB routes can report success |
| Files/R2 | Real presigned PUT/GET and metadata calls | Ownership/completion checks missing (S06/D12) |
| SMTP invitations | Nodemailer SMTP adapter; no-transport fallback | Real adapter, public send/sync path and disabled TLS verification; no live mail test |
| MFA/session/security console | SQL/session displays and mock fallback | Not tied to custom bearer validation; revocation success can be false (S07) |
| Consent/privacy/audit/export | Local decision/policy services plus SQL/repository helpers | No consistent server-enforced consent, actor provenance or immutable event chain (S05/S10/D10) |
| Backup/DR | Catalog/SQL RPCs and two simulation services | No actual artifact or restore worker; synthetic verified records (D07) |
| Analytics | Browser calculations, seeds and SQL metric tables | Data quality depends on fragmented ledgers; public metric mutation (S05) |
| PWA/offline/sync | Service worker cache, localStorage interception, SSE/polling, JSON server store | Implemented transport; not durable offline transaction replay or account isolation (S03/S09/D05) |
| Production deployment | Vite static output + separate Express start script; static Vercel catch-all | Builds pass; repository hosting config does not route backend APIs (U03) |

## Exhaustive adapter and persistence index

Generated from every tracked service, repository and domain service. Markers are lexical evidence to guide review: localStorage may be a cache; Supabase/API may be a fallback or helper; seeds may be fixtures. They **do not independently prove full integration or a defect**. See traced flows for reachability. Complete component/hook/type/asset inventory is in [Baseline](BASELINE.md).

| Adapter | Persistence / integration markers present |
|---|---|
| [src/domains/ai-clinical/service.ts](../../src/domains/ai-clinical/service.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/domains/clinical/service.ts](../../src/domains/clinical/service.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/domains/communications/service.ts](../../src/domains/communications/service.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/domains/iam/service.ts](../../src/domains/iam/service.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/domains/insurance/service.ts](../../src/domains/insurance/service.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/domains/inventory/service.ts](../../src/domains/inventory/service.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/domains/pos-billing/service.ts](../../src/domains/pos-billing/service.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/domains/procurement/service.ts](../../src/domains/procurement/service.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/domains/reporting-audit/service.ts](../../src/domains/reporting-audit/service.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/domains/tenant-branch/service.ts](../../src/domains/tenant-branch/service.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/repositories/auditRepository.ts](../../src/repositories/auditRepository.ts) | Supabase; seed/mock/simulation; module collection |
| [src/repositories/customerRepository.ts](../../src/repositories/customerRepository.ts) | Supabase; seed/mock/simulation |
| [src/repositories/drugRepository.ts](../../src/repositories/drugRepository.ts) | Supabase; seed/mock/simulation |
| [src/repositories/insuranceRepository.ts](../../src/repositories/insuranceRepository.ts) | Supabase; seed/mock/simulation |
| [src/repositories/posRepository.ts](../../src/repositories/posRepository.ts) | Supabase; seed/mock/simulation |
| [src/repositories/prescriptionRepository.ts](../../src/repositories/prescriptionRepository.ts) | Supabase; seed/mock/simulation |
| [src/repositories/purchaseOrderRepository.ts](../../src/repositories/purchaseOrderRepository.ts) | Supabase; seed/mock/simulation |
| [src/repositories/tenantRepository.ts](../../src/repositories/tenantRepository.ts) | Supabase; seed/mock/simulation |
| [src/services/adherenceRefillService.ts](../../src/services/adherenceRefillService.ts) | localStorage; seed/mock/simulation |
| [src/services/adminControlPlaneService.ts](../../src/services/adminControlPlaneService.ts) | localStorage; HTTP fetch; seed/mock/simulation; module collection |
| [src/services/adminGovernanceService.ts](../../src/services/adminGovernanceService.ts) | localStorage; seed/mock/simulation |
| [src/services/adminMessagingService.ts](../../src/services/adminMessagingService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/adrReportingService.ts](../../src/services/adrReportingService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/advancedAnalyticsService.ts](../../src/services/advancedAnalyticsService.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/services/advancedStockAndScanningService.ts](../../src/services/advancedStockAndScanningService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/aiService.ts](../../src/services/aiService.ts) | HTTP fetch |
| [src/services/analyticsWarehouseService.ts](../../src/services/analyticsWarehouseService.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/services/assistivePrescriptionAIService.ts](../../src/services/assistivePrescriptionAIService.ts) | localStorage; seed/mock/simulation |
| [src/services/auditLogger.ts](../../src/services/auditLogger.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/services/authSession.ts](../../src/services/authSession.ts) | localStorage; sessionStorage; HTTP fetch |
| [src/services/backgroundQueueService.ts](../../src/services/backgroundQueueService.ts) | module collection; timer |
| [src/services/backupDisasterRecoveryService.ts](../../src/services/backupDisasterRecoveryService.ts) | Supabase; seed/mock/simulation; module collection |
| [src/services/batchManagementService.ts](../../src/services/batchManagementService.ts) | seed/mock/simulation; module collection |
| [src/services/cacheService.ts](../../src/services/cacheService.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/services/capacityService.ts](../../src/services/capacityService.ts) | localStorage; module collection |
| [src/services/clinicalEvaluationService.ts](../../src/services/clinicalEvaluationService.ts) | localStorage; seed/mock/simulation |
| [src/services/collaboratorService.ts](../../src/services/collaboratorService.ts) | seed/mock/simulation; module collection |
| [src/services/controlledSubstanceService.ts](../../src/services/controlledSubstanceService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/csvExportPolicyService.ts](../../src/services/csvExportPolicyService.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/services/customerSupportService.ts](../../src/services/customerSupportService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/dataPrivacyService.ts](../../src/services/dataPrivacyService.ts) | Supabase; seed/mock/simulation; module collection |
| [src/services/deliveryLogisticsService.ts](../../src/services/deliveryLogisticsService.ts) | localStorage; seed/mock/simulation |
| [src/services/disasterRecoveryService.ts](../../src/services/disasterRecoveryService.ts) | seed/mock/simulation; module collection; timer |
| [src/services/dispensingRegisterService.ts](../../src/services/dispensingRegisterService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/electronicReceiptService.ts](../../src/services/electronicReceiptService.ts) | localStorage; seed/mock/simulation |
| [src/services/exportJobService.ts](../../src/services/exportJobService.ts) | seed/mock/simulation; module collection; timer |
| [src/services/exportService.ts](../../src/services/exportService.ts) | timer |
| [src/services/feedbackService.ts](../../src/services/feedbackService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/fefoDispensingService.ts](../../src/services/fefoDispensingService.ts) | module collection |
| [src/services/fileService.ts](../../src/services/fileService.ts) | HTTP fetch |
| [src/services/financialAccountingService.ts](../../src/services/financialAccountingService.ts) | seed/mock/simulation; module collection |
| [src/services/formatters.ts](../../src/services/formatters.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/services/genericEquivalenceService.ts](../../src/services/genericEquivalenceService.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/services/healthEducationService.ts](../../src/services/healthEducationService.ts) | localStorage; seed/mock/simulation |
| [src/services/invoiceMatchingService.ts](../../src/services/invoiceMatchingService.ts) | module collection |
| [src/services/medicineKnowledgeBaseService.ts](../../src/services/medicineKnowledgeBaseService.ts) | localStorage; seed/mock/simulation |
| [src/services/medicineRecallService.ts](../../src/services/medicineRecallService.ts) | seed/mock/simulation; module collection |
| [src/services/medicineSafetyService.ts](../../src/services/medicineSafetyService.ts) | localStorage; seed/mock/simulation |
| [src/services/multiTenantService.ts](../../src/services/multiTenantService.ts) | seed/mock/simulation |
| [src/services/ndaComplianceService.ts](../../src/services/ndaComplianceService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/ndaRegistryService.ts](../../src/services/ndaRegistryService.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/services/notificationCenterService.ts](../../src/services/notificationCenterService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/notificationService.ts](../../src/services/notificationService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/patientAuthService.ts](../../src/services/patientAuthService.ts) | localStorage; HTTP fetch; module collection |
| [src/services/patientMedicationTimelineService.ts](../../src/services/patientMedicationTimelineService.ts) | module collection |
| [src/services/paymentOrchestrationService.ts](../../src/services/paymentOrchestrationService.ts) | seed/mock/simulation; module collection |
| [src/services/pharmacistInterventionService.ts](../../src/services/pharmacistInterventionService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/pharmacistVerificationService.ts](../../src/services/pharmacistVerificationService.ts) | localStorage; seed/mock/simulation |
| [src/services/pharmacyDiscoveryService.ts](../../src/services/pharmacyDiscoveryService.ts) | seed/mock/simulation |
| [src/services/pharmacyOwnerService.ts](../../src/services/pharmacyOwnerService.ts) | localStorage; seed/mock/simulation |
| [src/services/pharmacyRegistrationService.ts](../../src/services/pharmacyRegistrationService.ts) | localStorage; Supabase; HTTP fetch; seed/mock/simulation |
| [src/services/pharmacyServicesCatalogueService.ts](../../src/services/pharmacyServicesCatalogueService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/physicalQueueService.ts](../../src/services/physicalQueueService.ts) | localStorage; seed/mock/simulation |
| [src/services/planEnforcementService.ts](../../src/services/planEnforcementService.ts) | localStorage; module collection |
| [src/services/posDispensingService.ts](../../src/services/posDispensingService.ts) | seed/mock/simulation; module collection |
| [src/services/prescriptionLifecycleService.ts](../../src/services/prescriptionLifecycleService.ts) | localStorage; module collection |
| [src/services/prescriptionOcrService.ts](../../src/services/prescriptionOcrService.ts) | localStorage; seed/mock/simulation |
| [src/services/prescriptionSubstitutionService.ts](../../src/services/prescriptionSubstitutionService.ts) | Supabase; seed/mock/simulation; module collection |
| [src/services/procureToPayService.ts](../../src/services/procureToPayService.ts) | seed/mock/simulation; module collection |
| [src/services/quantumAuthService.ts](../../src/services/quantumAuthService.ts) | localStorage; sessionStorage |
| [src/services/refillEligibilityService.ts](../../src/services/refillEligibilityService.ts) | localStorage; seed/mock/simulation |
| [src/services/returnsManagementService.ts](../../src/services/returnsManagementService.ts) | seed/mock/simulation; module collection |
| [src/services/safetyInvariantService.ts](../../src/services/safetyInvariantService.ts) | module collection |
| [src/services/searchEngineService.ts](../../src/services/searchEngineService.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
| [src/services/securityHardeningService.ts](../../src/services/securityHardeningService.ts) | Supabase; seed/mock/simulation; module collection |
| [src/services/stockReconciliationService.ts](../../src/services/stockReconciliationService.ts) | seed/mock/simulation; module collection |
| [src/services/storageAndTransferService.ts](../../src/services/storageAndTransferService.ts) | Supabase; seed/mock/simulation; module collection |
| [src/services/subscriptionAccountingService.ts](../../src/services/subscriptionAccountingService.ts) | localStorage; seed/mock/simulation; module collection |
| [src/services/supplierMarketplaceService.ts](../../src/services/supplierMarketplaceService.ts) | localStorage; seed/mock/simulation |
| [src/services/syncBridge.ts](../../src/services/syncBridge.ts) | localStorage; sessionStorage; HTTP fetch; module collection; timer |
| [src/services/teleconsultationService.ts](../../src/services/teleconsultationService.ts) | localStorage; seed/mock/simulation |
| [src/services/telemetryService.ts](../../src/services/telemetryService.ts) | No direct persistence marker; inspect imported collaborators/pure logic |
