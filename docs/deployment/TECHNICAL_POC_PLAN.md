# Technical PoC Plan & Feasibility Log

> **Rule**: Keep PoC experiments isolated from production modules. Record actual commands, results, and blockers — never fabricate outcomes.

| PoC ID | Hypothesis / Area | Validation Criteria | Current Status |
| :--- | :--- | :--- | :--- |
| **POC-01** | .NET 10 build & xUnit test execution on local Windows env | `dotnet build` (0 warnings) & `dotnet test` pass | **Verified (2026-12-07)**: `Forasak.slnx` built 0W/0E; 3/3 test projects passed |
| **POC-02** | Local PostgreSQL 17 Docker + least-privilege role script | `docker compose up -d` healthy; `init-roles.sql` creates `forasak_app` & `forasak_migrator` | **Blocked**: Docker Desktop daemon not running on machine |
| **POC-03** | Azure App Service F1 + .NET 10 deployment & cold start | App deploys to F1 `*.azurewebsites.net`, serves HTTPS, stays under 1 GB RAM | **Pending**: Awaiting Forasak Azure account (`OQ-06`) |
| **POC-04** | Azure-to-Supabase PostgreSQL IPv4 Pooler + Npgsql TLS | Npgsql connects with `SSL Mode=Require`, bounded pool `<= 15`, latency measured | **Pending**: Awaiting Forasak Supabase project (`OQ-06`) |
| **POC-05** | Supabase Storage upload/download for WebP & Guide PDFs | Upload, size limit, MIME check, public URL retrieval under 1 GB free tier | **Pending**: Awaiting Forasak Supabase project (`OQ-06`) |
| **POC-06** | Arabic text shaping/BiDi in auto-generated OG PNG cards (`D-08`) | `SkiaSharp` + `HarfBuzzSharp` renders connected Arabic + Cairo font cleanly | **Verified (2026-12-16)**: Server `/og/team/{slug}.png` and `/og/story/{slug}.png` use SkiaSharp/HarfBuzz, deploy the Cairo font, and the unit suite verifies a valid PNG for a published Arabic team profile plus draft isolation |
| **POC-07** | Free SMTP delivery to `Forasak.eg@gmail.com` (`FR-06`, `FR-15`) | Verified free SMTP relay delivers contact/support email without spam drop | **Pending**: Awaiting SMTP credentials (`OQ-08`) |
| **POC-08** | Automated `pg_dump` backup & restore test (`D-11`, `NFR-07`) | GitHub Actions / script dumps Supabase DB and restores cleanly to local Docker PG | **Pending**: Awaiting Supabase project (`OQ-06`) |
