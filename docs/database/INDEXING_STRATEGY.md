# PostgreSQL Indexing & Performance Strategy

Every index below is tied to a concrete SRS query pattern. Unused or speculative indexes are prohibited to minimize write amplification and storage within Supabase's 500 MB free tier.

## Index Catalog

| Index Name | Table & Columns | Type | Supported Query / Pattern | Benefit | Write/Storage Overhead | Validation Benchmark |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ux_team_slug` | `cms.team_members (slug)` | Unique B-Tree | `/team/{slug}` lookup | O(log N) lookup + slug uniqueness | Minimal (small table) | `EXPLAIN (ANALYZE, BUFFERS)` on 1k rows |
| `ix_team_published_order` | `cms.team_members (display_order, published_at DESC) INCLUDE (slug, published_name_ar, published_name_en, published_role_ar, published_role_en, avatar_media_id) WHERE status = 'Published'` | Partial Covering B-Tree | `/team` directory listing (`FR-07`) | Index-only scan for public directory; excludes drafts/archived | Very low (only published rows) | `BENCH-01` |
| `ix_content_pub_cat_date` | `cms.content_items (category_id, published_at DESC) WHERE status = 'Published'` | Partial Composite B-Tree | `/content?category=...` filter & pagination (`FR-10`, `FR-11`) | Eliminates sort + filters drafts out of index | Low; updated only on publish/category change | `BENCH-02` |
| `ix_content_pub_date` | `cms.content_items (published_at DESC) WHERE status = 'Published'` | Partial B-Tree | `/content` "All" listing ordered by newest | Fast keyset/limit pagination | Low | `BENCH-03` |
| `ix_news_pub_date` | `cms.news_items (published_at DESC) WHERE status = 'Published'` | Partial B-Tree | `/news` chronological listing (`FR-16`) | Excludes drafts & manually archived news | Very low | `BENCH-04` |
| `ix_stories_pub_date` | `cms.success_stories (published_at DESC) WHERE status = 'Published'` | Partial B-Tree | `/stories` listing (`FR-18`) | Fast public listing | Very low | `BENCH-05` |
| `ux_subscribers_email_lower` | `engagement.subscribers (lower(email))` | Unique Expression B-Tree | Duplicate prevention & upsert on signup (`FR-21`) | Case-insensitive uniqueness without `citext` extension dependency | Low (single email column) | `BENCH-06` |
| `ix_subscribers_active_consent` | `engagement.subscribers (consented_at DESC) WHERE status = 'Subscribed'` | Partial B-Tree | Admin CSV export & active subscriber count (`FR-22`) | Skips opted-out rows | Low | `BENCH-07` |
| `ix_feedback_created_at` | `engagement.feedback_submissions (created_at DESC)` | B-Tree | Admin feedback pagination (`FR-25`) | Ordered page scan without full sort | Minimal | `BENCH-08` |
| `ix_inquiries_unhandled` | `engagement.inquiries (created_at DESC) WHERE is_handled = false` | Partial B-Tree | Admin unhandled inquiries queue (`FR-28`) | Keeps admin inbox fast as handled rows grow | Very low | `BENCH-09` |

## Notes on GIN / Full-Text Search
- Public search is **optional/out of v1 baseline** (`FR-11`). Therefore, **no GIN indexes** are created in v1 to avoid unnecessary RAM/disk overhead on Supabase Free Tier. If search is approved later, add a `tsvector` + GIN index with a dedicated migration and benchmark.

## N+1 & EF Core Rules
- Always use `.AsNoTracking()` + `.Select(...)` projections on public endpoints.
- Use keyset pagination `(published_at, id) < (@lastDate, @lastId)` for large lists instead of deep `OFFSET`.
