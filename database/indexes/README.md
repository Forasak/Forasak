# Query plans and optional physical indexes

The running application maps to schema `forasak` via EF Core. The earlier benchmark under `database/benchmarks` describes a proposed schema. These scripts target the actual mapped tables. They are independent of application startup and EF migrations. Creating or switching branches never executes them.

## Reproduce locally

Use a disposable PostgreSQL 17 database on 127.0.0.1 with permission to create schemas. From the repository root in Bash, configure PGUSER, PGPORT and PGDATABASE for that local instance and use your normal local credentials. No Supabase key or production dump is needed.

```sh
tools=$(mktemp -d)
npm install --prefix "$tools" --ignore-scripts pg@8.23.1
NODE_PATH="$tools/node_modules" node database/indexes/benchmark.cjs
```

The benchmark creates a random schema with three simplified tables, each with 60,000 generated rows. It runs the actual SQL files with the schema name substituted, compares ordered results, drops the indexes, compares results again and removes its schema. A failed connection may leave the random schema behind. No planner settings force index use.

## Evidence

Local PostgreSQL 17.12, median of five warm EXPLAIN ANALYZE samples per query, execution time in ms. Blocks include shared hits and reads for the root plan. This measures database execution on narrow synthetic rows. It excludes cold start, serialization, network time, concurrent writes and the separate pagination count.

| Query | Initial plan | Candidate | Before → after ms | Blocks |
| --- | --- | --- | --- | --- |
| Latest 50 published | Sort | fs_catalogue_recent_v1 | 6.918 → 0.128 | 619 → 53 |
| Latest 50 published courses | Sort | fs_catalogue_type_recent_v1 | 3.207 → 0.060 | 656 → 53 |
| Last 12 CMS changes | Sort | fs_admin_recent_v1 | 15.436 → 0.020 | 619 → 3 |
| First waiting inquiry | Primary key scan | fs_waiting_inquiries_v1 | 2.132 → 0.011 | 3922 → 2 |
| Next 10 welcome emails | Existing due-date index | Unchanged | 0.023 → 0.029 | 8 → 8 |

The unfiltered feed cannot use a leading Type column for global ordering. The existing Status, Type, UpdatedAt index orders by edit time. Publication order includes TitleEn and Id for stable ties. The final control query retained its existing index because a second partial index did not improve the plan. Substring search across Arabic and English remains unchanged. Measure actual search frequency and selectivity before considering trigram indexes and their write costs.

## Deployment decision and reversal

1. Capture representative plans on staging with realistic distributions, including the actual parameterized ORM query. Verify the published enum is 1, stored TitleEn lengths fit the key and existing indexes do not duplicate these definitions. Check space, replication lag, write latency and long transactions. Use `inspect.sql` before and after. Small tables can be faster with sequential scans.
2. After separate approval, use a fresh direct database connection in autocommit mode. Run `psql -X -v ON_ERROR_STOP=1 -f database/indexes/001-up.sql` against the explicitly selected target. Never wrap concurrent builds in a transaction. Run one statement at a time if deploying a subset. Each index incurs write, disk and WAL costs.
3. Check readiness and validity and compare query plans and p95 request latency before retaining an index. Statistics can reset. A zero scan count alone is insufficient reason to drop an index.
4. Interrupted builds can leave invalid indexes. Stop on failure, inspect ownership and definitions, remove only failed objects created by this rollout and resume from the missing statement. After a full rollout use `001-down.sql` with the same psql flags. After a partial rollout run only the corresponding DROP statements. Existing EF indexes remain intact.
