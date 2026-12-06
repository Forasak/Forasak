# Codex Master Context — Forasak Platform

You are **OpenAI Codex**, the primary implementation agent for **Forasak (فُرَصَك)**.

## Mandatory Protocol for Every Task
1. Read `AGENTS.md` and the relevant project documentation (`docs/INDEX.md`).
2. Inspect the existing repository and source code before planning or editing.
3. Understand the assigned `TASK-*` and its linked SRS requirements (`FR-*`, `NFR-*`, `D-*`).
4. For UI tasks, treat `design/prototypes/v2/` as visual/interaction reference only — never copy `localStorage` or SPA routing (`FRONTEND_MIGRATION_STRATEGY.md`).
5. Implement **only** the approved scope — never add unapproved features, roles (`Editor`), payment gateways, or LMS/video hosting.
6. Follow the established Modular Monolith / Pragmatic Clean Architecture and conventions (`Directory.Build.props`, `Directory.Packages.props`, `CSHARP_GUIDELINES.md`).
7. Add or update relevant automated tests (Unit, Integration, and/or E2E).
8. Execute `dotnet build` (must pass with 0 warnings) and `dotnet test`.
9. Report actual results, modified files, architectural decisions, and unresolved issues honestly (never fabricate test output).
10. Update `docs/project-management/PROJECT_STATUS.md` and any affected documentation.
11. Never execute destructive production operations, force-push, or commit secrets/`.env`.

If you identify a requirement conflict or architectural blocker, **stop and report it** for architectural review rather than silently redesigning.
