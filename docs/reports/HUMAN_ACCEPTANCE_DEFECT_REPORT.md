# Human Acceptance Defect Report

Audit date: 2026-12-14. Branch: `feature/phase-04-05-design-architecture`.

| ID | Severity | Expected | Actual before remediation | Root cause | Corrective action | Regression evidence |
|---|---|---|---|---|---|---|
| HA-01 | High | Approved Arabic/English fonts render and can be verified | CSS declared Cairo only; no local assets | Prototype relied on fallback typography | Added local Cairo, Almarai, Manrope, and IBM Plex Mono assets plus `@font-face` declarations | Browser `document.fonts.check("16px Cairo")` true; computed body font is `Cairo` |
| HA-02 | High | Join Community performs a configured navigation action | Button opened a subscription modal and had no destination configuration | CTA was hard-wired to mock behavior | Added typed `navigation.community` config and internal/external link rendering | Browser link resolves to `/contact?lang=en` |
| HA-03 | High | Floating communication control opens useful configured channels | Floating button only opened feedback modal | No channel model or open state | Added configurable communication channels, open/close menu, keyboard label, safe external targets | Browser widget toggles `aria-expanded` and exposes contact action |
| HA-04 | High | Motion is visibly present but accessible | IntersectionObserver/CSS reveal was not reliably visible as premium motion | No motion engine/configuration/lifecycle | Added GSAP/ScrollTrigger scoped reveals, hero drift/orbs, page transitions, preset controls, reduced-motion override | GSAP dependency present; scroll reveal and `data-motion-preset=balanced` observed in browser |
| HA-05 | Medium | Actionable controls do something meaningful | Admin “Mock editor opened” and “Test interaction” alerts | Prototype placeholders | Replaced alerts with navigation or removed fake test action; documented remaining non-production modules | Browser route changes and no placeholder alert claims remain |
| HA-06 | High | Admin metrics reflect stored data | `+128` subscribers and `+4` feedback were fabricated | Mock summary added arbitrary display values | Removed fabricated offsets; labels now reflect development dataset boundary | Source audit of `services.ts`; build passes |
| HA-07 | Critical | Global settings persist centrally and publish explicitly | No config endpoint; mock services/in-memory arrays only | Phase boundary incorrectly deferred architecture | Added validated config API, draft/publish/history/rollback, ETag provider, admin appearance studio | Two-tab draft/publish/rollback regression; see configuration report |
| HA-08 | Critical | Production admin security and PostgreSQL persistence are real | Login explicitly bypassed auth; no DB integration | Backend was scaffold only | Added server-checked local development key and persistence adapter contract; production Identity/PostgreSQL remain blocked and are not claimed complete | Unauthorized/missing key returns 401; Docker/port 5432 blocker recorded |

The previous completion reports were inaccurate for HA-01–HA-08 because they treated build, screenshots, and route counts as proof of human acceptance.
