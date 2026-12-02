# Actual architecture and data flows

Evidence applies to the working tree described in [Baseline](BASELINE.md). This is a hybrid React application with several competing persistence paths, rather than a uniformly enforced backend domain architecture.

## Runtime topology

```mermaid
flowchart LR
  PMS[Staff PMS / Admin React] --> SDK[Browser Supabase anon client + Auth session]
  Patient[Patient React / PWA] --> LS[Browser storage / module memory]
  PMS --> LS
  SDK --> DB[(Supabase Postgres + RLS)]
  LS --> Bridge[Storage interception + SSE sync bridge]
  Bridge --> Sync[Express sync routes]
  Sync --> Disk[(Process map + delayed JSON disk writes)]
  PMS --> API[Express REST API / custom bearer token]
  Patient --> API
  API --> Admin[Service-role Supabase client]
  Admin --> DB
  API --> R2[Cloudflare R2 signed URLs]
  API --> FLW[Flutterwave subscription payments]
  API --> AI[Gemini]
  API --> SMTP[SMTP]
```

### Applications and deployment

- [src/main.tsx](../../src/main.tsx) mounts [App.tsx](../../src/App.tsx), initializes auth-fetch interception and sync, and registers the root service worker in production. App owns core drugs, prescriptions, customers, sales and purchase-order arrays, initially seeded from [mockData.ts](../../src/data/mockData.ts).
- [src/patientMain.tsx](../../src/patientMain.tsx) mounts shared [PatientApp.tsx](../../src/PatientApp.tsx) through [patient.html](../../patient.html). The root Vite build emits both applications; [vite.config.patient.ts](../../vite.config.patient.ts) also emits a separate distribution.
- [patient/src/main.tsx](../../patient/src/main.tsx) mounts that same PatientApp using [patient/vite.config.ts](../../patient/vite.config.ts), which imports shared source outside its package and resolves patient-local dependencies. It has its own lock, manifest, service worker and static hosting config. These are two builds of shared source, not independent clinical implementations.
- [server.ts](../../server.ts) runs Express with Vite middleware in development; production serves dist plus REST/SSE. esbuild bundles server and route modules, leaving dependencies external.
- Both [root Vercel config](../../vercel.json) and [patient Vercel config](../../patient/vercel.json) rewrite all routes to index.html. No serverless API entry or external API rewrite is provided there. [Deployment guide](../vercel-deployment.md) describes static Vite projects. A deployed external backend may exist, but is not established by repository configuration.
- No tracked Dockerfile, compose file, CI workflow, Supabase local config, edge claim function, migration runner or backup worker was discovered. Documentation describes more capability than these deployment files implement.

### Layers

| Layer | Actual responsibility |
|---|---|
| Components / app roots | Navigation, role presentation, business actions and significant inline state mutation |
| Hooks | Cart arithmetic, auth/profile resolution, stock filters, clinical processing; some duplicate component/service logic |
| Repositories | Eight browser-side Supabase adapters; mocks/no-op writes when unconfigured in several adapters; rely on RLS |
| Services | Mix of pure calculations, seeded in-memory ledgers, browser localStorage, Supabase access and API adapters |
| Domains | Ten bounded-context folders with DTOs and utility/facade services; not a separate authenticated server transaction boundary |
| Express | Auth, sync, collaboration, AI, patient operations, file signing and subscription provider routes |
| SQL | Core relational model plus parallel v2 clinical/POS models, governance tables, seeded demos, policies and privileged functions |

## Authentication and authorization boundaries

