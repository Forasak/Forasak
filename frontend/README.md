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
npm run test:unit          # unit and component tests
npm run build
npm run preview
npm run audit
```

## Source map

- `src/main.tsx` — React entry point.
- `src/App.tsx` — router boundary and overlay state.
- `src/components.tsx` — shared design-system components and public/admin shells.
- `src/pages.tsx` — public and admin screen implementations.
- `src/types.ts` — typed domain and submission models.
- `src/features/administration/` — TanStack Table-backed admin views.
- `src/services.ts` — API client for published content, engagement, authentication and admin data.
- `src/index.css` — Tailwind entry, tokens, motion, and reduced-motion behavior.
- `public/media/` — approved local brand assets and fallback guide artwork.

## Boundary

The frontend expects the ASP.NET Core API at `/api/v1`; the workspace startup script proxies this path to the HTTPS backend at `https://localhost:7158` during development. The backend requires PostgreSQL for persistence and does not silently fall back to an in-memory or local-file store.

For integrated local verification from the repository root, use `scripts\dev.ps1`, then run `npm run test:e2e` from this directory. Authenticated browser cases require `FORASAK_ADMIN_EMAIL` and `FORASAK_ADMIN_PASSWORD` in the current process only.
