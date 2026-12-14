# Forasak Software Design Specification v1.1 (Remediation Draft)

## Status

This is a remediation draft. It amends, rather than silently rewrites, the approved SRS baseline and the v1.0 SDS. Phase 04 is reopened for human acceptance defects. Phase 05 is amended for the configuration and motion architecture. The explicitly authorized configuration capability is implemented locally; production PostgreSQL, Identity, and resource CRUD remain pending.

## Frontend

The authoritative frontend is `frontend/`, migrated from `design/prototypes/v2` and implemented with React, TypeScript, Tailwind CSS, locally hosted Cairo/Almarai/Manrope/IBM Plex Mono assets, typed services/configuration, GSAP/ScrollTrigger and Motion. `ConfigProvider` loads the published configuration through `GET /api/v1/site-config`, applies semantic CSS custom properties, refetches on focus and bounded polling, and falls back to approved defaults if the API is unavailable.

## Motion

GSAP and ScrollTrigger provide scoped scroll reveals. Page entry, hover/press feedback, mobile navigation, communication widget, and modal states use CSS/React transitions. Runtime presets and reduced-motion behavior are documented in `docs/architecture/MOTION_ARCHITECTURE.md`.

## Configuration module

The schema covers branding, theme, typography, layout, navigation/community CTA, communication channels, motion, feature flags, and SEO defaults. Drafts are validated before persistence; publication is explicit; the revision number provides optimistic concurrency; published snapshots are retained for rollback. Public delivery uses ETags and conditional revalidation. Private administrator values are never returned from the public endpoint.

## Backend boundary

`SiteConfigurationController` and `ISiteConfigurationStore` define the API/application boundary. `FileSiteConfigurationStore` is a development adapter only. PostgreSQL/EF Core/Npgsql persistence, migrations, production Identity, and audit tables are intentionally not claimed complete because this machine has no running PostgreSQL service and Docker Desktop is unavailable.

## Security and deployment limitations

The local development admin key is read from development configuration and is accepted only as a local verification aid. It must be replaced with the approved server-side identity and authorization architecture before any production deployment. No deployment or remote infrastructure changes were made.

## Testing strategy

Frontend typecheck/build, backend build/tests, route smoke checks, font checks, motion checks, widget checks, configuration draft/publish/rollback, ETag synchronization, responsive checks, and console checks are recorded in the remediation reports. PostgreSQL integration and production identity tests are blocked, not passed.
