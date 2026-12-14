# Forasak — frontend

This is the existing Forasak React + TypeScript + Tailwind frontend, migrated from the design prototype into a dedicated application. It uses local brand media, typed development data/services, responsive Arabic RTL and English LTR layouts, public and admin route surfaces, GSAP/ScrollTrigger reveals, Motion-ready feature boundaries, and reduced-motion support.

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
- `src/data.ts` — bilingual mock content.
- `src/services.ts` — asynchronous mock service boundary.
- `src/index.css` — Tailwind entry, tokens, motion, and reduced-motion behavior.
- `public/media/` — official local logo, illustrations, and sample PDFs.

## Boundary

Mock services are intentionally local and are not production API implementations. Site appearance configuration is wired to the development API; authentication, content persistence, email delivery, uploads, database writes, analytics consent loading and real integrations remain Phase 06/backend dependencies.
