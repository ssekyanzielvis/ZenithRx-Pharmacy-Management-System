# Phase 9 release readiness

Date: 2026-11-19. Branch: `development/phase9-release-readiness`.

## Recommendation

**PRODUCTION RELEASE BLOCKED.** Prepare an isolated staging candidate only after the configuration, dependency and routing gates below are resolved. No production or hosted staging deployment, infrastructure mutation, migration application to a hosted database, secret rotation, commit or push was performed. Prior phase approval is not evidence that the deployed system meets these gates.

No staging project or URL was supplied. The shared browser is a local synthetic Phase 7 fixture, not hosted staging evidence. No disaster-recovery readiness is claimed.

## Changes in this phase

- [Server](../../server.ts) and [operations middleware](../../operations.ts): separate liveness/readiness, bounded database probe, generated request correlation, structured request logs without request bodies/query strings/credentials, API no-store, explicit API fallback, corrected Express SPA fallback, production port conflict failure and bounded shutdown.
- [Build scripts](../../package.json): server bundle/source map now live in `build`, outside public `dist`; `npm start` uses the new location. Root build serves pharmacy and patient entry points. Server artifact URLs are also denied explicitly.
- [Backup service](../../src/services/backupDisasterRecoveryService.ts) and [console](../../src/components/BackupDisasterRecoveryConsole.tsx): removed fabricated backups, policies, replication and successful drill fallbacks; unavailable executor is an error, including a truthful initial loading state. Historical database simulation records were not deleted or relabeled as real evidence.
- [Environment example](../../.env.example), [validator](../../scripts/phase9/environment.ts), [asset scanner](../../scripts/phase9/artifact-scan.ts), [runtime smoke test](../../scripts/phase9/runtime-smoke.ts), [operations tests](../../scripts/phase9/operations.test.ts), [restore drill](../../scripts/phase9/restore-drill.ts), and [release runner](../../scripts/phase9/validate.mjs) provide repeatable local checks. The quality runner now includes operations tests; hosted CI remains unverified.
- [Deployment guide](../vercel-deployment.md), [review-only Vercel template](vercel.staging.template.json), and [operational runbook](RUNBOOK.md) replace unsupported deployment and recovery claims.

## Release checklist

| Area | Evidence and result | Release status |
| --- | --- | --- |
| Authentication / authorization | Phase 9 security suite passes, including retired admin login denial and actual server authorization failures. Genuine hosted login/recovery/session revocation not exercised. | Local pass; hosted unverified |
| Tenant isolation | Phase 8 isolated PostgreSQL role/tenant denial and HTTP checks passed. Phase 9 replay and transaction fixtures pass; no hosted RLS verification. | Local evidence only |
| Database integrity | All 52 migrations replayed in a fresh synthetic cluster in the restore attempt; 32 transaction checks passed before missing backup tools stopped the drill. Prior Phase 8 has 112 business/restart checks. | Fresh replay pass; incremental hosted migration unverified |
| Inventory accuracy | Prior isolated concurrency, allocation, adjustment, transfer and reconciliation coverage; no staging stock acceptance. | Local evidence only |
| Prescription controls | Prior database lifecycle, pharmacist, partial/duplicate and restricted-stock tests. No autonomous clinical approval introduced; licensed pharmacist review still required. | Local evidence only |
| Payments / finances | Phase 9 provider adapter, callback/route and client integrity tests pass using synthetic contracts. No real sandbox charge/refund/settlement verification. | Local pass; provider gate open |
| Patient privacy | Earlier HTTP/RLS boundaries passed. New request logs avoid clinical URL identifiers and credentials. Hosted R2 object privacy, login and recovery unverified. | Partial |
| Accessibility | Phase 7/8 automated synthetic checks available; manual assistive technology review and actual hosted journeys incomplete. | Partial |
| Performance | Phase 8 bundle budgets passed. Large pharmacy chunk warning remains; no production load, percentile or soak evidence. | Partial |
| Dependencies | Latest retained Phase 8 audit failed: proxy-addr critical; body-parser, source-map-js, vite high; qs moderate. No dependency remediation or new registry audit is claimed in Phase 9. | Failed, blocks release |
| Routing | Existing root and legacy patient Vercel catch-all has no established API origin. Review-only replacement template is not active. Local built Express deep links and JSON API denial pass. | Vercel target blocked |
| Environment | Local secret-safe preflight rejects non-HTTPS APP_URL, non-production NODE_ENV, unexpected browser demo/default-ID settings and enabled demo flag. Values are intentionally omitted. | Failed, blocks promotion |
| Browser secrets | Exact-value scan of 16 browser artifacts against 8 available server-secret values found no matches. This is not a complete leak audit or proof of deployed configuration. | Narrow local pass |
| Monitoring | Request correlation and health failure tests pass. Central sink, retention, alert delivery and on-call acknowledgment not configured or tested. | Unverified operational gate |
| Backup / restore | Real archive drill failed before pg_dump: bundled PostgreSQL lacks client dump/restore utilities. No restored archive, object recovery, offsite retrieval or RPO/RTO evidence exists. | Failed prerequisite; DR unverified |
| CI / staging | Local CI configuration includes blocking dependency and application gates. No hosted CI/branch-protection or staging deployment evidence. | Unverified |
| Documentation | Deployment, rotation/revocation, backup, incident and rollback procedures documented. Named owner approval/execution remains outstanding. | Documentation complete; execution pending |

