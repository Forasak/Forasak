# Codex Code Review Template

Read `AGENTS.md` and `docs/engineering/GIT_WORKFLOW.md`.

Review the current branch diff against `main` (or base branch) and verify:
1. Only approved SRS scope is implemented (`REQUIREMENTS_SUMMARY.md`).
2. Clean Architecture dependency rules are respected (`Domain` has zero dependencies; `Application` has zero EF/Web dependencies).
3. Draft/Published isolation (`ADR-004`) and `[Authorize(Roles = "Admin")]` on `/admin/**` are enforced.
4. No secrets, `.env` values, or raw SQL injection vectors exist.
5. `dotnet build` (0 warnings) and `dotnet test` pass.
Report findings categorized as `[BLOCKER]`, `[MAJOR]`, or `[MINOR]` with exact file paths and line numbers.
