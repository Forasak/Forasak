---
name: forasak-security-qa
description: Run security review, automated xUnit/Playwright/axe-core tests, and release readiness checks.
---

# Skill: Security Review, Testing & Release Readiness

- **Trigger**: Completing a feature, preparing a PR, or preparing a release.
- **Inputs**: `SECURITY_ARCHITECTURE.md`, `TESTING_STRATEGY.md`, `OPERATIONS_AND_COST_ANALYSIS.md`.
- **Procedure**:
  1. Verify `[Authorize(Roles = "Admin")]` on `/admin/**`, `[ValidateAntiForgeryToken]` on POSTs, and rate limiting on public forms.
  2. Verify no secrets or `.env` files are tracked in Git.
  3. Run `dotnet build --configuration Release` and `dotnet test`.
  4. Run Playwright + `@axe-core/playwright` and Lighthouse/k6 checks for release candidates.
