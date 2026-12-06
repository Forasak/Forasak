# Git Workflow, Commits, Code Review & AI Collaboration

## 1. Branching & Isolation
- `main`: Protected canonical branch; never force-push or merge without owner approval.
- Feature/chore branches: `chore/<slug>`, `feat/<task-id>-<slug>`, `fix/<slug>`, `docs/<slug>`.
- **Multi-Agent Rule**: Google Antigravity and OpenAI Codex must never edit the same files concurrently in the same working tree. Use separate branches or `git worktree`.

## 2. Conventional Commits
Format: `<type>(<scope>): <imperative summary>`
- Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `perf`, `build`.
- Example: `feat(team): add public team directory and profile slice`

## 3. Code Review Checklist
- Matches approved SRS requirements (`FR-*`, `NFR-*`, `D-*`) with zero unapproved scope.
- `dotnet build` (0 warnings) and `dotnet test` pass.
- No secrets, `.env`, or raw stakeholder docs staged.
- Draft/Published isolation and `[Authorize(Roles = "Admin")]` verified.

## 4. Dependency Management
- All NuGet versions are managed centrally in `Directory.Packages.props`.
- Any new NuGet or npm dependency must be free/open-source (MIT/Apache-2.0/BSD), actively maintained, and justified against `NFR-02` (bundle/memory footprint).
