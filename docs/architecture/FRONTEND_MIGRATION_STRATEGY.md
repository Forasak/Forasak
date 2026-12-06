# Production Frontend Architecture & Prototype-to-Razor Migration Strategy

## 1. Core Principle
`design/prototypes/v2/` is a **visual & interaction specification**, NOT production architecture. Production `Forasak.Web` uses **server-rendered ASP.NET Core 10 MVC Razor Views**, **Tailwind CSS**, **TypeScript**, **Vite**, and **GSAP**.

## 2. Prototype Disposition Matrix (Reuse vs. Refactor vs. Discard)

| Prototype Artifact (`design/prototypes/v2/`) | Disposition | Production Target in `src/Forasak.Web/` |
| :--- | :--- | :--- |
| `public/media/*.webp` (`logo.webp`, `bridge.webp`, `community.webp`, `guide.webp`, `session.webp`) | **Reuse** | `wwwroot/media/` (serve locally; crisp, small WebP files) |
| `docs/STITCH_DESIGN_SYSTEM.md` & CSS variables (`#32CBB8`, `#006B5F`, `#1B263B`, `#F4AF42`, `#DD6367`) | **Refactor** | `ClientApp/src/styles/app.css` + Tailwind `@theme` tokens (`tokens.json`) |
| `src/app.js` HTML template strings | **Discard & Rewrite** | Razor Layouts (`_Layout.cshtml`, `_AdminLayout.cshtml`), Views, Partials (`_ResourceCard.cshtml`, `_MemberCard.cshtml`), ViewModels |
| `src/app.js` client-side router (`?page=...`) | **Discard** | ASP.NET Core Attribute/Conventional Routing (`/`, `/about`, `/content/{slug}`, `/admin/...`) |
| `src/app.js` `localStorage` DB & `adminLogin()` | **Discard** | `ForasakDbContext` (PostgreSQL) + ASP.NET Core Identity (`Admin` role) |
| `src/app.js` popup/feedback/filter/modal/cookie UX logic | **Refactor to TypeScript** | `ClientApp/src/modules/` (`mailing-popup.ts`, `feedback-widget.ts`, `content-filter.ts`, `cookie-consent.ts`, `motion.ts` with GSAP) |
| `src/data.js` bilingual strings | **Discard (Illustrative only)** | PostgreSQL `*_ar` / `*_en` CMS content + `.resx` UI localization resources |
| `scripts/demo.mjs` & `preview` screen index | **Discard** | Not included in production `Forasak.Web` |

## 3. Production Razor & Route Inventory
- **Layouts**: `Views/Shared/_Layout.cshtml` (Public, `dir="@(isRtl ? "rtl" : "ltr")"`), `Views/Shared/_AdminLayout.cshtml` (Admin CMS).
- **Partials / View Components**: `_Header.cshtml`, `_Footer.cshtml`, `_CookieBanner.cshtml`, `_MailingPopup.cshtml`, `_FeedbackWidget.cshtml`, `_ResourceCard.cshtml`, `_SharePanel.cshtml`, `_Pagination.cshtml`.
- **Public Routes**: `/`, `/about`, `/contact`, `/team`, `/team/{slug}`, `/content`, `/content/{slug}`, `/news`, `/news/archive`, `/news/{slug}`, `/stories`, `/stories/{slug}`, `/support`, `/privacy`, `/error/{code}`, `/sitemap.xml`, `/robots.txt`.
- **Admin Routes (`[Authorize(Roles = "Admin")]`)**: `/admin/login`, `/admin`, `/admin/team`, `/admin/content`, `/admin/categories`, `/admin/news`, `/admin/stories`, `/admin/media`, `/admin/subscribers`, `/admin/survey`, `/admin/feedback`, `/admin/inquiries`, `/admin/settings`.
