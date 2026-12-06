---
name: forasak-prototype-to-razor
description: Translate Forasak-Prototype-V2 screens and components into production ASP.NET Core 10 Razor Views, ViewModels, Tailwind tokens, TypeScript modules, and GSAP animations.
---

# Skill: Prototype V2 to Production Razor Migration

- **Trigger**: Implementing any public or admin UI task (`TASK-003`..`TASK-016`) after stakeholder `D-10` approval.
- **Inputs**: `design/prototypes/v2/`, `FRONTEND_MIGRATION_STRATEGY.md`, `DESIGN_SYSTEM.md`, `PROTOTYPE_V2_REVIEW.md`.
- **Procedure**:
  1. Never copy `src/app.js` SPA routing or `localStorage` into `Forasak.Web`.
  2. Build server-rendered Razor Views/Partials bound to strongly-typed ViewModels and `.resx` resources.
  3. Reuse `design/prototypes/v2/public/media/*.webp` in `wwwroot/media/` and apply `tokens.json` (`#32CBB8`, `#006B5F`, `#1B263B`, `#F4AF42`, `#DD6367`, `Almarai` + `Cairo` + `Manrope`).
  4. Resolve logged V2 issues (`V2-ISS-02`..`V2-ISS-06`: accessible star hit targets, Arabic pluralization, cookie banner clearance, Admin sidebar `>= 1024px`).
  5. Implement GSAP `ScrollTrigger` with `gsap.matchMedia()` for `prefers-reduced-motion: reduce`.
