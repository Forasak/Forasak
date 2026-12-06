# ADR-003: Server-Rendered Razor Views + Tailwind + TypeScript + Vite + GSAP

- **Status**: Proposed
- **Date**: 2026-12-07
- **Context**: Public community/educational platform requiring fast LCP (`<= 2.5s`), strong SEO/OG metadata, Arabic RTL/LTR support, and polished motion (`UX-03`).
- **Decision**: Use ASP.NET Core MVC Razor Views for HTML rendering, compiled Tailwind CSS + TypeScript via Vite, and GSAP for scroll/card animations.
- **Alternatives Considered**: React/Next.js SPA (rejected: adds separate frontend hosting/SSR complexity and duplicates routing/validation).
- **Consequences**: Excellent SEO, minimal client bundle, direct access to ASP.NET Core localization and anti-forgery tokens.
