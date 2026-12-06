# Backend & PostgreSQL Compatibility Review (Prototype V2)

## 1. Summary
All 12 Admin modules and 10+ Public routes in `Forasak-Prototype-V2` map cleanly onto the existing PostgreSQL 4-schema architecture (`cms`, `engagement`, `identity`, `audit`) with **zero breaking schema redesigns** required.

## 2. Entity & Workflow Mapping

| V2 Prototype Feature | PostgreSQL Table(s) | Compatibility & Required Adjustments |
| :--- | :--- | :--- |
| Content Hub (`5` fixed types in V2) | `cms.categories`, `cms.content_items` | Production supports extensible `cms.categories` (`FR-10`) seeded with the 5 approved types (`sessions`, `workshops`, `courses`, `articles`, `guides`). |
| Draft / Published / Archive | `draft_*`, `published_*`, `status`, `has_unpublished_changes` | V2 simulates draft/public separation; production enforces it via `ADR-004` + `xmin` optimistic concurrency. |
| Team & Story OG Share Cards | `cms.team_members`, `cms.success_stories` | V2 generates PNG on client `<canvas>`; production generates crawler-accessible `/og/team/{slug}.png` & `/og/story/{slug}.png` via `SkiaSharp` + `HarfBuzzSharp` (`POC-06`). |
| Media & Guide PDFs | `cms.media_assets` | V2 simulates upload preview; production validates magic bytes, size limits, generates WebP derivatives, and stores in Supabase Storage / local dev disk (`FR-29`). |
| Mailing List & Demographics | `engagement.subscribers` | V2 uses `localStorage`; production uses `lower(email)` unique index (`ux_subscribers_email_lower`), `consented_at`, opt-out token, and streaming CSV export. |
| Feedback (1–5 stars) | `engagement.feedback_submissions` | Add IP rate limiting (`RateLimiter`) in production (`FR-24`). |
| Contact & Support Inquiries | `engagement.inquiries` | Persist to DB first (`BR-10`), then dispatch SMTP email to `Forasak.eg@gmail.com`. |
| Site Settings (`bank`, `wallet`) | `cms.site_settings` | Store bilingual `bank_details_ar/en`, `wallet_details_ar/en`, and `about`/`home` approved copy. |

## 3. Supabase & Azure F1 Constraints
- Keep `OutputCache` enabled on public read endpoints (`/`..`/stories`) with tag-based eviction on Admin publish/unpublish/archive to stay well within Azure F1's 60 CPU min/day and Supabase's connection limits.
