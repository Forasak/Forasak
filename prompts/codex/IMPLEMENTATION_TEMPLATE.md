# Codex Implementation Task Template

Read `prompts/codex/MASTER_CONTEXT.md` and `AGENTS.md` first.

- **Task ID**: `TASK-XXX`
- **Title**: `<Short Title>`
- **Branch**: `feat/TASK-XXX-<slug>`
- **Related SRS IDs**: `FR-XX`, `NFR-XX`, `D-XX`
- **Dependencies**: `<Completed Task IDs>`

## Scope
- `<Bullet list of exact deliverables>`

## Explicit Exclusions
- `<What must NOT be implemented in this task>`

## Affected Modules & Expected Files
- `src/Forasak.Domain/...`
- `src/Forasak.Application/...`
- `src/Forasak.Infrastructure/...`
- `src/Forasak.Web/...`
- `tests/...`

## Acceptance Criteria & Required Tests
1. `<Criteria 1>`
2. `dotnet build` passes with 0 warnings; `dotnet test` passes.
