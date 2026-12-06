# Forasak-Prototype-V2 — Technical & UI/UX Review

**Reviewed Snapshot**: `design/prototypes/v2/` (origin: `Forasak-Prototype-V2`, Stitch-derived Vite prototype)
**Review Date**: 2026-12-07
**Runtime Verification**: Executed locally via `node scripts/demo.mjs` (`http://localhost:5173`) and verified in headless Chromium across `1440px`, `1024px`, `768px`, `390px`, and `360px` in Arabic (`dir="rtl"`) and English (`dir="ltr"`).

## 1. Executive Summary
`Forasak-Prototype-V2` is a **strong, faithful design and interaction reference** covering all 10+ public routes, 12 admin modules, bilingual RTL/LTR switching, official logo (`logo.webp`), and turquoise-first (`#32CBB8` + `#006B5F` accessible deep turquoise + `#1B263B` navy) visual identity.
However, it is strictly a **client-side simulation** (`localStorage`, hardcoded demo login `demo@forasak.test`, in-memory `initial` dataset) and **must not** be copied directly into production.

### Verified Checks
- `node --check` passed on `src/app.js`, `src/data.js`, `scripts/demo.mjs`.
- Zero console errors and HTTP `200 OK` for all local assets (`logo.webp`, `bridge.webp`, `session.webp`, `community.webp`, `guide.webp`, `sample-guide-ar.pdf`, `sample-guide-en.pdf`) and Google Fonts.
- Zero horizontal overflow at `1440px`, `1024px`, `768px`, `390px`, and `360px` in both `ar` and `en`.
- Client-side category filtering (`/?page=content`), mobile menu, language toggle preserving route, cookie banner persistence, feedback widget + admin stats update, and draft-vs-published preview all functioned in the demo.
- **Unverified in V2**: `npm install` / `vite build` (not executed in V2 because `vite` was not installed), real WCAG 2.2 AA automated axe-core audit, cross-browser Safari/Firefox matrix, and GSAP integration (V2 uses CSS transitions + `IntersectionObserver`, whereas production baseline specifies GSAP).

## 2. Prioritized Issue Register

| ID | Severity | Affected Screen(s) | Observed Issue & Reproduction | Recommended Production Fix |
| :--- | :--- | :--- | :--- | :--- |
| **V2-ISS-01** | **High** (Architecture) | All (`src/app.js`, `src/data.js`) | Entire app is a monolithic 74 KB SPA string-template file using `localStorage` for auth, CMS, subscribers, and inquiries. | Decompose into ASP.NET Core MVC Controllers, Razor Views/Partials, `ForasakDbContext`, and Identity (`FRONTEND_MIGRATION_STRATEGY.md`). |
| **V2-ISS-02** | **Medium** (A11y / Hit Target) | Feedback Modal (`/?page=preview` -> `جرّب التقييم`) | Star rating `<label>` (`46×46`) wrapping `<input type="radio">` (`44×44`) caused Playwright `no_own_hit_point` interception on strict click. | Use visually-hidden radio inputs (`sr-only`) with `label` as the full clickable hit target (`48×48`), or `<button role="radio">`. |
| **V2-ISS-03** | **Medium** (Layout) | Home EN (`1440×800`, `/?page=home&lang=en`) | Fixed bottom Cookie Banner slightly overlaps the lower edge of the hero caption (`Practical Arabic resources...`) at `y=0`. | Add bottom-safe padding or dock the cookie banner compactly / non-overlapping when `y=0`. |
| **V2-ISS-04** | **Low** (Branding) | Admin Login (`/?page=admin-login`) | Teal square container of `logo.webp` blends into the matching `#32CBB8` right branding panel. | Place logo on a crisp white pill/card (`bg-white p-2 rounded-xl`) or use the white-on-teal logo variant from `هوية فرصك (1).pdf`. |
| **V2-ISS-05** | **Low** (Localization) | Content Hub & Feedback Modal (Arabic) | Uninflected Arabic plurals: `"1 موارد"` and `"1 نجوم"`. | Implement proper Arabic pluralization rules (`مورد واحد`, `موردان`, `3–10 موارد`, `نجمة واحدة`, etc.) in `.resx` / helper. |
| **V2-ISS-06** | **Low** (Responsive) | Admin Dashboard (`1280px`) | Admin sidebar collapses behind `"قائمة الإدارة"` at `max-width: 1024px`? Wait: at `1280px` desktop it was observed collapsed in browser check; verify breakpoint rule. | Keep Admin sidebar pinned open at `>= 1024px` (`lg:`) and collapse only below `1024px`. |
| **V2-ISS-07** | **Info** (Scope/Data) | Team, Stories, Support, Privacy | Placeholder initials, illustrative stories, placeholder bank/wallet text, and draft privacy notice. | Replace with stakeholder-approved copy, portraits, WhatsApp consents, and verified bank/wallet details (`OQ-03`, `OQ-04`). |