1. **Staff browser identity:** Supabase email/password, signup, OTP/email confirmation and magic link through [useAuth.ts](../../src/hooks/useAuth.ts). Browser client persists Supabase sessions. Profile loading combines users table, pharmacy registration storage and user metadata; email-specific super-admin logic and privileged fallbacks remain.
2. **API staff token:** `/api/auth/staff/exchange` verifies a Supabase access token with service-role `auth.getUser`, then issues custom `staff` claims without validating active staff membership. Tenant can fall back to user metadata. API tokens are separate from Supabase JWTs and do not confer PostgREST identity.
3. **Patient identity:** [authRoutes.ts](../../authRoutes.ts) stores salted scrypt password hashes and profiles in a map and JSON disk file. Registration/login issues custom HMAC-SHA256 tokens (7 days). Supabase mirroring is best-effort and keyed by phone, without preserving the local patient ID or attaching auth_user_id. The browser caches patient display data separately.
4. **Administrative identity:** master key/delegated engineer and collaborator login issue `quantum_admin` tokens (2h / collaborator 12h). Hardcoded and format-only acceptance paths undermine this gate. Collaborator creation/sync/list routes are public. See S01–S02.
5. **API authorization:** requireAuth validates HMAC/expiry and optionally broad patient/staff roles; quantum_admin bypasses role restrictions. No per-request DB membership/revocation lookup. Generic remaining APIs require any valid token; patient/file/payment prefixes add coarse gates. Auth/sync registration precedes global API guard, so those routes rely on their own checks.
6. **Sync authorization:** patient key allowlists and ownership filtering; staff can read every shared key and write all but three admin-only keys. No tenant partition. Patient ownership accepts ID **or** matching phone; profile phone edits do not verify phone control. New patient records are not field-whitelisted.
7. **UI guards:** [RoleAccessGuard.tsx](../../src/components/RoleAccessGuard.tsx), [PlanEnforcementGuard.tsx](../../src/components/PlanEnforcementGuard.tsx), [rolePermissions.ts](../../src/lib/rolePermissions.ts), owner/admin dashboards and Quantum gate provide presentation checks. Browser permissions, subscription activation, PINs and local governance data cannot substitute for server enforcement.
8. **DB authorization:** browser anon client with Supabase session depends on RLS; server service-role queries bypass it and require explicit resource/tenant predicates. SQL helpers, direct JWT claims, user metadata, users rows and custom session settings use inconsistent authority sources.
9. **Additional controls:** in-memory rate buckets and five-failure lockouts; security headers and permissive CORS; UI/SQL MFA/session records; payment webhook secret comparison and provider verification; R2 presigned URLs. MFA and session revocation tables are not consulted by custom token validation. Demo APIs are enabled outside production or when ALLOW_DEMO_LOGIN=true, unlike stricter frontend demo flags.

Tokens are stored by [authSession.ts](../../src/services/authSession.ts): admin in sessionStorage, patient/staff in localStorage. A fetch wrapper attaches tokens only to same-origin API requests; sync separately sends authorization and opens SSE with a query token. Stored clinical collections are not cleared by simply clearing token keys. See S09 and U04.

## Critical operation traces

