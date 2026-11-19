# Phase 8 performance review

## Confirmed findings and changes

1. **Unbounded POS rendering.** [PointOfSale](../../src/components/PointOfSale.tsx) mapped every matching medicine into a card. With 10,000 medicines, this meant up to 10,000 interactive cards and repeated per-card formatting. It now renders 40 cards per page, reports match/page counts and offers keyboard-accessible previous/next controls. Search still covers the complete supplied catalogue and barcode Enter handling still searches all records. The query is lowercased once per filtering pass. [Pagination tests](../../scripts/phase8/catalogue.test.ts) verify every record remains reachable and the source is not mutated. No transaction or FEFO logic changed.
2. **Large pharmacy bundle.** The Phase 7 build reported a 2.474 MB minified main chunk. Phase 8 adds measured gzip ceilings of 650 KB total JavaScript / 45 KB CSS for the pharmacy distribution and 85 KB JavaScript / 45 KB CSS for the patient distribution. These conservative baseline ceilings prevent unnoticed growth; they do not declare the current bundle fast. Route-level lazy loading should be a separate measured change with error-boundary and navigation regression coverage, rather than splitting transaction services arbitrarily.
3. **Whole-history and snapshot loading.** [POS service](../../src/services/posDispensingService.ts) downloads all historical transactions in 1,000-row pages. [Stock service](../../src/services/stockControlService.ts) downloads full stock/medicine/order snapshots; movement history is bounded to 200. These can be slow for large tenants. Server-side cursor pagination and aggregate reporting need API/query contract work before replacing complete financial inputs. Do not truncate history silently to improve rendering.
4. **Repeated stock computations.** [Stock workspace](../../src/components/StockControlWorkspace.tsx) repeatedly scans lots for each medicine's available quantity and looks up locations per row. This is confirmed algorithmic work, but its production impact is not measured. A memoized aggregate map is a follow-up; it must preserve effective batch eligibility and invalidate on snapshot replacement. Large batch tables also remain unbounded.

## Measurements and interpretation

[Query probe](../../scripts/phase8/query-performance.ts) uses 10,000 synthetic medicines inside a rolled-back transaction on the isolated migration database. It captures actual plans/buffers for tenant-filtered ordered listing and exact barcode lookup. It runs as the test administrator to isolate raw query costs; RLS correctness is covered by separate tests. Results cannot substitute for authenticated production query profiling, network latency or multi-tenant cardinality analysis. No index is introduced solely from a tiny or unrepresentative plan.

[Browser probe](../../scripts/phase8/performance.spec.ts) measures readiness and search latency, asserts at most 40 medicine cards, searches the last record and checks that local search does not initiate API traffic. Timings include local development compilation and Playwright overhead; they are diagnostic, not Core Web Vitals or a before/after speedup claim. Functional DOM/request bounds are stable gates; wall-clock timing is reported without a flaky universal threshold.

## Memory, state and request review

- Auth refresh unsubscribes listeners and clears its timer; POS initial history load and stock initial load guard against setting state after unmount. These inspected patterns are not evidence of a heap leak.
- Patient polling clears its 30-second interval, but a slow `loadPrivate` may overlap a later interval and fetch several private resources again. Abort/coalescing and account-change races deserve a dedicated regression test before changing the lifecycle. No measured leak is claimed.
- Large arrays remain in application/feature state. Catalogue paging bounds DOM work, not downloaded payload size or retained heap. A heap snapshot/long-running tablet soak test has not been completed.
- Database correctness, durable idempotency, authorization and transaction locking are retained. Performance changes never replace confirmed storage with local optimistic success.

See [validation](PHASE8_VALIDATION.md) for actual measurements and unresolved release gates.

## Recorded local query sample

On 2026-11-18, the isolated 10,000-medicine sample measured 13.056 ms for the ordered page and 0.269 ms for exact barcode lookup. The ordered page used a sequential scan and top-N sort; barcode lookup used the existing `idx_drugs_tenant_barcode` index. A tenant/brand/id index is a candidate only if authenticated staging measurements show this ordering is a frequent bottleneck. The complete plans are retained in `.data/phase8/query-plans.json`. These one-run values are not percentile/load-test results.

## Cold development startup

The final isolated browser setup took 162,154 ms to compile and render the pharmacy fixture on this Windows machine with a fresh QA optimizer cache. Earlier first-navigation checks timed out at 90 seconds. A separate bounded setup step now accounts for compilation before functional assertions run. This is a confirmed development/CI startup cost, not a production-page timing measurement; prebuilt QA fixtures are a future improvement.
