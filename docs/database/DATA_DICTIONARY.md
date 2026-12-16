# Data Dictionary & Retention Policies (Approved Logical Baseline)

The tables and column names below describe the approved logical SRS baseline, not a verbatim dump of the current EF Core physical model. The applied model is authoritative in `src/Forasak.Infrastructure/Persistence/ForasakDbContext.cs` and the final verification report; current audit persistence is `forasak.AdminAuditEvents`.

## 1. `cms` Schema

### `cms.categories`
| Column | Type | Constraints | Purpose |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK | Category identifier |
| `slug` | `varchar(80)` | NOT NULL, UNIQUE | URL-safe identifier (`sessions`, `workshops`, etc.) |
| `name_ar` / `name_en` | `varchar(100)` | NOT NULL | Bilingual visible label (`FR-10`) |
| `color_hex` | `char(7)` | NOT NULL, CHECK `^#[0-9A-Fa-f]{6}$` | Brand-derived badge color (`FR-10`) |
| `display_order` | `int` | NOT NULL DEFAULT 0 | Filter chip ordering |
| `is_active` | `boolean` | NOT NULL DEFAULT true | Soft visibility toggle |

### `cms.media_assets`
| Column | Type | Constraints | Purpose |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK | Media asset identifier |
| `storage_key` | `varchar(255)` | NOT NULL, UNIQUE | Object key in Supabase Storage / local disk |
| `asset_kind` | `varchar(20)` | NOT NULL, CHECK (`Image`, `GuidePdf`) | Distinguishes images vs guide PDFs (`D-03`) |
| `mime_type` | `varchar(100)` | NOT NULL | Validated MIME (`image/webp`, `application/pdf`, etc.) |
| `size_bytes` | `bigint` | NOT NULL, CHECK `> 0` | File size enforcement (`FR-29`) |
| `alt_text_ar` / `alt_text_en` | `varchar(250)` | NOT NULL (for images) | Accessibility alt text (`FR-29`, `NFR-03`) |
| `created_at` | `timestamptz` | NOT NULL DEFAULT `now()` | Upload timestamp |

### `cms.team_members`, `cms.content_items`, `cms.news_items`, `cms.success_stories`
All four share:
- `id uuid PK`, `slug varchar(160) NOT NULL UNIQUE`, `status varchar(20) NOT NULL CHECK (status IN ('Draft','Published','Archived'))`
- `has_unpublished_changes boolean NOT NULL DEFAULT false`
- `draft_*` and `published_*` bilingual columns (`title`/`name`, `summary`, `body`, etc.)
- `published_at timestamptz NULL`, `created_at timestamptz NOT NULL`, `updated_at timestamptz NOT NULL`
- Specific fields:
  - `team_members`: `role_ar/en`, `quote_ar/en`, `contributions_ar/en`, `accent_color_hex`, `linkedin_url`, `avatar_media_id`, `display_order`
  - `content_items`: `category_id FK`, `presenter_ar/en`, `duration_minutes int`, `learning_outcomes_ar/en`, `external_resource_url`, `cover_media_id`, `guide_pdf_media_id`
  - `news_items`: `event_date timestamptz`, `is_featured boolean`, `external_url`, `cover_media_id` (archived manually only per `FR-17`)
  - `success_stories`: `beneficiary_name_ar/en`, `outcome_ar/en`, `external_project_url`, `cover_media_id`

## 2. `engagement` Schema & Retention (`D-09`, `NFR-05`)

| Table | Key Columns | Retention Policy |
| :--- | :--- | :--- |
| `engagement.subscribers` | `id`, `email` (unique case-insensitive), `status` (`Subscribed`/`OptedOut`), `consented_at`, `opted_out_at`, `age_range`, `study_employment_status`, `discovery_source` | Kept until subscriber opts out or requests deletion (`D-09`) |
| `engagement.feedback_submissions` | `id`, `rating` (`CHECK rating BETWEEN 1 AND 5`), `comment`, `created_at` | Kept until deleted by Admin (`D-09`) |
| `engagement.inquiries` | `id`, `inquiry_type` (`Contact`/`Support`), `sender_name`, `sender_email`, `subject_or_category`, `message`, `email_delivery_status`, `is_handled`, `created_at` | Kept until deleted by Admin (`D-09`) |
