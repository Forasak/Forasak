# Forasak — frontend

This is the Forasak React + TypeScript + Tailwind frontend. It uses local brand media, API-backed public/admin workflows, responsive Arabic RTL and English LTR layouts, GSAP/ScrollTrigger reveals, and reduced-motion support.

## Run locally

```powershell
npm ci
npm run dev
```

Open `http://localhost:5173/`.

## Useful commands

```powershell
npm run typecheck
npm run build
npm run preview
```

## Source map

- `src/main.tsx` — React entry point.
- `src/App.tsx` — router boundary and overlay state.
- `src/components.tsx` — shared design-system components and public/admin shells.
- `src/pages.tsx` — public and admin screen implementations.
- `src/types.ts` — typed domain and submission models.
- `src/features/administration/` — TanStack Table and Recharts-backed admin views.
- `src/services.ts` — API client for published content, engagement, authentication and admin data.
- `src/index.css` — Tailwind entry, tokens, motion, and reduced-motion behavior.
- `public/media/` — official local logo, illustrations, and sample PDFs.

## Boundary

The frontend expects the ASP.NET Core API at `/api/v1`; Vite proxies this path to `http://localhost:5180` during development. The backend must be configured with PostgreSQL for persistence. The local no-connection fallback is intentionally non-persistent and is not a production mode.
