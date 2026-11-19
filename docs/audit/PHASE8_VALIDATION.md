# Phase 8 validation

Validation dates: 2026-11-18 to 2026-11-19. Branch: `development/phase8-quality-assurance`. Local environment: Windows, Node 24.14.1, installed Chrome, isolated embedded PostgreSQL. No production changes, destructive production tests, migration application, commit, push or deployment.

## Commands and evidence

| Aggregate command | Recorded exit | Duration (seconds) |
| --- | --- | --- |
| `npm run typecheck` | 2 | 11.7 |
| `npm run test:unit` | 0 | 1.2 |
| `npm run test:security` | 0 | 6.0 |
| `npm run test:payments` | 0 | 2.1 |
| `npm run test:patient-api` | 0 | 1.4 |
| `npm run test:data` | 0 | 141.4 |
| `npm run build:all` | 0 | 61.4 |
| `npm run test:performance` | 0 | 0.7 |
| `npm run test:e2e` | 1 | 834.4 |

The aggregate runner correctly exited 1: it retained the earlier cache-option type error and the browser network failure. A separate subsequent `npm run typecheck` passed after the configuration correction. No fully green aggregate run is claimed. The full browser run had 39 passed / 1 failed, with no skipped tests or automatic retries. The trace for the failed dialog test records `ERR_NETWORK_CHANGED` on local CSS and JavaScript modules before rendering; its screenshot is blank. The failed trace and full JUnit report are retained under `.data/phase8/browser-first-complete/` and `browser-first-complete.xml`.

Targeted recovery command: `npm run test:e2e -- --grep "dialog traps keyboard"` passed (1 test, 3.2 seconds of test execution; 102,280 ms setup). Thus all 40 unique browser cases passed across the full run and the explicitly recorded targeted rerun, not in a single green run.

The final reporter-path verification repeated that targeted command successfully (1 test, 4.6 seconds; 104,282 ms setup). JUnit and HTML were verified at `.data/phase8/browser.xml` and `.data/phase8/html/index.html`, matching CI artifact collection. This report-only follow-up is not counted as another unique test.

Database validation passed all 52 migrations and 112 business/restart checks. Security, payment, patient HTTP, clinical advisory and catalogue units passed. `npm audit --json --audit-level=high` exited 1 with the advisories listed below.

The catalogue probe passed with 10,000 medicines and a 40-card maximum: readiness 6,845 ms, search 582 ms, and zero API requests during repeated local searches. These are one-run development timings after setup, not production percentile measurements. Gzipped assets measured 616,546 bytes JavaScript / 39,327 bytes CSS in the pharmacy distribution and 70,913 bytes JavaScript / 39,327 bytes CSS in the patient distribution; both baseline budgets passed.


## Failures and corrections

- Branch creation initially failed on the sandbox Git lock; the approved scoped retry succeeded.
- A local refactoring helper initially used Windows default text encoding and stopped before editing the POS source. It was corrected to UTF-8; package script edits made before the error were retained.
- Initial application typecheck failed because generic catalogue items were inferred as unknown. Explicit `DrugItem` typing corrected the error; the type gate was rerun without disabling checks.
- The first query benchmark fixture violated `drugs_category_check`. Corrected the synthetic category to an allowed value; the schema constraint was preserved. The failed benchmark transaction rolled back and the isolated cluster shut down.
- The first browser attempt timed out loading the fixture. External font imports were a repeatability hazard. That run was stopped; shared browser fixtures now block non-local network requests and service workers. Patient synthetic upload URLs now derive from the test origin instead of another preview's port. No product error assertions were skipped.
- A second browser attempt also hit the cold-start navigation timeout, although subsequent role/accessibility/patient cases passed. It was stopped while isolating Vite setup. The final configuration uses a separate optimizer cache and a bounded rendered-workspace setup step; it does not retry failed test assertions. The Vite configuration was changed during that diagnostic run, so its partial results are not treated as final evidence.
- Typecheck caught the QA cache option inserted into the HTML plugin object instead of the Vite configuration object. Moved it to the correct configuration scope and reran the type gate.
- Browser JUnit output was initially written relative to the config directory, so an attempted root-path copy failed. The complete report was located and archived; reporter paths now use absolute paths anchored to the repository.
- The initial runner emitted a Node warning about shell-based argument passing. It now invokes npm through Node and `npm_execpath` without a shell.
- Windows ripgrep wildcard-path queries failed during inspection; directory searches with `-g` succeeded. These were inspection errors, not passing tests.
- Initial failure logs and command results were archived in `.data/phase8/initial-*` before rerunning. Build size/mixed-import warnings remain visible.

## Release limitations

The current dependency audit returns nonzero: 5 advisories (1 critical, 3 high, 1 moderate), affecting proxy-addr, body-parser, source-map-js, vite and qs. This supersedes the older Phase 7 count for this registry query; no dependency remediation is claimed. CI's dependency-security job must remain blocking. Do not deploy based solely on application test success.

Browser journeys use synthetic API/service contracts. Actual HTTP and PostgreSQL authorization/transaction tests complement them, but no full hosted Supabase/payment/R2 end-to-end run is claimed. CI YAML is configured locally; hosted execution and branch-protection activation remain unverified. Local Node 24 validation does not establish the CI Node 22 outcome.

No statement/branch coverage percentage, production load test, hardware scanner test, memory-soak result or complete WCAG certification is claimed. See [QA coverage map](PHASE8_QA.md), [performance review](PHASE8_PERFORMANCE.md), and [Phase 7 accessibility limitations](PHASE7_VALIDATION.md).

Stop at Phase 8 validation; no subsequent phase or production rollout is authorized by this report.
