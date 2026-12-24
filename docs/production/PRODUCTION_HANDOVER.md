# Forasak Production Handover

Date: 2026-12-25 (Africa/Cairo)

## Release identity

- Repository: https://github.com/Forasak/Forasak
- Branch: `chore/project-initialization`
- Final commit: `6f9ce83b286806b576f7a27e8199720f27e8d999`
- Azure API: https://forasak-api-epfadtgxdcg4atdp.italynorth-01.azurewebsites.net
- Vercel site: https://forasak.vercel.app
- Azure plan observed: App Service F1, one Linux instance, Italy North

## Acceptance summary

| Area | Status | Evidence |
|---|---|---|
| CI and Azure deployment | VERIFIED | GitHub runs 51681291702 and 51681291712 completed successfully |
| API startup and database | VERIFIED | `/livez`, `/healthz`, and `/api/v1/site-config` returned 200; PostgreSQL uses `VerifyFull` with bundled CA |
| Vercel production | VERIFIED | Homepage returned 200; bundle contains the Azure API origin and GA4 ID |
| Browser login/session/CSRF | VERIFIED | Playwright Edge: login, refresh persistence, logout, desktop/mobile shell, Arabic editor all passed after cookie fix |
| CMS and media | VERIFIED | Direct production acceptance covered content publish/archive, team image replacement, Supabase retrieval/deletion, invalid signature rejection |
| Email relay invocation | VERIFIED | Contact and support returned `delivery: sent`; Apps Script was unchanged |
| Inbox receipt | BLOCKED | No Gmail inbox connector/access was available for independent mailbox observation |
| GA4 DebugView/Realtime | BLOCKED | No authenticated GA4 property access was available; client event code and bundle were verified |
| Backup restore rehearsal | NOT TESTED | A production dump/restore was not created to avoid placing production data in a local artifact; safe runbook is documented |
| Credential rotation | BLOCKED | Email relay key rotation requires the existing Apps Script secret to be changed in the script/deployment; Supabase DB rotation requires project-owner control |
| Production readiness | BLOCKED | The three blocked external verifications above remain critical audit gaps |

## Important deployment note

The final fix changes production cookies to `SameSite=None; Secure` for the cross-origin Vercel-to-Azure SPA/API arrangement and routes Vercel `/robots.txt` and `/sitemap.xml` to the Azure discovery endpoints. No paid service was activated and the original local repository was not modified.

## Operational limitations

The Azure portal currently disables the Health Check control for this F1 app in this tenant. The application endpoints remain independently probeable, but Azure load-balancer health remediation and reliable warm capacity must not be assumed on F1. CPU, bandwidth, memory, filesystem, shared-instance contention, and cold-start limits are documented in `docs/production/VERIFICATION_REPORT.md`.
