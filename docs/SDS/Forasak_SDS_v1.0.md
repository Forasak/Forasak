# Forasak Platform — Software Design Specification (SDS)

**Version:** 1.0  
**Status:** Complete for Phase 05; production implementation intentionally deferred to Phase 06  
**Date:** 2026-12-14

## 1. Scope and boundary

Forasak is an Arabic-first community and educational opportunity platform. Phase 04 delivers the full approved interactive frontend prototype. Phase 05 defines and validates the software architecture. Phase 06 is not started and is reserved for production business logic, real API implementation, database integration, Identity, storage, email, and replacement of mock services.

The authoritative visual source is the approved Figma file referenced in `docs/design/DESIGN_INVENTORY.md`. The implemented frontend is `design/prototypes/v2/` and is React + TypeScript + Tailwind CSS with typed mock services.

## 2. System overview

The public surface includes home, about, team directory/profile, content hub/detail/PDF guide, news listing/detail, stories listing/detail, support, contact, privacy, subscription overlay, and feedback widget. The CMS surface includes overview, login, team/content/news/stories lists and editors, categories, media, preview, publishing, subscribers, audience, feedback, inquiries, settings, and confirmation.

The Figma inventory contains 39 unique surfaces and 110 desktop/mobile/language frame variants. The frontend implements all 39 unique route/interaction surfaces. The 23 admin screens are prototype surfaces; they do not persist production data.

## 3. Design system and frontend architecture

The React application is mounted in `src/main.tsx` and routed through `src/App.tsx`. Shared UI and shells live in `src/components.tsx`; page surfaces live in `src/pages.tsx`; models live in `src/types.ts`; mock data and service boundaries are `src/data.ts` and `src/services.ts`.

Design tokens match the Figma inspection: Cairo font family, turquoise `#32CBB8`, deep teal `#006B5F`, navy `#1B263B`, yellow `#F4AF42`, coral `#DD6367`, mint surfaces, 16px rounded controls/cards, and RTL default with LTR language switching. Tailwind CSS is enabled through `@tailwindcss/vite`. Local assets under `public/media/` are the only runtime media sources.

Motion is intentionally lightweight: route page-entry animation, IntersectionObserver scroll reveal, hover/focus micro-interactions, and modal transitions. `prefers-reduced-motion` disables animated transitions and makes reveal content immediately visible.

## 4. Backend architecture

The selected production architecture is a modular monolith with Clean Architecture dependency direction: `Forasak.Domain` owns domain rules, `Forasak.Application` owns use-case contracts, `Forasak.Infrastructure` owns persistence/Identity/provider integrations, and `Forasak.Web` is the composition root and HTTP boundary. Feature boundaries are Public, Team, Content, News, Stories, Engagement, Media, Settings, and Administration/Identity.

The current backend foundation registers MVC, Problem Details, and health checks. It does not implement production use cases and remains compatible with the Phase 06 plan.

## 5. Data, API, and security contracts

The proposed PostgreSQL schema is organized into `cms`, `engagement`, `identity`, and `audit`; bilingual fields are explicit `*_ar`/`*_en` pairs; published projections exclude draft data. `docs/api/openapi.yaml` defines the proposed `/api/v1` contracts with Problem Details, pagination, UTC timestamps, and Admin authorization. `docs/database/SCHEMA.sql` and `docs/database/MIGRATION_STRATEGY.md` define the future persistence boundary. These are design deliverables, not running production integrations.

Identity is the planned Admin authentication mechanism. Security controls include secure cookies, lockout/rate limiting, anti-forgery, output encoding, EF parameterization, upload validation, consent-gated analytics, least-privilege database roles, audit logs, and safe draft/published isolation. See `docs/security/`.

## 6. Consistency and traceability

- SRS requirements map to Figma nodes and prototype routes in `docs/design/REQUIREMENTS_DESIGN_TRACEABILITY.md`.
- Figma frames map to route and component inventory in `docs/design/DESIGN_INVENTORY.md`.
- Tokens and motion map to implementation files through `docs/design/DESIGN_TOKENS.md` and `docs/design/MOTION_GUIDELINES.md`.
- Module boundaries, diagrams, database schema, API contracts, security model, and Phase 06 sequencing are preserved in their respective documentation directories.
- The frontend uses mock services only; no document claims that mock data is production behavior.

## 7. Quality and operations

Phase 04 verification captured 102 browser screenshots at 1440px and 390px across Arabic/English public variants and all admin surfaces. Build/typecheck/backend tests passed. Accessibility smoke checks covered direction, named controls, image alt attributes, reduced motion, and overflow. Formal axe-core, Lighthouse, load, cross-browser, deployment, and production integration validation remain future work.

Local commands and URLs are maintained in `docs/reports/PHASE_04_05_COMPLETION_REPORT.md`.

## 8. Phase 06 handoff

Phase 06 must start by converting the approved frontend prototype into the production hosting boundary, then adding published-content reads, engagement submissions, Admin Identity, CMS lifecycle, media, and hardening according to `docs/roadmap/PHASE_06_IMPLEMENTATION_PLAN.md`. It must replace `src/services.ts` with real adapters and must not copy prototype-only browser state into production.
