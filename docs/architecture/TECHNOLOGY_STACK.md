# Technology Stack & Compatibility Verification

> **Verification Date**: 2026-12-07 | **Constraint**: Zero additional infrastructure budget (`$0`).

## 1. Backend
- **Runtime / SDK**: .NET 10 LTS (`10.0.401` verified installed).
- **Web Framework**: ASP.NET Core MVC + Razor Views (`net10.0`).
- **Authentication**: ASP.NET Core Identity (`Admin` role only per `D-02`).
- **ORM / Driver**: Entity Framework Core 10 + `Npgsql.EntityFrameworkCore.PostgreSQL`.
- **OG Image Generation (`D-08`)**: `SkiaSharp` + `SkiaSharp.HarfBuzz` with the Cairo font and explicit Windows/Linux native assets; published team/story cards are generated server-side with Arabic shaping/BiDi.

## 2. Frontend
- **Templating**: Server-rendered Razor Views (SEO-friendly, fast LCP, low JS overhead).
- **Styling**: Tailwind CSS (logical properties `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*` for seamless RTL/LTR).
- **Scripting & Build**: TypeScript + Vite (bundled into `wwwroot/dist/`).
- **Motion**: GSAP (`gsap`, `ScrollTrigger`) with `gsap.matchMedia()` for `prefers-reduced-motion: reduce`.

## 3. Database & Storage
- **Engine**: PostgreSQL 17 (local Docker `postgres:17-alpine`; Supabase Free Tier managed PostgreSQL).
- **Free-Tier Limits (Subject to Ongoing Provider Terms)**:
  - Supabase Free Tier: 500 MB database, 1 GB file storage, 5 GB egress/month, project pauses after 7 days of inactivity, direct DB host is IPv6 by default (use **Transaction/Session Pooler** for IPv4 compatibility from Azure App Service).
  - Azure App Service F1: 60 CPU minutes/day, 1 GB RAM, 1 GB disk, no custom domain SSL on F1 (free `*.azurewebsites.net` HTTPS subdomain included per `D-11`).

## 4. Testing & Quality
- **Unit / Integration / E2E**: xUnit (`2.9.3` verified), `Testcontainers.PostgreSql` (requires Docker), Playwright (.NET or Node) + `@axe-core/playwright`.
- **Performance & Security**: Lighthouse CI, `k6`, OWASP ZAP baseline scan.
