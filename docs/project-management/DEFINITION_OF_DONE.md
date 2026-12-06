# Definition of Ready (DoR) & Definition of Done (DoD)

## Definition of Ready (Before Starting Any Task)
1. Related SRS requirement IDs (`FR-*`, `UX-*`, `NFR-*`) and stakeholder decisions (`D-*`) are identified.
2. Target vertical slice scope and explicit exclusions are documented.
3. Database schema / migration impact is reviewed against `docs/database/DATABASE_ARCHITECTURE.md`.
4. UI tasks have approved prototype/design tokens (`D-10`) before production Razor implementation.
5. No unresolved blocking Open Questions (`OQ-*`) affect the task.

## Definition of Done (Before Merging Any Task)
1. Code implements only the approved scope and adheres to `AGENTS.md` and `docs/engineering/`.
2. `dotnet build` passes with **0 warnings** (`TreatWarningsAsErrors=true`).
3. Unit, integration, and/or E2E tests for the slice are written and passing (`dotnet test`).
4. Bilingual (`ar` RTL / `en` LTR) rendering and WCAG 2.2 AA basics (labels, focus, alt text, reduced motion) are verified.
5. Security checks pass: server-side validation, anti-forgery tokens, `[Authorize(Roles = "Admin")]` on admin endpoints, no leaked secrets.
6. Draft/Published isolation verified: unpublished/draft records are never exposed publicly.
7. `PROJECT_STATUS.md` and relevant docs are updated.
