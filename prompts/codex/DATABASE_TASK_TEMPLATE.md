# Codex Database Task Template

Read `prompts/codex/MASTER_CONTEXT.md`, `AGENTS.md`, `docs/database/DATABASE_ARCHITECTURE.md`, `docs/database/DATA_DICTIONARY.md`, and `docs/database/INDEXING_STRATEGY.md`.

- **Task ID**: `TASK-XXX`
- **Schema / Migration Scope**: `<Tables/Columns/Indexes>`
- **Requirements**:
  1. Enforce schema separation (`cms`, `engagement`, `identity`, `audit`).
  2. Enforce Draft vs. Published isolation (`ADR-004`) and bilingual `*_ar`/`*_en` columns.
  3. Use `xmin` optimistic concurrency where specified.
  4. Review generated EF Core migration SQL; verify no unintended table drops.
  5. Update `Directory.Packages.props` centrally if adding EF Core / Npgsql packages.
  6. Add Integration tests verifying constraints, unique indexes, and Draft/Published isolation.
