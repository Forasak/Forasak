---
name: forasak-frontend-rtl-a11y
description: Build responsive Arabic-first RTL / English LTR Razor + Tailwind + TypeScript + GSAP UI meeting WCAG 2.2 AA.
---

# Skill: Frontend RTL/LTR, Motion & Accessibility

- **Trigger**: Implementing or updating Razor views, Tailwind styles, TypeScript, or GSAP animations (after `D-10` prototype approval).
- **Inputs**: `DESIGN_SPECIFICATION.md`, `FRONTEND_GUIDELINES.md`, `design/tokens/tokens.json`.
- **Procedure**:
  1. Use Tailwind logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`).
  2. Enforce `#1B263B` text on `#32CBB8` or `#FFFFFF` for WCAG 2.2 AA contrast.
  3. Wrap GSAP animations in `gsap.matchMedia()` for `prefers-reduced-motion: reduce`; no scroll hijacking.
  4. Verify keyboard navigation, focus traps on modals, and `360/768/1024/1440px` layouts.
