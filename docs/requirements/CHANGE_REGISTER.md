# Forasak Requirements Change Register

This register preserves the approved SRS baseline and records the explicitly authorized human-acceptance remediation scope.

| Change | Source | Status | Acceptance boundary |
|---|---|---|---|
| Correct approved typography and locally hosted font loading | Human acceptance brief §7; SRS UX-01 | Implemented and browser-checked | Cairo body, Almarai display, Manrope English, IBM Plex Mono admin assets are served from `design/prototypes/v2/public/fonts/`. |
| Reusable visible motion architecture | Human acceptance brief §§9–12; SRS UX-03 | Implemented; browser-checked | GSAP + ScrollTrigger reveals, page transitions, micro-interactions, configurable motion preset, reduced-motion override. |
| Configurable community CTA and communication widget | Human acceptance brief §§13–15 | Implemented in frontend and API | Default destination is `/contact`; external destinations remain disabled until configured. |
| Centralized site configuration | Human acceptance brief §§16–21 | Local end-to-end implemented; PostgreSQL adapter blocked | Typed schema, validation, draft/publish, ETag, rollback, file persistence for local verification. PostgreSQL/EF Core wiring is not claimed complete because Docker/PostgreSQL was unavailable. |
| Appearance studio | Human acceptance brief §§22, 26 | Implemented for approved global settings | Colors, fonts, motion, communication and live preview are editable at `/admin/settings`. |
| Production admin identity and resource CRUD | Human acceptance brief §§24–30 | Pending / blocked | Current local key is development-only; content/team/media/contact resource APIs and identity provider are not implemented. |
| PostgreSQL migrations and integration tests | Human acceptance brief §§27–30 | Blocked | Docker daemon is unavailable and no local PostgreSQL service is listening on port 5432. |

No unrelated product features were added.