## Commands and evidence

Phase 9 local logs and machine-readable per-command results are in `.data/phase9/`; synthetic cluster migration evidence is in `.data/phase2/postgres-*/migrations.json`. These ignored local files are not CI-uploaded or durable release records. Archive them to the approved restricted evidence store before promotion.

Final `npm run test:release` exited **1**, correctly retaining both failed gates. All commands ran locally with synthetic test inputs; no hosted mutations occurred.

| Command | Exit | Seconds |
| --- | --- | --- |
| `npm run typecheck` | 0 | 40.6 |
| `npm run build:all` | 0 | 68.9 |
| `npm run test:deployment-runtime` | 0 | 3.8 |
| `npm run check:browser-secrets` | 0 | 1.3 |
| `npm run test:operations` | 0 | 2.6 |
| `npm run test:security` | 0 | 8.0 |
| `npm run test:payments` | 0 | 3.2 |
| `npm run check:deployment` | 1 | 1.2 |
| `npm run test:restore` | 1 | 1.6 |

The runtime smoke test checks built-server liveness, unavailable-database readiness (503), pharmacy/patient deep-link HTML, blocked server artifact URLs, and JSON authentication denial for unknown API requests. It does not render assets in a browser or establish a healthy hosted database connection. Operations assertions cover unavailable readiness, request IDs/redaction, denied simulated DR and environment policy. The restore gate stops at missing PostgreSQL 18 client tools; it is not a passing restore.
 Historical Phase 8 results are separately documented in [Phase 8 validation](../audit/PHASE8_VALIDATION.md); do not describe them as rerun Phase 9 coverage. That full browser run was 39/40, followed by successful targeted recovery: all unique cases passed across runs, not one clean aggregate run. No statement/branch coverage percentage is claimed.

### Failures retained

- Earlier build/restore sessions ended without recoverable completion results; neither was counted as passed.
- First redirected build attempt could not create a log because the evidence directory did not exist. After creation, sandboxed esbuild could not access parent directories; a scoped approved retry was used.
- First environment invocation failed in tsx with `os.userInfo` ENOMEM before validation. Subsequent validation completed and rejected the environment; no settings were silently changed to force a pass.
- PowerShell redirection returned a failure despite both builds printing success. The final Node-based runner records native exit codes explicitly rather than inferring success from log text.
- Restore attempt replayed migrations and transaction checks, then failed with ENOENT for pg_dump. The harness now checks required tools before starting a database and supports `ZENITHRX_PG_CLIENT_BIN`. PostgreSQL 18 matching client tools are required; locally installed older server tools are not a valid substitute. No backup verification was skipped or mocked.

## Required remediation and approvals

1. Security owner: remediate critical/high dependency findings, rerun blocking audit and regressions; approve actual secret rotation and session revocation. Review ingress trust, rate limiting and privacy-safe log retention. Current process-local IP buckets are not a distributed limiter and have no demonstrated bounded eviction.
2. Deployment owner: identify isolated staging projects, immutable revision, approved HTTPS domains and runtime. Replace unsafe Vercel routing if that topology is chosen, or use the documented unified Express host. Validate effective environment and frontend artifacts. Node 24 was tested locally; CI Node 22 and the eventual host require their own evidence.
3. DBA/data owner: approve migration checksum history (historical migration 041 changed in earlier phases), NOT VALID constraint treatment and existing-data compatibility. Fresh replay is not proof of safe upgrades. No destructive migration or reset is authorized.
4. Operations/data owner: install verified matching backup clients, complete the local drill, then demonstrate independently retrievable hosted database and private object restoration to a fresh destination. Approve RPO/RTO, retention, encryption/key recovery and on-call coverage. Metadata rows from migration 022 are simulations, not backup artifacts.
5. Pharmacy, finance and privacy owners: sign off genuine staging inventory/dispensing, sandbox payment/refund/reconciliation, clinical controls, patient object ownership and account recovery. Keep outbound production effects disabled during staging tests.
6. Release owner: attach clean hosted CI and staging evidence, accessibility/performance acceptance, monitoring alert delivery and rollback rehearsal. Obtain **explicit production deployment authorization** only after blockers close.

## Deployment and rollback instructions

Follow the ordered [runbook](RUNBOOK.md). Install locked dependencies; validate configuration and release checks; retain the prior immutable artifact and database/object recovery evidence; approve and apply only unapplied compatible migrations; build with staging public variables; install server secrets at runtime; start the Node artifact; verify health, deep links, API headers, genuine synthetic journeys, privacy and reconciled ledgers. Optional Vercel hosting requires an explicitly approved external API rewrite; the placeholder template must never be deployed as-is.

Rollback the application to a recorded artifact compatible with the current schema, preserving committed dispensing and financial records. Reconcile in-flight provider callbacks using original idempotency keys. Prefer reviewed forward database fixes; if restoration is necessary, restore to a separate destination, validate inventory/clinical/financial/privacy invariants and obtain explicit cutover approval. Do not run blanket down migrations or overwrite the live database to test recovery.

Phase 9 ends with this report. Production deployment remains unauthorized.
