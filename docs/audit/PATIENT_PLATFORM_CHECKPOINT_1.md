# ZenithRx Patient Platform — Checkpoint 1 audit and design proposal

Date: 30 November 2026  
Status: audit complete; implementation intentionally not started  
Scope: patient application architecture, page inventory, current UX, backend dependencies, and proposed design direction

## Executive finding

The live patient application is functionally connected to authoritative server APIs, but its authenticated workspace is intentionally simplified and visually composed as a single form-oriented component. The weak presentation is not caused by a missing stylesheet. `src/index.css` imports the shared design system, and those rules are present in the browser. The active `PatientWorkspace` uses only the design system's basic patient container plus generic Tailwind utilities, so the browser correctly renders the basic interface defined by the source.

The supplied benchmark is useful for information hierarchy, navigation grouping, healthcare identity, compact density, contextual summary, and action placement. Its named patient, patient number, active medicines, prescriptions, orders, pharmacy names, statuses, and quantities are reference-only. ZenithRx must populate equivalent regions only from verified, patient-owned API responses and must show honest signed-out, loading, empty, unavailable, and permission-denied states otherwise.

## Active application architecture

### Entry points

- `src/PatientApp.tsx` exports `PatientWorkspace` as `PatientApp`.
- The main multi-entry Vite application loads `src/patientMain.tsx` through `patient.html`.
- The standalone application in `patient/` imports the same `PatientApp` from the shared `src/` tree.
- Express rewrites `/patient` to the patient entry during development and serves `dist/patient.html` for `/patient`, `/patient/*`, and `/patient.html` in production.

Both distribution paths therefore share the same active patient implementation. A redesign in `PatientWorkspace` and its extracted children will affect both builds; parallel page implementations are not required.

### Navigation and deep links

`useScreenNavigation` stores only the screen name in browser history. It uses `pushState`, restores on `popstate`, supports a bounded Back action, and builds `?view=` deep links. Current recognized screens are:

- `Home`
- `Medicines`
- `Cart`
- `Prescriptions`
- `Orders`
- `Notifications`
- `Profile`
- `AI assistance`
- `Account`
- account login, registration, recovery, and reset substates

This mechanism should remain the routing source during the shell refactor. Checkpoint 2 should introduce typed route metadata and grouped navigation without replacing browser history or authentication guards.

### Authentication and authorization

- `authSession.ts` attaches signed bearer tokens to same-origin `/api/*` requests.
- `patientAuthService.ts` performs registration, login, logout, profile refresh, and profile updates through server APIs.
- Editing browser display data cannot grant authorization; the server verifies session claims and patient ownership.
- The active authentication experience is the redesigned `PatientAuthExperience` for unauthenticated account routes.
- Private records load only after a verified patient profile is returned.

The shell may display public navigation while signed out, but private destinations need a consistent access-required state and must never infer authorization from local UI state.

### Authoritative patient data flows

| Capability | Active dependency | Authority and constraints |
| --- | --- | --- |
| Pharmacy discovery | `GET /api/medicines/pharmacies` | Published, request-accepting tenant settings |
| Medicine availability | `GET /api/medicines` | Eligible durable stock lots; not a reservation |
| Patient profile | `/api/auth/patient/me` and profile update API | Verified patient session |
| Orders | `GET /api/patient/orders/self` | Patient-bound server query |
| Prescription submissions | `GET /api/patient/prescriptions` | Patient-owned submissions |
| Notifications | `GET /api/patient/notifications` | Patient-owned inbox records |
| Pickup request submission | `POST /api/patient/orders` | Idempotent patient command; backend validates pharmacy, stock, prescription, and quantities |
| Prescription upload | Signed upload plus patient command | Protected file, pharmacy binding, 10 MB/type restrictions |
| Notification read state | Patient command | Ownership checked server-side |
| AI assistance | `POST /api/ai/patient-copilot` | Verified patient, explicit consent, provider adapter, no automatic health-profile attachment |

The patient migrations establish durable accounts, profiles, orders, submissions, inbox records, portal events, pharmacy settings, command idempotency, patient ownership, staff workflow transitions, and RLS. The older AI conversation tables require a separate Stage B validation before conversation history is enabled.

## Visual system findings

