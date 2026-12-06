# Cross-Cutting Strategies & API Contracts

## 1. Error Handling Strategy
- **Public Pages**: Custom error pages (`/error/404`, `/error/500`) localized in Arabic/English with recovery links (`FR-02`). Stack traces are never shown outside `Development`.
- **JSON Endpoints** (`/api/subscribers`, `/api/feedback`, `/api/content/filter`): Return RFC 7807 `ProblemDetails` on validation/rate-limit errors (`400`, `429`) so client-side TypeScript can preserve form input and display field-specific messages (`FR-06`, `FR-21`).

## 2. Caching Strategy (Azure F1 Optimization)
- Use ASP.NET Core `OutputCache` (`VaryByQueryKeys`, `VaryByHeader: Cookie` or culture route/cookie) for public pages (`/`, `/about`, `/team`, `/content`, `/news`, `/stories`).
- Tag cache entries by module (`"team"`, `"content"`, `"news"`, `"stories"`, `"settings"`). Admin publish/unpublish/archive actions evict the corresponding tag immediately.
- Never cache `/admin/**`, `/api/subscribers`, `/api/feedback`, or POST endpoints.

## 3. Localization Strategy (`D-01`, `NFR-01`)
- **Default Culture**: `ar-EG` (`dir="rtl"`, `lang="ar"`).
- **Secondary Culture**: `en-US` (`dir="ltr"`, `lang="en"`).
- **Language Toggle**: Switches culture cookie (`CookieRequestCultureProvider`) and reloads the **same URL path** (`NFR-01`).
- **UI Strings**: `.resx` resource files in `Forasak.Web`.
- **CMS Content**: Explicit `*_ar` and `*_en` columns in PostgreSQL for bilingual fields (`FR-27`).

## 4. API & Form Endpoints Contract Summary
| Endpoint | Method | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/content/filter` | `GET` | Public | Returns partial HTML/JSON for category filtering without full reload (`FR-11`) |
| `/contact` | `POST` | Public (AntiForgery + RateLimit) | Persists inquiry + sends email to `Forasak.eg@gmail.com` (`FR-06`) |
| `/support` | `POST` | Public (AntiForgery + RateLimit) | Persists support inquiry + sends email (`FR-15`) |
| `/api/subscribers` | `POST` | Public (AntiForgery + RateLimit) | Subscribes email + consent + optional demographics (`FR-21`) |
| `/api/feedback` | `POST` | Public (AntiForgery + RateLimit) | Submits 1–5 star rating + optional comment (`FR-24`) |
| `/og/team/{slug}.png`, `/og/story/{slug}.png` | `GET` | Public (Published only) | Generates/serves shareable Arabic-capable OG image card (`D-08`) |
| `/admin/subscribers/export` | `GET` | `Admin` | Streams RFC 4180 UTF-8 BOM CSV of subscribers (`FR-22`) |