| Operation | UI → logic → storage/external boundary | Actual completion and gap |
|---|---|---|
| POS checkout | [PointOfSale.tsx](../../src/components/PointOfSale.tsx):307 → [posDispensingService.ts](../../src/services/posDispensingService.ts):343 → module batch/transaction stores; callback → [App.tsx](../../src/App.tsx):389 → [posRepository.ts](../../src/repositories/posRepository.ts):74 → pos_transactions then pos_transaction_items | Receipt/cart clear immediately; callback is not awaited. Header/items are separate DB requests; stock changes only in browser/module memory on this path. Audit is a third request. No atomic commit |
| Inventory add/adjust/quarantine | [StockInventory.tsx](../../src/components/StockInventory.tsx), [useStockInventory.ts](../../src/hooks/useStockInventory.ts) → App handlers → React drugs state | Main callbacks do not invoke drugRepository writes. Separate batch/reconciliation services have their own stores. `decrementStock` adapter refers to an RPC absent from tracked SQL and is not wired into sale completion |
| Prescription upload/process/dispense | [PrescriptionProcessing.tsx](../../src/components/PrescriptionProcessing.tsx) → [usePrescriptionProcessing.ts](../../src/hooks/usePrescriptionProcessing.ts) → file API/R2 and AI parsing; clinical service; App add/dispense callbacks | Upload can fall back to local preview; missing AI fields receive invented defaults. App changes prescription status only. No atomic decrement, partial dispensing event or durable clinical decision on that callback |
| Clinical review | [clinicalEvaluationService.ts](../../src/services/clinicalEvaluationService.ts):318 → local profile lookup → name substring rules → localStorage pharmacist decision | Limited rule set, missing profile treated as empty context; results lack explicit incomplete/unknown coverage. Separate medicine knowledge/AI evaluation services and SQL tables are not one authoritative safety gate |
| Patient cart | [PatientCartPage.tsx](../../src/components/patient/PatientCartPage.tsx):156 → deliveryLogisticsService → local delivery order → timer → confirmation; PatientApp also writes online-order collection | Hardcoded paid/out-for-delivery state, rider and cold-chain data precede provider verification. Sync may mirror selected collections; it does not turn the action into an atomic DB/payment transaction |
| Patient REST order | server:1826 → identity resolution → service-role patient_orders insert → separate patient_order_items insert | Sets Paid from request; trusts prices/amount; ignores item insertion error. Without DB returns fabricated success without retaining order. This is distinct from the cart's local flow |
| Subscription charge | checkout UI → server:2164 → service-role pending row + Flutterwave charge/checkout → status poll → webhook:2322 → verify API → DB update | Real provider calls exist. Stored schema disagrees with migration 007; errors from writes ignored. Verification compares to webhook amount, not stored expected amount/reference/status. No durable event idempotency |
| Split POS payment | [PaymentOrchestratorModal.tsx](../../src/components/PaymentOrchestratorModal.tsx):172 → [paymentOrchestrationService.ts](../../src/services/paymentOrchestrationService.ts) → memory ledger | Timer calls simulated confirmation. Signature text is logged as verified without verification; refund uses static PINs and local mutation |
| Patient login/profile | patientAuthService → authRoutes patient endpoints → map/JSON file; asynchronous Supabase mirror | File save failures are swallowed. Profile editing is optimistic; two identity systems are not reconciled transactionally |
| Files | fileService → upload-url → R2 PUT → upload-complete → signed download | Tenant/uploader/fileId are caller-supplied; service-role queries lack ownership predicates, and completion lacks object verification |
| Procurement | App createPO → purchaseOrderRepository header/items + audit; separate procureToPayService/invoiceMatchingService | Optimistic UI errors only logged. Legacy purchase_orders and p2p schema/services are separate models |
| Backup/restore | BackupDisasterRecoveryConsole → backupDisasterRecoveryService → SQL RPCs in migration 022, or mock fallback | Both SQL RPCs manufacture successful catalog/drill rows; no storage snapshot or restore worker. Older disasterRecoveryService separately simulates results |
| Cross-app sync | localStorage.setItem interception → syncBridge debounced PUT → syncRoutes map → SSE → remote browser storage; JSON flush after 500ms | HTTP success precedes disk flush; merges overwrite same-ID records and cannot faithfully represent deletion/conflicting business transitions |

## Duplication and identity mismatches

- POS: usePOS arithmetic, PointOfSale arithmetic, posDispensingService, PosBillingService and posRepository; legacy pos_transactions vs pos_sales_transactions tables. Browser memory and DB use separate transaction IDs.
- Inventory: drugs, drug_batches, pharmacy_batches, batch-management local storage and POS batchesStore. Unknown drugs receive fabricated 100-unit batches in posDispensingService.
- Prescriptions: prescriptions/items, prescriptions_v2/items_v2, patient_prescriptions, local lifecycle/OCR queues and assistive OCR records. No end-to-end authoritative transition coordinator.
- Payments: subscriptionAccountingService, paymentOrchestrationService and server Flutterwave routes use different ledgers/models. Root setup SQL and migration 007 disagree on subscription_payments columns.
- Patients: custom `PAT-UG-*` IDs vs database UUID patient_profiles IDs; mirror does not return/store mapping. Orders expect UUID foreign keys.
- Tenants: UUID relational tenants vs `client-001` / `CLIENT-001` string defaults in client services. Static actors and tenant defaults can attribute actions incorrectly.
- Backup, notification, clinical safety, pharmacy identity and patient UI entry variants likewise contain overlapping implementations. The inventory below identifies concrete storage/API markers; presence of an adapter does not prove UI reachability.

## Backend route inventory

Generated from route declarations; route ordering and authorization are described above. Line numbers refer to the audited working tree.