### Exact active tokens

| Token | Value | Intended use |
| --- | --- | --- |
| Accent | `#096b4d` | Primary actions and active navigation |
| Accent hover | `#07543d` | Primary hover state |
| Ink | `#18392f` | Primary text |
| Muted | `#52665e` | Supporting text |
| Canvas | `#f3f7f5` | Application background |
| Surface | `#ffffff` | Panels and cards |
| Border | `#c5d2cc` | Controls and dividers |
| Focus | `#145bc7` | Keyboard focus indicator |
| Danger | `#b42332` | Errors and destructive actions |

The existing landing and authentication experiences use very close legacy aliases such as `#086b50`, `#173e35`, and `#f5faf8`. Checkpoint 2 should map them to semantic patient tokens while preserving the recognizable appearance. The focus blue should remain because it gives a clear accessible focus state within the established system.

### Confirmed presentation defects

1. `PatientWorkspace` contains nearly every authenticated page in one component, including state, data fetching, forms, commands, navigation, and rendering.
2. The application header repeats the same title and description on every destination and consumes space without providing global search or contextual tools.
3. Navigation is a flat row of eight generic buttons. It provides no hierarchy between pharmacy, health, and preference tasks.
4. Desktop widths leave large unused regions because content has neither a shell grid nor contextual columns.
5. Mobile navigation becomes a two-column grid of all destinations rather than a task-focused mobile pattern.
6. Page sections use the same white bordered container regardless of content purpose or priority.
7. Medicine discovery renders “No matching medicines” on initial load even when the patient has not entered a query and cannot distinguish an unpublished/empty catalogue from a completed no-match search.
8. Prescriptions combine upload and history in one undifferentiated section. Signed-out users see disabled upload controls instead of a clear access-required path.
9. Orders and notifications share one generic renderer and have limited status hierarchy, filtering, next actions, or contextual navigation.
10. Profile health data uses comma-separated inputs, which obscures individual entries and increases accidental replacement risk.
11. AI assistance remains a disclaimer, consent checkbox, textarea, and button. It has no conversational hierarchy or durable history.
12. Account renders little useful authenticated settings content; authentication routes are substantially more polished than the workspace surrounding them.

## Existing patient components not active in the live route

The repository contains `PatientPortal`, `PatientSidebar`, `PatientCartPage`, `PatientProfilePage`, `PatientNotificationCenter`, `PatientMedicineDetailPage`, `PatientAICopilotPage`, `PatientHealthPassportPage`, `PatientBranchesPage`, and `PatientSupportHub`. They should be treated as design and behavior references, not as ready replacements.

Confirmed risks in reconnecting them directly include:

- assumptions about obsolete navigation callbacks and page names;
- local component state that is not aligned with the active server-backed workspace;
- hardcoded or synthetic patient medication examples in older AI components;
- richer controls whose backend actions are incomplete or belong to unapproved scope;
- duplicated authentication and patient-shell implementations;
- visual conventions that differ from the current tokens and authentication redesign.

Checkpoint 2 should extract new shell and dashboard components around the active services. Reusable pieces from older components may be migrated only after their data and actions are verified.

## Complete active page inventory

