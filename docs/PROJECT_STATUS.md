# Forasak — Project Status

**Date:** 2026-12-16
**Branch:** `feature/phase-04-05-design-architecture`

## Current phase status

| Phase | Status | Evidence |
|---|---|---|
| Phase 04 — frontend visual implementation | REMEDIATED / HUMAN CHECK REQUIRED | React + TypeScript + Tailwind frontend, approved route matrix, locally hosted typography, GSAP motion, configured CTA/widget, and browser evidence |
| Phase 05 — software design and architecture | AMENDED | SDS v1.1, configuration/motion/admin architecture, API contract, change register, and explicit production boundaries |
| Phase 06 — functional implementation | RELEASE CANDIDATE / CONDITIONAL ACCEPTANCE | PostgreSQL, Identity, real resource CRUD, draft/publish isolation, protected previews, media selection, team ordering, engagement administration, administrative audit history, media/email adapters, configuration lifecycle, and authenticated browser authoring are implemented; external service provisioning and deployment remain pending |
| Phase 07 — quality assurance | RELEASE CANDIDATE / CONDITIONAL ACCEPTANCE | Automated builds/tests/lint/axe, opt-in PostgreSQL persistence verification, live API smoke, Playwright public/authenticated critical paths, responsive checks, security headers, dependency audit, migration review, query-plan review, and Lighthouse performance/accessibility pass; isolated backup restore and external provider verification remain pending |

## Frontend

The authoritative frontend is in `frontend/`, migrated from the earlier `design/prototypes/v2/` application. It includes responsive Arabic RTL/English LTR routes, local brand media and fonts, GSAP/ScrollTrigger and Motion reveals, reduced-motion support, typed API services, TanStack Table/Recharts administration, and an appearance studio at `/admin/settings`.

Run it with:

```powershell
cd "H:\Forasak Inc\Forasak\frontend"
npm ci
npm run dev
```

URL: `http://localhost:5173/`

Admin studio: `http://localhost:5173/admin/settings?lang=en` (server-configured Identity account)

## Backend foundation

Run it with:

```powershell
cd "H:\Forasak Inc\Forasak"
dotnet restore
dotnet run --project src/Forasak.Web/Forasak.Web.csproj
```

URL: `https://localhost:7158/`
Health: `https://localhost:7158/healthz`

## Verification

- Frontend typecheck/build: passed.
- Backend build: passed with 0 warnings/errors.
- Backend test suite: 28 passed by default (27 unit, 1 isolated integration), with 1 opt-in live-server test skipped without its base URL; the authorized PostgreSQL integration test passed separately; draft/public isolation, publication, configuration rollback, media/storage validation and WebP optimization, local device-image upload, category deletion protection, Arabic social-card PNG generation, email retry tracking, URL safety, administrative audit recording, and security validation passed.
- Frontend unit/component suite: 5 passed (2 unit, 3 component tests).
- Frontend lint: passed with ESLint 10 and TypeScript ESLint configuration.
- Playwright browser suite: 11 passed against the running integrated application when local User Secrets were supplied in-process (5 public, 6 authenticated), including discovery endpoints, formal axe accessibility audit, public search/contact error handling, session restore/logout, CMS draft preview/lifecycle, published team social-card rendering, real local device-image upload/public rendering, multi-setting two-context configuration rollback, and media validation.
- Lighthouse integrated production preview: accessibility 100 on English and Arabic home routes; performance 96 English / 96 Arabic in local simulated mobile-style lab runs with the API running, with 1.9-second LCP and zero CLS.
- Browser matrix: 102 captures, zero broken assets, zero overflow, zero console errors/warnings; axe found zero violations on the tested public home route.
- Human-acceptance remediation: see `docs/reports/HUMAN_ACCEPTANCE_REMEDIATION_REPORT.md`.
- Configuration verification: see `docs/reports/CONFIGURATION_ENGINE_VERIFICATION.md`.
- Motion verification: see `docs/reports/MOTION_VERIFICATION_REPORT.md`.
- Reports: `docs/reports/PHASE_04_05_COMPLETION_REPORT.md`, `docs/reports/VISUAL_VERIFICATION_REPORT.md`, and `docs/reports/QUALITY_VERIFICATION_REPORT.md`.
- Database recovery procedure: see `docs/database/BACKUP_RESTORE_RUNBOOK.md`; PostgreSQL client tools are available locally, but an isolated restore rehearsal still requires an authorized destination.

## Known blockers and boundaries

Required external actions before production deployment are to provide approved bank/wallet and remaining official channel details, provision the approved Supabase Storage bucket/service-role settings, configure an approved SMTP sender/recipient, set deployed CORS origins, and authorize a separate backup-restore rehearsal target. Azure deployment itself remains intentionally out of scope. Lighthouse and axe passed on the tested routes; no real-user INP/field metric is claimed.

Run `scripts\production-preflight.ps1` in the deployment environment after those values are supplied; it fails closed without printing secret values.
