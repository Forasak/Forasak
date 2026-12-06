# Forasak Design System (Aligned with Prototype V2 & Official Identity)

## 1. Color System (Turquoise-First, WCAG 2.2 AA)
- **Official Brand Palette**:
  - Turquoise: `#32CBB8` (Brand hero/accents; pair **only** with Navy `#1B263B` text, never white text)
  - Deep Turquoise (`primary`): `#006B5F` (Accessible white-text buttons, links, active states; hover `#005048`)
  - Deep Navy (`navy`): `#1B263B` (Primary text, dark bands, Admin sidebar)
  - Golden Yellow: `#F4AF42` (Workshops/highlights; pair with `#1B263B` or `#452B00`)
  - Coral: `#DD6367` (Articles/stories/alerts; pair with `#1B263B` or `#650716`, error `#A5393F` for white text)
  - Surfaces: `#FFFFFF` (Canvas), `#F7FEFB` (Low), `#E9F9F5` (Mint tint), `#F4F8F7` (Soft), `#DBE8E5` (Border line)

## 2. Typography & Font Licensing Review
- **Arabic Display**: `Almarai` (Google Fonts, **SIL Open Font License 1.1** — free for commercial/web use; selected as free alternative to `Hacen Tunisia` per SRS Section 8.1).
- **Arabic Body**: `Cairo` (Google Fonts, **SIL Open Font License 1.1** — matches official brand guide `S2`).
- **English**: `Manrope` (Google Fonts, **SIL Open Font License 1.1**).
- **Admin Monospace**: `IBM Plex Mono` (SIL OFL 1.1).
- **Production Recommendation**: Self-host `.woff2` subsets in `wwwroot/fonts/` via Vite/static assets to eliminate external Google Fonts latency and improve `LCP <= 2.5s` (`NFR-02`) and privacy.

## 3. Layout, Breakpoints & Components
- **Breakpoints**: `360px` (compact mobile), `390px` (standard mobile), `768px` (tablet), `1024px` (laptop / Admin drawer threshold), `1440px` (desktop `max-w-[1240px]`).
- **Components**: Primary/Outline/Teal/Dark/Danger Buttons (`min-height: 48px`), Category Chips (color + icon + visible text label), Resource & Team Cards (`18px` radius, `1px` border), Modals (`<dialog>` with focus trap & `Escape`), Toast (`aria-live="polite"`), Admin Tables (`overflow-x-auto`).
- **Motion (`UX-03`)**: Production uses GSAP + `ScrollTrigger` wrapped in `gsap.matchMedia()` for `(prefers-reduced-motion: reduce)`.