| Page | Current functionality | Current UX problem | Proposed design and functional changes | Main regression risks | Acceptance criteria |
| --- | --- | --- | --- | --- | --- |
| Public home | Explains patient service, journey, benefits, privacy, and provides browse/account actions | Visually stronger than workspace but uses separate token aliases and no transition into an application shell | Preserve public marketing page; align tokens, branding, and handoff into authentication/workspace | Breaking public medicine browsing or account deep links | Public purpose is clear; browse and account actions work; mobile and keyboard flow pass |
| Authentication | Login, registration, recovery, reset, password visibility, server feedback | Already redesigned; visually disconnected from the future shell | Keep focused split-screen experience; align shared logo/tokens and post-auth destination | Weakening auth validation or exposing credentials | All identity flows remain server-backed; errors and loading are accessible |
| Patient home | Authenticated `Home` currently redirects to Medicines; no dashboard exists | No personalized entry point or consolidated next actions | Add real dashboard with greeting, global medicine search, quick actions, authorized summaries, and honest empty states | Inventing patient information; extra API requests; leaking private previews | Every card derives from verified responses; empty/loading/error states exist; no fabricated health score |
| Medicines | Searches medicine/barcode and pharmacy; returns price, availability, prescription requirement; adds to pickup list | Basic form/list, immediate misleading empty state, no cancellation/debounce/result hierarchy | Search-first marketplace with initial state, filters supported by API, result count, responsive cards, neutral placeholders, details view | Stale requests, misleading stock, client-only filtering, broken cart grouping | Authoritative results only; distinct initial/loading/empty/error states; keyboard and mobile usable |
| Medicine details | Active workspace has no dedicated details route; older page is disconnected | Patient cannot inspect supported product information before adding | Add typed details destination from actual catalogue record; distinguish verified catalogue fields from general information | Invented claims/images, stale availability, broken back navigation | All displayed facts have a source; pickup action uses current record; Back restores search state |
| Pickup list | Quantity editing, removal, estimated total, reviewed-prescription selection, durable pickup request | Dense single column; process and pharmacy constraints are unclear; empty state is plain | Two-column guided pickup request, pharmacy grouping/guard, requirement summary, real process steps, confirmation only after backend success | Duplicate submission, cross-pharmacy basket, implying reservation/payment | Idempotency preserved; missing requirements block submission; success reflects committed response |
| Prescriptions | Pharmacy selection, JPEG/PNG/PDF upload, 10 MB rule, submission, history and review notes | Upload/history mixed; no preview/progress composition; disabled signed-out form | Prescription center with upload panel, selected-file summary, validation, history cards/statuses, access-required state | Unauthorized files, status inflation, lost file state, mobile camera assumptions | Ownership and restrictions preserved; document review never appears as dispensing authorization |
| Orders | Lists patient requests, fulfillment/payment status, items, and refresh | Flat record cards; no current/history separation or next-action explanation | Request center with verified filters, status timeline mapping, pharmacy information, totals, and pickup guidance | Mapping backend state to unsupported “ready,” “paid,” or reservation claims | UI wording maps exactly to stored states; no invented timeline dates; failures recover safely |
| Notifications | Lists inbox messages and read timestamps; marks unread records as read | Shares generic page renderer; no category or contextual destination | Notification center with unread grouping, timestamps, safe previews, supported contextual links, bulk action only if backend supports it | Leaking clinical content in preview; optimistic read state | Ownership preserved; read state changes only after confirmation; useful empty/error states |
| Health profile | Shows identity, reported allergies/conditions, replaces arrays on save | Comma-separated inputs and ambiguous empty semantics | Structured personal/health sections with individually manageable patient-reported entries and explicit provenance | Accidental deletion, implying clinical verification, overwriting concurrent updates | “Not recorded” differs from “none reported”; save confirmation follows backend response; existing arrays round-trip |
| Health Companion | Consent and isolated single question sent to repaired Gemini adapter | Not conversational; visually dominant disclaimer; no history or contextual actions | Checkpoint 5: safe multi-turn companion after backend Stage B; concise consent/privacy panel; messages, composer, retry/cancel, appropriate safety notices | Sensitive context leakage, fake streaming, unsafe clinical claims, cross-patient history | Conversation ownership and safety controls pass before UI enables history; no raw provider errors |
| Account settings | Signed-in identity and sign-out are mainly in global header; account page has little organized content | Nearly empty and mixes unauthenticated/authenticated concerns | Supported settings center for identity, security, privacy/consent, preferences that have real persistence, help, and sign-out | Decorative settings, session mistakes, misleading save success | Every setting has a working backend or is omitted; sign-out revokes/clears session correctly |
| Help and support | No active dedicated destination; older support component is disconnected | Patients lack a consistent recovery/help destination | Add support page with actual pharmacy contact guidance, emergency limitations, account recovery links, and service-unavailable guidance | Invented support channels or emergency promises | Only configured channels displayed; urgent guidance is clear and non-diagnostic |

## Proposed Checkpoint 2 design direction

### Desktop shell

- Fixed/collapsible left navigation using the benchmark's grouped hierarchy: Overview, Pharmacy, My Health, Preferences.
- Compact top bar with current-page identity, global medicine search where available, pickup count, unread count, and an accessible account menu.
- Main workspace constrained for readable density while allowing dashboard and search pages to use wider grids.
- Sidebar labels and icons remain visible at common desktop widths; collapsed mode retains tooltips and accessible names.
- Patient information is never shown in shell previews until the verified profile has loaded.

