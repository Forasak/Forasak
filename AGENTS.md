# AGENTS.md — Canonical Engineering Contract for Forasak

All AI coding agents (Google Antigravity, OpenAI Codex, and review agents) MUST follow this contract when working in `Forasak/`.

## 1. Source of Truth & Scope Discipline
- **Canonical Scope**: [REQUIREMENTS_SUMMARY.md](docs/requirements/REQUIREMENTS_SUMMARY.md), [FUNCTIONAL_REQUIREMENTS.md](docs/requirements/FUNCTIONAL_REQUIREMENTS.md), [REQUIREMENTS_TRACEABILITY_MATRIX.md](docs/requirements/REQUIREMENTS_TRACEABILITY_MATRIX.md), and [DECISION_LOG.md](docs/project-management/DECISION_LOG.md) (`Forasak_SRS_v0_8.docx`).
- **Design Reference**: [design/prototypes/v2/](design/prototypes/v2/README.md) + [DESIGN_SYSTEM.md](docs/design/DESIGN_SYSTEM.md) + [FRONTEND_MIGRATION_STRATEGY.md](docs/architecture/FRONTEND_MIGRATION_STRATEGY.md). Never copy prototype `localStorage` or SPA routing into production.
- **No Silent Scope Changes**: Never invent requirements, add unapproved roles (`Editor`, public accounts), payment gateways, LMS/video hosting, or automated email campaigns.
- **Prototype Gate (`D-10`)**: Do NOT implement production public/admin Razor UI before stakeholder approval of the prototype.

## 2. Architecture & Dependency Rules
- **Style**: Modular Monolith, Pragmatic Clean Architecture, Vertical Slice Development (`docs/architecture/SYSTEM_ARCHITECTURE.md`).
- **Layer Dependencies**: `Forasak.Domain` (zero deps) <- `Forasak.Application` <- `Forasak.Infrastructure` <- `Forasak.Web`.
- **Draft/Published Isolation (`ADR-004`)**: Public queries MUST filter `Status == PublishStatus.Published` and read only `published_*` fields.

## 3. Coding, Security & Database Standards
- **Build**: `dotnet build` MUST succeed with 0 warnings (`TreatWarningsAsErrors=true`).
- **Async & EF Core**: Use `CancellationToken`, `.AsNoTracking()`, and explicit `.Select(...)` projections.
- **Security**: `[Authorize(Roles = "Admin")]` on `/admin/**`, `[ValidateAntiForgeryToken]` on POSTs, server-side validation, rate limiting, zero secrets in Git.
- **RTL & Accessibility**: Arabic (`ar`, `dir="rtl"`) default with English (`en`, `dir="ltr"`) toggle; Tailwind logical properties; WCAG 2.2 AA (`#1B263B` on `#32CBB8`, `#FFFFFF` on `#006B5F`); GSAP `prefers-reduced-motion` support.

## 4. Multi-Agent Collaboration & Git
- Isolate concurrent work on feature branches or `git worktree`; use Conventional Commits.
- Never fabricate test results, benchmarks, or URLs. Report blockers honestly.

## 5. Figma and design handoff
- Use the approved Figma file as the visual source of truth and record inspected node IDs in `docs/design/DESIGN_INVENTORY.md`.
- Before design-to-code reads, load the Figma design-to-code guidance and request a screenshot with the initial context.
- Reuse approved local assets; never commit temporary Figma asset URLs.
- Treat `design/prototypes/v2/` as a reviewable prototype. Do not copy its localStorage, demo authentication, or query-string router into production.

## 6. Phase boundaries and definition of done
- Phase 04/05 work may update the prototype, handoff documentation, architecture foundation, contracts, and tests.
- Do not start Phase 06 business slices, connect production services, apply remote migrations, deploy, or push without explicit approval.
- Report conditional completion when the SRS/design approval gate, visual comparison evidence, or production infrastructure proof is still pending.
