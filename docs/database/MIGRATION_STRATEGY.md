# Database Migration Strategy

1. Local development can use the Supabase Shared Session Pooler through `ConnectionStrings:Forasak` in .NET User Secrets; Docker PostgreSQL remains optional.
2. Generate reviewed EF Core migrations from the intended model; do not hand-edit a production database.
3. Apply migrations in CI or a controlled release step using a migrator credential, never from the browser.
4. Run schema checks and smoke queries against a disposable database before release.
5. Back up before destructive changes; prefer additive migrations and explicit data backfills.
6. Record migration IDs, operator, environment, and rollback guidance in the release notes.

The controlled backup and isolated restore procedure is documented in `docs/database/BACKUP_RESTORE_RUNBOOK.md`. Do not use application startup migrations as a substitute for a tested database recovery process.

## Applied baseline

`20261214221433_InitialSupabase` was generated from `ForasakDbContext`, reviewed as an idempotent SQL script, and applied to the configured Supabase database on 2026-12-15. The migration creates the `forasak` schema, the application tables, ASP.NET Core Identity tables, indexes, foreign keys, and the public EF history row. The forward SQL contains no `DROP`, `TRUNCATE`, or `DELETE` statements.

Relational startup uses `Database.MigrateAsync`; `EnsureCreatedAsync` remains only for the explicit in-memory provider used by isolated development/tests.

The proposed `docs/database/SCHEMA.sql` is a review artifact and is not executed by this task.
