# Codex Bug Fix Template

Read `prompts/codex/MASTER_CONTEXT.md` and `AGENTS.md`.

- **Bug ID / Issue**: `<Issue #>`
- **Related SRS ID**: `<FR/NFR>`
- **Observed Behavior**: `<Actual error/behavior>`
- **Expected Behavior**: `<Per SRS>`
- **Instructions**:
  1. Write a failing regression test reproducing the bug first.
  2. Implement the minimal, clean fix without unrelated refactoring.
  3. Run `dotnet build` and `dotnet test` and report actual output.
