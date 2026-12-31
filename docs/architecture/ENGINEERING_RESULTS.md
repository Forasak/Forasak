# Forasak engineering results through Phase 1

31 December 2026 · [Live platform](https://forasak.vercel.app/) · [Architecture and module map](ENGINEERING_GUIDE.md)

The team shipped a bilingual education platform. On the engineering branch, the dashboard now makes **4 data queries per request, down from 14**. A separate local rehearsal completed **440 API requests without errors** and verified a restore of **19 tables**. This report records existing results. Publishing it changes documentation only.

## Delivery and scope

| Milestone | Delivered | Evidence |
| --- | --- | --- |
| Production baseline | React and TypeScript frontend on Vercel, ASP.NET Core API on Azure App Service for Linux, PostgreSQL and media storage on Supabase | [Build](https://github.com/Forasak/Forasak/actions/runs/52313266522) · [Workflow](https://github.com/Forasak/Forasak/actions/runs/52313266492) |
| Architecture | Catalogue and reporting read services, domain-specific frontend API clients, reversible index experiments | [f483ec4](https://github.com/Forasak/Forasak/commit/f483ec484f1d754a711af3ae52e91124fa28e44f) · [CI](https://github.com/Forasak/Forasak/actions/runs/53003492574) |
| Phase 1 | Optional telemetry, admin safeguards, mail retry handling and isolated load and recovery tests | [f9f533a](https://github.com/Forasak/Forasak/commit/f9f533abe0d6cc55ce8437c5e6e5e506a3c86a6a) · [CI](https://github.com/Forasak/Forasak/actions/runs/53007401670) |

The last two milestones are on the engineering branch. The optional indexes have not been applied to production. Phase 2 is deferred.

### Product capabilities

- Visitors can switch between Arabic RTL and English LTR layouts, search learning content, watch embedded videos and browse team profiles, news and stories.
- Editors can draft and publish content, manage media, review inquiries and export subscriber records as UTF-8 CSV. The API uses ASP.NET Core Identity, authorization checks, CSRF protection, rate limits and audit logging.
- Public reads use caching and bounded retries. Writes avoid automatic client retries. Readiness checks help distinguish process startup from dependency availability. Azure F1 cold-start latency remains unmeasured here.

## Reducing database work

Application interfaces now separate catalogue and reporting queries from their EF Core implementations. Some controllers still access EF Core directly. The frontend retains its existing API facade. Local visual comparisons covered three screens across two viewport profiles.

| Read path | Previous SQL statements | Current | Reduction |
| --- | ---: | ---: | ---: |
| Dashboard data | 14 | 4 | 71.4% |
| Summary counts | 7 | 1 | 85.7% |

Counts exclude authentication. The summary combines per-table aggregates with UNION ALL. Dashboard queries run sequentially on one scoped context. Query counts alone cannot establish a latency gain.

### PostgreSQL benchmark

[Method and rollback](../../database/indexes/README.md) · [Benchmark harness](../../database/indexes/benchmark.cjs)

PostgreSQL 17.12 ran against **180,000 synthetic rows** across three simplified tables of 60,000 rows each. Times are median database execution times from five warm EXPLAIN ANALYZE samples. Blocks include shared hits and reads.

| Query | Baseline ms | With candidate indexes ms | Blocks before / after |
| --- | ---: | ---: | ---: |
| Latest 50 published items | 6.918 | 0.128 | 619 / 53 |
| Latest 50 published courses | 3.207 | 0.060 | 656 / 53 |
| Latest 12 CMS changes | 15.436 | 0.020 | 619 / 3 |
| First waiting inquiry | 2.132 | 0.011 | 3,922 / 2 |
| Welcome email queue, existing index | 0.023 | 0.029 | 8 / 8 |

The published feed query took **98.1% less execution time** in this experiment. Ordered results matched after applying the four indexes and after rollback. The welcome queue showed no benefit and kept its existing index. Network time, serialization, concurrent write cost and production data distribution are outside this benchmark.

## Reliability and quality

The Phase 1 test inventory covers **56 tests** across 42 backend unit tests, 2 integration tests, 1 API smoke test and 11 frontend unit tests. This counts each suite once. Load requests are separate.

[Run instructions](../../tests/operations/README.md) · [Local drill](../../tests/operations/drill.py) · [Mail simulations](../../tests/operations/relay.cjs)

The local Debug API used full trace sampling with 3,000 synthetic content records, including 1,000 published items. Four bursts rotated through catalogue, site configuration, team and news. All 440 responses passed HTTP 200 and JSON validation. Readiness was checked after each burst.

| Concurrent clients | Requests | Requests/s | p95 response time |
| ---: | ---: | ---: | ---: |
| 1 | 20 | 26 | 74.8 ms |
| 8 | 160 | 179 | 103.1 ms |
| 24 | 240 | 295 | 146.1 ms |
| 1 | 20 | 66 | 43.8 ms |

- **Recovery.** A local PostgreSQL backup was restored into a separate database. Checks covered 19 tables, migration history, index definitions and local media bytes. The 0.88 s restore and verification interval excludes backup, cloud storage, permissions and traffic cutover.
- **Observability.** A local OTLP receiver verified trace correlation, metric names and omission of test markers from search and unsubscribe URLs. The drill also checked protected admin responses, CORS and CSRF handling.
- **Email.** Local SMTP and simulated Google services covered retry receipts, duplicate requests, renewed consent and quota failures. Ambiguous sends require manual review. Provider delivery and inbox placement remain unverified.

These short bursts establish a reproducible local baseline. Sustained production throughput, service availability and recovery objectives require separate measurements.
