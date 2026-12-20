# Forasak Requirements Change Register

This register preserves the approved SRS baseline and records the explicitly authorized human-acceptance remediation scope.

| Change | Source | Status | Acceptance boundary |
|---|---|---|---|
| Correct approved typography and locally hosted font loading | Human acceptance brief §7; SRS UX-01 | Implemented and browser-checked | Cairo body, Almarai display, Manrope English, IBM Plex Mono admin assets are served from `design/prototypes/v2/public/fonts/`. |
| Reusable visible motion architecture | Human acceptance brief §§9–12; SRS UX-03 | Implemented; browser-checked | GSAP + ScrollTrigger reveals, page transitions, micro-interactions, configurable motion preset, reduced-motion override. |
| Configurable community CTA and communication widget | Human acceptance brief §§13–15 | Implemented in frontend and API | Default destination is `/contact`; external destinations remain disabled until configured. |
| Centralized site configuration | Human acceptance brief §§16–21 | PostgreSQL-backed and verified | Typed schema, validation, draft/publish, ETag, optimistic concurrency, rollback, and persisted revision history through the PostgreSQL adapter. |
| Appearance studio | Human acceptance brief §§22, 26 | Implemented for approved global settings | Colors, fonts, motion, communication and live preview are editable at `/admin/settings`. |
| Production admin identity and resource CRUD | Human acceptance brief §§24–30 | Implemented; live development verification passed | ASP.NET Identity/Admin role, protected CRUD, bilingual editors, engagement management, media adapter, CSRF, and authenticated publish/draft workflows use PostgreSQL. |
| PostgreSQL migrations and integration tests | Human acceptance brief §§27–30 | Implemented; Supabase development database verified | Reviewed additive draft-snapshot, team-ordering, and team-index migrations applied successfully; isolated unit coverage and opt-in PostgreSQL persistence integration pass. |
| Protected CMS previews and media selection | Human acceptance brief §§12, 15, 20 | Implemented; browser-verified | Draft detail serialization, authenticated preview routes, and saved image-asset selection are connected to the real admin APIs. |
| Automated accessibility and code-quality gates | Human acceptance brief §§28–33, 36 | Implemented; browser-verified | ESLint, TypeScript checks, formal axe audit, Playwright critical paths, and production bundle verification are part of the local release checklist and CI lint gate. |
| Public media and localized detail-route hardening | User acceptance feedback, 16 Dec 2026 | Implemented | Local `/uploads` assets are proxied to ASP.NET during development; public slugs are normalized before one-time URL encoding, fixing Arabic team/news 404s and broken uploaded images. |
| Configuration revision management | User acceptance feedback, 16 Dec 2026 | Implemented | Saved published revisions are displayed in a bounded responsive grid; historical revisions can be deleted through a CSRF-protected API, while the current published revision cannot be deleted. |
| Subscriber welcome email and broadcast campaign | Explicit current user request; expands SRS D-06 exclusion | Implemented with external-provider gate | New/reactivated subscribers receive a branded HTML welcome message; admins can send a formatted message to active subscribers. SMTP host, credentials, verified sender, public site URL, and brand image URL must be provisioned before external delivery is claimed. |

External production integrations remain conditional on approved Supabase Storage and SMTP provisioning; the application reports explicit configuration failures and does not fabricate delivery or storage success.

No unrelated product features were added.
