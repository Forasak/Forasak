# Supabase Integration Verification Report

**Date:** 2026-12-15
**Branch:** `feature/phase-04-05-design-architecture`
**Environment:** Supabase PostgreSQL Shared Session Pooler
**Connection key:** `ConnectionStrings:Forasak`
**Credentials:** configured only through local .NET User Secrets; no password is recorded in this report, source, logs, or Git.

## Completed

- Added `UserSecretsId` support to `Forasak.Web` and documented hidden local credential setup.
- Identified `ConnectionStrings:Forasak` as the active key, with `DefaultConnection` retained only as a fallback.
- Replaced relational `EnsureCreatedAsync` startup behavior with `Database.MigrateAsync`; the in-memory provider remains isolated to non-relational development/tests.
- Generated `20261214221433_InitialSupabase`, including application tables and ASP.NET Core Identity.
- Reviewed the idempotent migration SQL before application. The forward SQL contained no `DROP`, `TRUNCATE`, or `DELETE` statements.
- Applied the migration with `dotnet ef database update`; no destructive operation was used.

## Database evidence

- Connectivity: PostgreSQL 17.12 reachable through the configured pooler.
- Before migration: only Supabase-managed schemas were present; `public` contained zero tables and no EF history table.
- After migration: `forasak` contains 17 tables, including all Identity tables and application tables.
- EF history: one row, `20261214221433_InitialSupabase`.
- Seeded data: one `Admin` role, one local admin user, and five development categories.
- Persistence: smoke subscriber, inquiry, feedback, and draft content records were written and later read successfully.

## Runtime verification

- Health endpoint: HTTP 200.
- Public content/team/news/story endpoints: HTTP 200.
- Unauthenticated admin summary: HTTP 401.
- Admin login and `/api/v1/auth/me`: HTTP 200.
- Authenticated admin summary/content/subscriber endpoints: HTTP 200.
- Public subscription, feedback, and inquiry writes: HTTP 200.
- Authenticated draft content creation: HTTP 201.
- After stopping and restarting the application, migration startup reported no pending migrations and all authenticated API/persistence checks remained successful.

## Build and test results

- `dotnet build --no-restore`: passed, 0 warnings, 0 errors.
- `dotnet test --no-restore`: passed, 5 total tests (3 unit, 1 integration project test, 1 E2E project test).
- `npm run build` in `frontend`: passed TypeScript validation and Vite production build.
- Live HTTP/HTTPS Supabase smoke tests: passed.

## Remaining blockers

Database integration is verified, but full Phase 06/07 release acceptance still requires email delivery, Supabase Storage, analytics-after-consent, generated social cards, complete CMS editor/admin CRUD coverage, browser accessibility/performance evidence, query-plan review, and backup/restore rehearsal. The smoke run intentionally left `codex-smoke` verification records in the database because no destructive cleanup was authorized.
