---
name: forasak-codex-handoff
description: Prepare or review an OpenAI Codex implementation prompt and handle SRS change control.
---

# Skill: Codex Prompt Generation & SRS Change Control

- **Trigger**: Preparing the next implementation task for Codex or evaluating a requirement change.
- **Inputs**: `DEVELOPMENT_PLAN.md`, `prompts/codex/IMPLEMENTATION_TEMPLATE.md`, `PROJECT_STATUS.md`.
- **Procedure**:
  1. Select the highest-priority unblocked `TASK-*` from `DEVELOPMENT_PLAN.md`.
  2. Populate the matching template in `prompts/codex/` with exact SRS IDs, affected files, exclusions, and required tests.
  3. If a requirement changes, log it in `DECISION_LOG.md` and `REQUIREMENTS_TRACEABILITY_MATRIX.md` after stakeholder approval.