| Method | Path | Declaration |
|---|---|---|
| POST | '/api/pharmacies/register', async (req, res) => { | [authRoutes.ts:270](../../authRoutes.ts#L270) |
| POST | '/api/auth/patient/register' | [authRoutes.ts:319](../../authRoutes.ts#L319) |
| POST | '/api/auth/patient/login' | [authRoutes.ts:363](../../authRoutes.ts#L363) |
| POST | '/api/auth/patient/demo' | [authRoutes.ts:387](../../authRoutes.ts#L387) |
| PUT | '/api/auth/patient/profile', requireAuth('patient') | [authRoutes.ts:395](../../authRoutes.ts#L395) |
| POST | '/api/auth/admin/login', async (req, res) => { | [authRoutes.ts:427](../../authRoutes.ts#L427) |
| POST | '/api/auth/staff/exchange', async (req, res) => { | [authRoutes.ts:514](../../authRoutes.ts#L514) |
| POST | '/api/auth/staff/demo' | [authRoutes.ts:535](../../authRoutes.ts#L535) |
| GET | '/api/auth/me', requireAuth() | [authRoutes.ts:542](../../authRoutes.ts#L542) |
| GET | '/api/sync/snapshot' | [syncRoutes.ts:210](../../syncRoutes.ts#L210) |
| PUT | '/api/sync/key/:key' | [syncRoutes.ts:221](../../syncRoutes.ts#L221) |
| GET | '/api/sync/stream' | [syncRoutes.ts:263](../../syncRoutes.ts#L263) |
| GET | '/api/health' | [server.ts:202](../../server.ts#L202) |
| POST | '/api/security/failed-login' | [server.ts:207](../../server.ts#L207) |
| GET | '/api/collaborators/email-status' | [server.ts:421](../../server.ts#L421) |
| GET | '/api/collaborators/invite/:token' | [server.ts:530](../../server.ts#L530) |
| GET | '/api/collaborators' | [server.ts:556](../../server.ts#L556) |
| POST | '/api/collaborators/sync' | [server.ts:664](../../server.ts#L664) |
| POST | '/api/collaborators/login' | [server.ts:696](../../server.ts#L696) |
| POST | '/api/collaborators/send-invite-email', async (req, res) => { | [server.ts:769](../../server.ts#L769) |
| POST | '/api/collaborators/send-quantum-credentials', async (req, res) => { | [server.ts:1058](../../server.ts#L1058) |
| POST | '/api/ai/parse-prescription', async (req, res) => { | [server.ts:1180](../../server.ts#L1180) |
| POST | '/api/ai/drug-check', async (req, res) => { | [server.ts:1265](../../server.ts#L1265) |
| POST | '/api/ai/counseling', async (req, res) => { | [server.ts:1324](../../server.ts#L1324) |
| POST | '/api/ai/patient-copilot', async (req, res) => { | [server.ts:1359](../../server.ts#L1359) |
| GET | '/api/medicines', async (req, res) => { | [server.ts:1636](../../server.ts#L1636) |
| GET | '/api/medicines/:id', async (req, res) => { | [server.ts:1713](../../server.ts#L1713) |
| GET | '/api/medicines/:id/branches', async (req, res) => { | [server.ts:1761](../../server.ts#L1761) |
| POST | '/api/patient/orders', async (req, res) => { | [server.ts:1826](../../server.ts#L1826) |
| GET | '/api/patient/orders/:patientId', async (req, res) => { | [server.ts:1890](../../server.ts#L1890) |
| POST | '/api/patient/teleconsult/book', async (req, res) => { | [server.ts:1916](../../server.ts#L1916) |
| POST | '/api/patient/adherence/log-dose', async (req, res) => { | [server.ts:1954](../../server.ts#L1954) |
| POST | '/api/files/upload-url', async (req, res) => { | [server.ts:1988](../../server.ts#L1988) |
| POST | '/api/files/upload-complete', async (req, res) => { | [server.ts:2064](../../server.ts#L2064) |
| POST | '/api/files/download-url', async (req, res) => { | [server.ts:2102](../../server.ts#L2102) |
| POST | '/api/ai/counseling', async (req, res) => { | [server.ts:2133](../../server.ts#L2133) |
| POST | '/api/payments/initiate', async (req, res) => { | [server.ts:2164](../../server.ts#L2164) |
| GET | '/api/payments/status/:referenceId', async (req, res) => { | [server.ts:2295](../../server.ts#L2295) |
| POST | '/api/payments/webhook/flutterwave', async (req, res) => { | [server.ts:2322](../../server.ts#L2322) |
| GET | ['/patient', '/patient/*', '/patient.html'] | [server.ts:2385](../../server.ts#L2385) |
| GET | '*all' | [server.ts:2388](../../server.ts#L2388) |

The two POST /api/ai/counseling declarations are duplicate routes; the earlier handler normally terminates the request, leaving the later implementation unreachable. Registration endpoint /api/pharmacies/register is installed before the global API guard; its own handler must be assessed independently. No blanket global-guard claim should be inferred from route filenames.
