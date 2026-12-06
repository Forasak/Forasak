# UI/UX Design & Motion Specification

## 1. Brand Foundations (`S2` + Stakeholder Color Note)
- **Primary Brand Color**: Turquoise `#32CBB8`
- **Deep Contrast / Text**: Navy `#1B263B`
- **Secondary Accents**: Yellow `#F4AF42`, Coral `#DD6367`, White `#FFFFFF`
- **WCAG 2.2 AA Contrast Rules**:
  - Body text: `#1B263B` on `#FFFFFF` (14.8:1) or `#1B263B` on `#32CBB8` (7.1:1).
  - Never place `#FFFFFF` body text directly on `#32CBB8` or `#F4AF42` (insufficient contrast); reserve `#32CBB8` surfaces for `#1B263B` text or large decorative/badge accents.
- **Typography (`D-01`, `S2`)**:
  - Body: `Cairo` (Google Fonts, SIL OFL)
  - Display Candidate: `Readex Pro` (Google Fonts, SIL OFL) — geometric, modern Arabic display pairing close to `Hacen Tunisia` (pending stakeholder approval per `OQ-02`).

## 2. Creative Concept: The Bridge & Journey
- Visual storytelling (`FR-04`) uses subtle SVG bridge-arch dividers, 4-stage journey milestones (Understand -> Search -> Apply -> Excel), and clean generous whitespace (`#FFFFFF` + `#F7FAFA` soft tint).

## 3. Recommended 15-Page Figma Structure
1. Cover & Project Overview | 2. Brand Foundations | 3. Design Tokens | 4. Sitemap | 5. User Journeys | 6. Low-Fi Wireframes | 7. Component Library | 8. Arabic Desktop (`1440px`) | 9. Arabic Mobile (`360px`) | 10. English Desktop (`1440px`) | 11. English Mobile (`360px`) | 12. Admin Dashboard | 13. Interaction & Motion Specs | 14. Clickable Prototype | 15. Developer Handoff.

## 4. Motion Specification (`UX-03`, GSAP)
| Interaction | Trigger | Duration & Easing | Reduced Motion Fallback |
| :--- | :--- | :--- | :--- |
| Card Hover / Focus | `:hover` / `:focus-visible` | `200ms`, `power2.out`, `translateY(-4px)` | Border/outline highlight only |
| Scroll Section Reveal | `ScrollTrigger` (`top 85%`, `once: true`) | `450ms`, `power2.out`, `y: 20 -> 0` | Immediate `opacity: 1`, `y: 0` |
| Content Filter Transition | Category chip click | `200ms` fade/swap | Instant DOM swap |
| Mailing Popup & Drawer | Scroll >= 45% / Exit intent | `240ms`, `power3.out` | Instant show/hide; focus trap preserved |
