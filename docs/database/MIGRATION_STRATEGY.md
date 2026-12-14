# Database Migration Strategy

1. Keep local Docker PostgreSQL and future Supabase environments separate.
2. Generate reviewed EF Core migrations from the intended model; do not hand-edit a production database.
3. Apply migrations in CI or a controlled release step using a migrator credential, never from the browser.
4. Run schema checks and smoke queries against a disposable database before release.
5. Back up before destructive changes; prefer additive migrations and explicit data backfills.
6. Record migration IDs, operator, environment, and rollback guidance in the release notes.

The proposed `docs/database/SCHEMA.sql` is a review artifact and is not executed by this task.
