# Forasak Repository Audit

**Audit date:** 2026-12-14  
**Branch:** `feature/phase-04-05-design-architecture`  
**Scope:** Phase 04 frontend/design handoff and Phase 05 engineering foundation

## Executive summary

The repository is an initialized .NET 10 MVC modular-monolith workspace with a mature set of requirements, architecture, database, security, and prototype documents. The visual prototype lives in `design/prototypes/v2/` and is a Vite application with bilingual RTL/LTR routes, public screens, and an administrative simulation. The production ASP.NET Core application is still a scaffold and must remain behind the D-10 prototype approval gate.

The linked Figma file is accessible in the current engineering session. It contains a design-system page, Arabic desktop/mobile website screens, English desktop/mobile screens, and CMS desktop/mobile screens. This audit therefore supersedes the older local note that Figma access was unavailable, while retaining the older prototype limitations as valid.

## Current state

| Area | Evidence | Status |
|---|---|---|
| Git | `chore/project-initialization` was the clean base branch | Feature branch created; no remote push performed |
| Backend | `src/Forasak.*`, .NET 10, MVC scaffold | Buildable foundation; business slices not started |
| Prototype | `design/prototypes/v2/`, Vite 6, `app.js`/`style.css`/`data.js` | Interactive prototype; local-only simulation |
| Requirements | `docs/requirements/` | Draft SRS baseline; formal sign-off pending |
| Architecture | `docs/architecture/`, ADR-001..004 | Proposed modular monolith, consistent with current scaffold |
| Database | `docs/database/`, Docker PostgreSQL setup | Proposed schema and roles; no remote migration applied |
| Figma | File `mvqf2Uoxg5cv5oO90fgFuR` | Accessible; inventory recorded in design handoff docs |
| CI | `.github/workflows/ci.yml` | Backend build/test existed; prototype build coverage added in this phase |

## Reusable assets

- Official logo and approved illustrative media in `design/prototypes/v2/public/media/`.
- Existing bilingual sample data and route coverage in `design/prototypes/v2/src/`.
- Design tokens in `design/tokens/tokens.json`.
- Existing requirement traceability, architecture decisions, database notes, and security controls.
- Existing test project structure and centrally managed package versions.

## Obsolete or constrained assets

- Bootstrap-based MVC scaffold styling is not the approved visual direction.
- `src/Forasak.Domain/Class1.cs`, `Application/Class1.cs`, and `Infrastructure/Class1.cs` are placeholders, not domain foundations.
- Prototype `localStorage`, query-string routing, demo credentials, and sample content are not production implementations.
- The old `docs/design/FIGMA_CAPABILITY_AND_IMPORT.md` statement that no Figma integration existed was stale for this session and has been updated.

## Migration strategy

1. Keep `design/prototypes/v2/` as the reviewable visual and interaction specification until D-10 approval.
2. Translate approved tokens and routes into Razor layouts, partials, and TypeScript modules; do not copy the prototype router or storage layer.
3. Build vertical slices in `Forasak.Application`, with infrastructure implementations in `Forasak.Infrastructure`.
4. Preserve draft/published isolation and Admin-only CMS authorization at the application boundary.
5. Start Phase 06 with the public shell and published homepage only after human approval of the prototype and SDS.

## Risks and blockers

- The SRS and design are marked draft/pending formal joint sign-off.
- Figma is accessible, but visual verification still requires rendering the implementation and comparing screenshots; no pixel-perfect claim is made here.
- The current production app has no real content, Identity, EF Core, media, email, or CMS features.
- The Figma English/operations frames are available, while the current prototype includes English and simulated admin routes; route-level visual evidence remains to be collected.
- No production deployment, remote database migration, or remote Git push is authorized.
