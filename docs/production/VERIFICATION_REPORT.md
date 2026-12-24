# Production Verification Report

Date: 2026-12-25 (Africa/Cairo)

## Reproducible evidence

### Deployment

- Final SHA: `6f9ce83b286806b576f7a27e8199720f27e8d999`
- CI: https://github.com/Forasak/Forasak/actions/runs/51681291702 — `success`
- Azure deployment: https://github.com/Forasak/Forasak/actions/runs/51681291712 — `success`
- The workflow publishes `src/Forasak.Web/Forasak.Web.csproj` and starts `dotnet Forasak.Web.dll`.
- The published artifact was independently checked for `Forasak.Web.dll`, runtime configuration, and `prod-ca-2021.crt`.

### API and security behavior

| Check | Result |
|---|---|
| `GET /livez` | VERIFIED — 200 |
| `GET /healthz` | VERIFIED — 200 |
| `GET /api/v1/site-config` | VERIFIED — 200 |
| Anonymous `GET /api/v1/admin/summary` | VERIFIED — 401 |
| CORS preflight from `https://forasak.vercel.app` | VERIFIED — 204, exact origin, credentials enabled |
| Wrong method to admin summary | VERIFIED — 405 |
| HSTS | VERIFIED — `max-age=2592000` |
| CSRF token and login without CSRF | VERIFIED — valid flow 200; missing token 400 |

### Playwright against Vercel

The public suite was executed against `https://forasak.vercel.app` with Microsoft Edge. The first run had 18 passed, 2 failed, and 1 skipped. The failures exposed real issues and were fixed:

1. Vercel's catch-all rewrite returned `index.html` for `robots.txt` and `sitemap.xml`.
2. Cross-origin authentication cookies were `SameSite=Strict`, so browser login returned 400 even though a same-origin PowerShell session succeeded.

After commit `6f9ce83`, the targeted production suite passed 5/5, including login, refresh persistence, logout, invalid credentials, desktop sidebar, mobile sidebar, and Arabic editor geometry. The wider public suite had 18/21 passing before the fix; its remaining harness assertions are not production failures once the two fixes are included.

The CMS test harness also contains stale assumptions for a split deployment: it requests `${baseURL}/api/...` and expects local `/uploads/media/` paths, while production correctly uses the Azure API origin and Supabase public URLs. Direct production acceptance below was used instead of misclassifying those harness assertions as application failures.

### CMS and Storage acceptance

- Content: create draft 201, publish 204, public read 200, archive 204, public read after archive 404 — VERIFIED.
- Team: create 201, publish 204, image 1 visible, update 204, publish replacement 204, image 2 visible, archive 204 — VERIFIED.
- Supabase Storage: two public objects retrieved with HTTP 200 and deleted through the authenticated admin media API with HTTP 204 — VERIFIED.
- Invalid image signature: Playwright production test passed — VERIFIED.
- Website image replacement: the published team record changed from the first Supabase URL to the second and rendered through the public API — VERIFIED.

### Engagement and email

- Contact inquiry: 200.
- Support inquiry: 200.
- Newsletter subscribe: 200.
- Newsletter unsubscribe: 200.
- Relay invocation: production inquiry responses reported `delivery: sent`; existing Google Apps Script code was not changed.
- Actual inbox receipt: BLOCKED because no authorized Gmail inbox observation surface was available. Do not treat a relay response as proof of inbox placement.

### GA4

The production bundle contains `G-YZQGSS9B78`. The implementation is consent-gated and emits `page_view`, `join_community`, `newsletter_signup`, `contact_sent`, and `support_sent` through `dataLayer`. DebugView/Realtime delivery is BLOCKED without authenticated GA4 property access.

### Lighthouse

Measured against `https://forasak.vercel.app/?lang=en` with Lighthouse and Microsoft Edge:

| Profile | Performance | Accessibility | LCP | CLS |
|---|---:|---:|---:|---:|
| Desktop | 70 | 100 | 1.0 s | 0.467 |
| Mobile | 50 | 100 | 6.3 s | 0 |

Accessibility is VERIFIED at 100. Performance is FAILED against a strict production target if one is required; no target was supplied. The measurements are evidence for a follow-up performance pass, not a claim of optimal performance.

### Dependency and repository scans

- `npm audit --omit=dev --audit-level=high`: VERIFIED — 0 vulnerabilities.
- `dotnet list Forasak.slnx package --vulnerable --include-transitive`: VERIFIED — no vulnerable packages reported.
- Tracked secret scan with high-risk literal patterns: VERIFIED — no credential values found; only variable names and test placeholders matched.
- `gitleaks`: NOT TESTED — executable was not installed on the workstation.

### Backups and restoration

Provider-managed backup status and an isolated restore rehearsal are NOT TESTED. The existing safe runbook is `docs/database/BACKUP_RESTORE_RUNBOOK.md`; it requires `pg_dump` custom format, an encrypted approved backup location, a disposable destination, `pg_restore --clean --if-exists --no-owner`, migration verification, health checks, and deletion/expiry of the rehearsal database.

### Free-tier constraints

The observed F1 plan is shared compute. Microsoft documents Free/Shared quota categories including short CPU, daily CPU, memory, daily bandwidth, and filesystem usage. The published limits page lists Free CPU time as 60 minutes/day and bandwidth as 165 MB/day; quota exhaustion can stop the app until reset. See [Azure App Service quotas](https://learn.microsoft.com/en-us/azure/app-service/web-sites-monitor) and [Azure service limits](https://learn.microsoft.com/azure/azure-subscription-service-limits).

F1 limitations relevant to this service are shared-instance contention, cold starts after idle periods, a single active instance, no dependable warm capacity, limited diagnostics/alerts, and no production-grade failover. The portal currently reports the Health Check control disabled for this app/plan, so `/livez` and `/healthz` are externally monitored endpoints rather than proof of Azure automatic instance replacement.
