# Frontend & Accessibility Guidelines (WCAG 2.2 AA)

1. **RTL-First & Logical CSS**:
   - Default `<html lang="ar" dir="rtl">`; English toggle sets `<html lang="en" dir="ltr">`.
   - Use Tailwind logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`, `start-*`, `end-*`) instead of `ml-*`/`mr-*`/`left-*`/`right-*`.
2. **Typography**:
   - Body: `Cairo` (weights 400, 500, 600, 700).
   - Display: Approved free Arabic display font (prototype uses `Readex Pro` / `Tajawal` candidate; subject to stakeholder sign-off per `OQ-02`).
3. **Accessibility (WCAG 2.2 AA, `NFR-03`)**:
   - Contrast >= 4.5:1 for normal text, >= 3:1 for large text/UI components. Note: `#32CBB8` (Turquoise) on `#FFFFFF` is decorative/accent only; pair `#1B263B` (Navy) text on `#32CBB8` or `#FFFFFF` for body text!
   - All modals (mailing popup, mobile drawer) must trap focus, close on `Escape`, and restore focus to the trigger element (`FR-02`, `FR-20`).
   - Category pills and story badges must never rely on color alone (`FR-10`, `FR-18`).
   - Every image requires meaningful `alt` text (`FR-29`).
4. **GSAP Motion (`UX-03`)**:
   - Wrap all animations in `gsap.matchMedia()` respecting `(prefers-reduced-motion: reduce)`.
   - Never use `opacity: 0` without a CSS/no-JS fallback or immediate visibility if GSAP fails. Never hijack native scroll.
