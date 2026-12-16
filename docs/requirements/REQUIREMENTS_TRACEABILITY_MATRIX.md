# Requirements Traceability Matrix (SRS v0.8 ↔ Prototype V2 ↔ Production)

**Coverage Classification**: `Complete` | `Partial` | `Missing` | `Simulated` | `Out of Scope`

The `Coverage` column describes the historical V2 prototype. Current production
acceptance evidence is maintained in `docs/reports/PHASE_06_07_FINAL_VERIFICATION.md`;
the Phase 06 implementation now includes the DB-backed publication paths,
server-generated Arabic social cards, sitemap/robots endpoints, and optimized
WebP image derivatives referenced in the production column below.

| SRS ID | Requirement Summary | V2 Prototype Screen / Component | Coverage | Missing / Simulated in V2 | Production Implementation & Acceptance | Task ID |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-01** | Homepage (intro, CTAs, published featured items) | `home` (`/?page=home`) | **Partial** | Uses static `initial` array | Query published items via `Application` handler + `OutputCache` | `TASK-004` |
| **FR-02** | Consistent nav, mobile menu, footer, 404 | Shared header/footer + `404` | **Complete** (UI) | Client-side hash/query routing | ASP.NET Core Layout + `/error/404`, `/error/500` | `TASK-003` |
| **FR-03, FR-04** | About Us (S1/S4 pitch, 4 areas, 4 audiences, scroll motion) | `about` (`/?page=about`) | **Partial** | Uses CSS reveal; needs GSAP + final S4 copy approval | Razor view + GSAP `ScrollTrigger` + `prefers-reduced-motion` | `TASK-005` |
| **FR-05, FR-06** | Contact channels (`S4`) + Contact Form -> `Forasak.eg@gmail.com` | `contact` (`/?page=contact`) | **Simulated** | Form saves to `localStorage`; no email sent | Persist to `engagement.inquiries` + SMTP delivery + rate limit | `TASK-006` |
| **FR-07, FR-08, FR-09** | Team directory, individual profiles, Share/Copy + auto OG card | `team`, `team-detail` | **Simulated** | Browser canvas PNG preview; no server OG meta tags | DB-backed profiles + `SkiaSharp`/`HarfBuzzSharp` `/og/team/{slug}.png` | `TASK-007`, `TASK-011` |
| **FR-10, FR-11, FR-12** | Content Hub (5 types, color+label, live filter, detail, PDFs) | `content`, `content-detail` | **Simulated** | Client-side JS array filter; static sample PDFs | Partial/JSON endpoint `/content/filter` + CMS-uploaded PDFs | `TASK-008` |
| **FR-13, FR-14, FR-15** | Support Us (bank/wallet display, 4 non-financial options, form) | `support` (`/?page=support`) | **Simulated** | Placeholder bank/wallet; local-only form | Approved `SiteSettings` bank/wallet + DB/SMTP inquiry | `TASK-006`, `TASK-015` |
| **FR-16, FR-17** | News listing, detail, manual archive | `news`, `news-detail`, `news-archive` | **Simulated** | `localStorage` archive toggle | PostgreSQL `cms.news_items` + manual `Archive` action | `TASK-009` |
| **FR-18, FR-19** | Success Stories, detail, Share/Copy + auto OG card | `stories`, `story-detail` | **Simulated** | Illustrative stories; client PNG preview | DB-backed stories + `/og/story/{slug}.png` | `TASK-010`, `TASK-011` |
| **FR-20, FR-21, FR-22** | Mailing popup (scroll/exit-intent, 7d dismiss, demographics, CSV) | `subscribe()` modal + `admin/subscribers` | **Simulated** | `localStorage` only; no server dedup/opt-out | `POST /api/subscribers`, `engagement.subscribers`, Admin CSV | `TASK-012` |
| **FR-23, FR-24, FR-25** | Feedback widget (1–5 stars, once/visit, optional comment, stats) | `showFeedback()` + `admin/feedback` | **Simulated** | `localStorage` only; no rate limiting | `POST /api/feedback` + rate limit + Admin mean/count | `TASK-013` |
| **FR-26, FR-27, FR-28, FR-29** | Admin Auth (`Admin` only), Draft/Publish isolation, Settings, Media | `admin-login`, 12 `admin` modules | **Simulated** | Hardcoded demo login; simulated upload preview | Identity `Admin` role + `draft_*`/`published_*` + Supabase Storage | `TASK-002`, `TASK-014`, `TASK-015` |
| **UX-01..03, NFR-01..07** | RTL/LTR, WCAG 2.2 AA, GA4 consent, SEO/Sitemap, Backups | Language toggle, Cookie banner, Privacy | **Partial** | No real GA4, sitemap, Lighthouse, or axe-core pass | Consent-gated GA4, `sitemap.xml`, Playwright/axe/k6/backups | `TASK-016`, `TASK-017` |
