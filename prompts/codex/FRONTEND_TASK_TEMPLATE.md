# Codex Frontend Task Template

> **Gate Check**: Confirm stakeholder approval of `design/prototypes/index.html` (`D-10`) before implementing production Razor UI.

Read `prompts/codex/MASTER_CONTEXT.md`, `AGENTS.md`, `docs/design/DESIGN_SPECIFICATION.md`, and `docs/engineering/FRONTEND_GUIDELINES.md`.

- **Task ID**: `TASK-XXX`
- **Screen / Component**: `<Route & View>`
- **Requirements**:
  1. Arabic RTL default (`dir="rtl"`) + English LTR toggle (`dir="ltr"`).
  2. Tailwind logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`).
  3. WCAG 2.2 AA contrast (`#1B263B` text on `#FFFFFF` or `#32CBB8`), keyboard nav, focus traps, alt text.
  4. GSAP animations wrapped in `gsap.matchMedia()` for `prefers-reduced-motion: reduce`.
  5. Verify at `360px`, `768px`, `1024px`, and `1440px`.
