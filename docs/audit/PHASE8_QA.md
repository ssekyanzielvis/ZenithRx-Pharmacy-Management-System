# Phase 8 quality assurance

Date: 2026-11-18. Development branch: `development/phase8-quality-assurance`.

## Repeatable local and CI process

Use Node 22, `npm ci`, and `npx playwright install chromium` on CI. Locally the browser configuration uses installed Chrome. Run `npm run test:quality` from the repository root. No production credentials are required. Run against a clean checkout without production environment files; security harnesses explicitly clear service credentials and use temporary stores. The runner executes every gate sequentially, records each exit code and duration, and returns nonzero if any gate fails. It does not retry tests or convert failures to warnings.

Reports are written under `.data/phase8/`: per-command logs, `quality-results.json`, browser JUnit/HTML, retained failure traces, bundle measurements and database query plans. Do not upload `.data/phase2/` clusters: these contain disposable database internals. CI uploads only the Phase 8 evidence directory and synthetic screenshots, including on failure. A new run replaces local report filenames; archive a failed run before rerunning if historical evidence is needed.

[GitHub workflow](../../.github/workflows/quality.yml) runs on pushes, pull requests and manual dispatch using Windows/Node 22, matching the local Windows platform (local validation used Node 24.14.1; hosted Node 22 remains to be verified). It installs from the lockfile, installs Chromium and runs the same quality command. There are no deployment steps or repository secrets. A separate `dependency-security` job runs `npm audit --audit-level=high` without ignoring errors. Branch protection must require both `isolated-quality` and `dependency-security` jobs in repository settings; this workspace cannot establish a successful hosted Actions run or change branch protection merely by adding YAML.

## Test audit and coverage map

| Layer / requirement | Executable coverage | Limits |
| --- | --- | --- |
| Types/build | `npm run typecheck`, `npm run build:all` | Application root and separate patient TypeScript; Vite/server builds. No blanket statement that every standalone script is typechecked |
| Units | `npm run test:unit` | Clinical heuristics cannot authorize or infer identity; catalogue pagination bounds, all-record reachability, empty/shrinking data and immutability |
| Identity/security | `npm run test:security` | Invalid/default credentials, arbitrary OTP, expired/tampered tokens, storage-only privileges, collaborator authorization, rate limiting; 10 additional real-server boundary checks |
| Payment | `npm run test:payments` | Signature and binding checks, duplicate/ambiguous events, provider failure, trusted verification, refund finality and receipt integrity |
| Patient HTTP | `npm run test:patient-api` | Real Express routes with injected store/RPC: forged subject ignored, own records, staff/patient separation, unavailable service |
| Database | `npm run test:data` | Full migration replay, RLS/schema audit, concurrent sales/dispensing, duplicate keys, atomic rollback, tenant and role restrictions, receiving/transfers/reconciliation, financial reversal and restart durability |
| Browser | `npm run test:e2e` | Shared foundations and actual critical components at three sizes, role tasks, keyboard dialogs/navigation, failed save, patient checkout retry/upload/inbox/logout, service errors, axe A/AA tags, large catalogue |
| Performance | `npm run test:performance`, database/browser measurements | Gzip budgets, query EXPLAIN ANALYZE, bounded catalogue DOM and search request counts; not production load testing |

The existing database harness already exercises 112 named business/restart checks across transaction, stock, clinical, financial and patient domains. It creates a fresh local PostgreSQL cluster on a random loopback port with a random password, replays all migrations and shuts down in `finally`. It does not accept a production database URL. Auth schema contracts are emulated; this is not hosted GoTrue/PostgREST. The new 10,000-row query fixture is rolled back.

Previously the clinical advisory and patient HTTP files were not included in package test scripts. They are now explicit gates. The Phase 6 two-case browser file is superseded by the Phase 7 expanded patient suite rather than counted twice. The SQL security file is a manual supplemental artifact, not claimed as an independently executed gate. No numeric line/branch coverage percentage has been measured; coverage here is a traceable requirement map, not an invented percentage.

## Isolation and evidence boundaries

Browser QA starts its own Vite server on loopback port 5188 with strict-port checking and no reuse of existing servers. A shared browser fixture blocks requests outside that origin, including external font and hosted service URLs; service workers are disabled. The API proxy is forced to an unused loopback endpoint, preventing environment files from directing unmocked QA traffic to a hosted API. A bounded rendered-workspace setup step accounts for cold Vite compilation; QA uses a separate optimizer cache. The user's preview on 5178 remains separate. Stock-service and patient API fixtures use synthetic data; no browser fixture grants production identity. Successful browser requests are fixture contracts, not proof of hosted payment, storage or clinical integration. Database and HTTP tests separately exercise actual authorization and transaction code. Full browser-to-hosted-Supabase/provider journeys, external recovery email delivery and licensed pharmacist acceptance remain staging release gates.

## Actual results

Final command outcomes and performance measurements are recorded in [Phase 8 validation](PHASE8_VALIDATION.md). A passing local run does not imply the workflow has already run on GitHub.

## Implementation files

- [Quality runner](../../scripts/phase8/quality.mjs), [package commands](../../package.json), [CI workflow](../../.github/workflows/quality.yml).
- [Browser configuration](../../scripts/phase8/playwright.config.ts), [bounded setup](../../scripts/phase8/browser-setup.ts), [network fixture](../../scripts/phase8/browser-test.ts), [QA cache configuration](../../vite.config.patient.ts).
- [Unit tests](../../scripts/phase8/catalogue.test.ts), [browser performance regression](../../scripts/phase8/performance.spec.ts), [bundle budget](../../scripts/phase8/bundle-budget.mjs), [query probe](../../scripts/phase8/query-performance.ts), [database harness integration](../../scripts/phase2/validate.ts).
- [POS catalogue paging](../../src/components/PointOfSale.tsx), [paging helper](../../src/lib/cataloguePage.ts), [large synthetic fixture](../../scripts/phase7/workspace.tsx).
- Existing [UI](../../scripts/phase7/ui.spec.ts), [patient](../../scripts/phase7/patient.spec.ts) and [accessibility](../../scripts/phase7/accessibility.spec.ts) tests now use the isolated network fixture. Patient upload fixtures use the current origin.