### Mobile shell

- Compact top bar with menu, page name, and pickup/notification access.
- Bottom navigation for Home, Medicines, Pickup list, and Health Companion, plus a More drawer for prescriptions, orders, profile, notifications, account, and help.
- Safe-area padding, 44-pixel minimum targets, preserved composer/input visibility, and no desktop sidebar squeezed into mobile.
- Browser Back and `?view=` deep links continue to work.

### Patient home composition

- Welcome/search hero with a brand-native healthcare illustration built from local vector/CSS assets rather than unrelated stock photography.
- Quick actions backed by real destinations.
- Recent prescriptions and pickup requests from the existing private-record response, with empty states when absent.
- Health summary limited to stored patient-reported allergies and conditions, with explicit provenance. Medication summaries appear only when an authoritative patient medication source is available.
- Health Companion invitation without implying a clinician is live or that AI advice is verified.

### Component architecture

Checkpoint 2 should introduce:

- `PatientAppShell`
- `PatientSidebar`
- `PatientTopBar`
- `PatientMobileNavigation`
- typed patient route metadata
- `PatientHomeDashboard`
- patient-specific button, field, status badge, empty state, skeleton, alert, and section primitives layered over the shared tokens
- a `usePatientWorkspaceData` orchestration hook or equivalent separation for profile/private-record loading

`PatientWorkspace` should remain the route/state coordinator while page rendering and data-specific interactions move into focused components. Existing API contracts and idempotency keys remain unchanged.

## Checkpoint 2 responsive proposal

| Width | Proposed behavior |
| --- | --- |
| 360–390 px | Mobile header, four-item bottom navigation plus More, single-column dashboard, full-width touch controls |
| 768 px | Drawer navigation, two-column dashboard where content permits, bottom navigation retained if clearer |
| 1024 px | Compact/collapsible sidebar, desktop top bar, two-column content |
| 1440–1920 px | Full grouped sidebar, centered wide workspace, dashboard summary rail without excessive stretching |

## Security, privacy, and clinical implications

- The redesign must not preload private records into public/signed-out UI.
- Global search must call the existing patient catalogue endpoint and must not query staff-only records.
- Pickup and notification counts must derive from current in-memory authorized records and reset on sign-out.
- Health cards must label patient-reported information and avoid interpreting blank arrays as clinically confirmed absence.
- Prescription previews require protected URLs and should avoid exposing sensitive details in persistent shell elements.
- Health Companion integration remains consent-bound and must not attach the profile automatically.
- Backend-confirmed statuses remain the sole source for success, readiness, payment, dispensing, and collection language.

## Captured baseline evidence

Checkpoint 1 captured the live signed-out implementation at desktop and mobile sizes:

- `patient-platform-checkpoint1/before-medicines-1440.png`
- `patient-platform-checkpoint1/before-prescriptions-1440.png`
- `patient-platform-checkpoint1/before-prescriptions-390.png`
- `patient-platform-checkpoint1/before-ai-1440.png`
- `patient-platform-checkpoint1/before-ai-390.png`

These images contain no synthetic patient identity or medical history. The browser accessibility snapshot confirms labeled search, pharmacy, file, consent, question, and navigation controls, while also confirming the flat navigation and form-based hierarchy described above.

## Checkpoint 1 completion criteria

- Active entry points and shared implementation verified.
- Current navigation, authentication, and data flows documented.
- Exact brand tokens extracted from source.
- All active patient pages inventoried.
- Disconnected patient components identified as migration risks rather than assumed improvements.
- Benchmark translated into a source-backed shell and dashboard proposal.
- Security, privacy, clinical, responsive, accessibility, and regression risks documented.
- No large-scale UI implementation started.

## Approval boundary

Checkpoint 2 may begin only after review of this direction. It will implement the design system extensions, shared application shell, mobile navigation, and patient home dashboard. Medicine discovery, pickup redesign, prescriptions, orders, Health Companion, profile, notifications, and settings remain assigned to later checkpoints.
