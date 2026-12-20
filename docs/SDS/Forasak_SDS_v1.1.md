# Forasak Software Design Specification v1.1 (Remediation Draft)

## Status

This is a remediation draft. It amends, rather than silently rewrites, the approved SRS baseline and the v1.0 SDS. Phase 04 is reopened for human acceptance defects. Phase 05 is amended for the configuration and motion architecture. Phase 06/07 implementation and verification are complete for the local release candidate; external provider provisioning, deployment configuration, and backup-restore rehearsal remain conditional launch actions.

## Frontend

The authoritative frontend is `frontend/`, migrated from `design/prototypes/v2` and implemented with React, TypeScript, Tailwind CSS, locally hosted Cairo/Almarai/Manrope/IBM Plex Mono assets, typed services/configuration, GSAP/ScrollTrigger and Motion. `ConfigProvider` loads the published configuration through `GET /api/v1/site-config`, applies semantic CSS custom properties, refetches on focus and bounded polling, and falls back to approved defaults if the API is unavailable.

## Motion

GSAP and ScrollTrigger provide scoped scroll reveals. Page entry, hover/press feedback, mobile navigation, communication widget, and modal states use CSS/React transitions. Runtime presets and reduced-motion behavior are documented in `docs/architecture/MOTION_ARCHITECTURE.md`.

## Configuration module

The schema covers branding, theme, typography, layout, navigation/community CTA, communication channels, motion, feature flags, and SEO defaults. Drafts are validated before persistence; publication is explicit; the revision number provides optimistic concurrency; published snapshots are retained for rollback. Public delivery uses ETags and conditional revalidation. Private administrator values are never returned from the public endpoint.

## Backend boundary

`SiteConfigurationController` and `ISiteConfigurationStore` define the API/application boundary. `PostgresSiteConfigurationStore` persists validated versions through EF Core/Npgsql. PostgreSQL migrations, production Identity, resource CRUD, protected previews, media/email adapters, and public publication boundaries are implemented and covered by the final verification report. Configuration revisions provide the audit history for settings changes; broader administrative activity logging remains a documented operational consideration.

## Security and deployment limitations

The local Development environment uses User Secrets and a local cookie policy for the Vite proxy. Production requires server-side Identity secrets, Secure/HttpOnly cookies, HTTPS, explicit CORS origins, Supabase Storage credentials, and an approved SMTP sender. No deployment or remote infrastructure changes were made.

## Testing strategy

Frontend typecheck/lint/build, backend build/tests, opt-in PostgreSQL persistence, route smoke checks, formal axe, font checks, motion checks, widget checks, configuration draft/publish/rollback, ETag synchronization, responsive checks, and console checks are recorded in `docs/reports/PHASE_06_07_FINAL_VERIFICATION.md`. External storage/SMTP delivery and isolated backup restore remain intentionally unverified until the required infrastructure is supplied.
