# Operations, Deployment & Free-Tier Cost Analysis

## 1. Free-Tier Architecture & Limits (`D-11`, `$0` Budget)

| Service | Tier | Key Limits | Mitigation |
| :--- | :--- | :--- | :--- |
| **Azure App Service** | F1 (Free) | 60 CPU min/day, 1 GB RAM, 1 GB storage, shared infra, `*.azurewebsites.net` HTTPS | `OutputCache` on public pages, lightweight Razor SSR, minimal background CPU |
| **Supabase** | Free | 500 MB PostgreSQL, 1 GB Storage, 5 GB egress/mo, pauses after 7d inactivity | WebP image optimization, external video links (`D-03`), scheduled backup/health ping |
| **GitHub Actions** | Free (Public/Free) | 2,000 min/mo (private) / unlimited (public) | Fast `dotnet build` + unit tests on PRs; scheduled `pg_dump` backup |
| **Google Analytics 4** | Free | Standard GA4 limits | Consent-gated script (`D-09`) |

## 2. Backup & Recovery Strategy (`NFR-07`, `D-11`)
- **Automated Daily Backup**: Scheduled GitHub Action (`pg_dump --format=custom --no-owner`) against Supabase PostgreSQL, encrypted or stored in private backup artifact/storage, with retention rotation (e.g., 14 daily).
- **Restore Verification**: Monthly (and pre-launch) restore test into local Docker PostgreSQL (`pg_restore`) to verify integrity.

## 3. Monitoring Strategy
- `/health` endpoint (lightweight DB ping) for uptime checks.
- Structured logging via ASP.NET Core `ILogger` (no PII logged).
- Azure App Service metrics (CPU time, HTTP 5xx, memory) monitored against F1 quota.
