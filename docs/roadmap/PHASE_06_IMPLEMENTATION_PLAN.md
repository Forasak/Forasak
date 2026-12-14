# Phase 06 Implementation Plan

The human-acceptance remediation authorized a limited Phase 06 start for runtime site configuration, motion settings, communication configuration, and the appearance studio. Those capabilities are implemented locally in the React/API boundary. The production track below remains pending until PostgreSQL, Identity, and the approved deployment environment are available.

| Task | Objective | Dependencies | Acceptance |
|---|---|---|---|
| P06-01 | Create production public shell, localization, tokens, and asset pipeline | D-10, SDS, Figma handoff | Razor layout matches reference at 390/1440; RTL/LTR and keyboard checks pass |
| P06-02 | Implement published homepage/about read slices | P06-01, Domain/Application foundation | Published-only projections, route/E2E tests, no demo storage |
| P06-03 | Implement team, content, news, and stories read slices | P06-02, database model | Slugs, filters, details, 404 behavior, visual checks |
| P06-04 | Implement contact, support, subscriber, and feedback submissions | API contracts, rate-limit design | Validation, persistence, anti-forgery, Problem Details, privacy behavior |
| P06-05 | Implement Admin Identity and CMS shell | Security approval, P06-03 | Admin-only routes, lockout, audit, no public Editor role |
| P06-06 | Implement draft/preview/publish/archive lifecycle | ADR-004, P06-05 | Public never reads draft fields; concurrency and lifecycle tests |
| P06-07 | Implement media validation/storage and guide PDFs | Storage decision, P06-05 | Magic-byte checks, size limits, alt text, safe serving |
| P06-08 | Hardening and release verification | All prior tasks | Playwright, axe, OpenAPI, Lighthouse, backup/restore evidence |

The recommended first task after approval is **P06-01**. It converts the approved prototype shell into production Razor/TypeScript without importing localStorage, demo auth, or query-string routing.
