---
name: forasak-postgres-design
description: Design PostgreSQL schemas, EF Core migrations, and justified indexes with EXPLAIN (ANALYZE, BUFFERS) verification.
---

# Skill: PostgreSQL Schema, Migrations & Indexing

- **Trigger**: Adding or modifying tables, columns, relationships, migrations, or indexes.
- **Inputs**: `DATABASE_ARCHITECTURE.md`, `DATA_DICTIONARY.md`, `INDEXING_STRATEGY.md`.
- **Procedure**:
  1. Enforce schema separation (`cms`, `engagement`, `identity`, `audit`) and Draft/Published column isolation (`ADR-004`).
  2. Add explicit `*_ar` and `*_en` bilingual columns and `xmin` optimistic concurrency.
  3. Generate EF Core migration using `forasak_migrator` privileges; review generated SQL before applying.
  4. Only add indexes tied to a documented query; benchmark with `EXPLAIN (ANALYZE, BUFFERS)`.
- **Quality Checks**: Zero N+1 queries, parameterized queries only, no destructive `DROP` on production without approval.
