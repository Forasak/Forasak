# PostgreSQL Database Architecture & ERD

## 1. Schema Organization (Logical Separation, `FR-27` / Section 7.2)

This document is the approved logical target. The applied EF Core physical schema uses the `forasak` PostgreSQL schema and currently includes the `AdminAuditEvents` table for protected administrative mutation history; see `docs/database/DATABASE_DESIGN.md` and the final verification report for the authoritative applied model.
- `cms`: Publicly publishable domain entities (`categories`, `media_assets`, `team_members`, `content_items`, `news_items`, `success_stories`, `site_settings`).
- `engagement`: Private user submissions (`subscribers`, `feedback_submissions`, `inquiries`).
- `identity`: ASP.NET Core Identity tables (`asp_net_users`, `asp_net_roles`, etc.) — single `Admin` role (`D-02`).
- `audit`: Administrative action & consent audit trail (`admin_audit_logs`).

## 2. Conceptual & Logical ERD

```mermaid
erDiagram
  MEDIA_ASSETS ||--o{ TEAM_MEMBERS : "avatar"
  MEDIA_ASSETS ||--o{ CONTENT_ITEMS : "cover_or_pdf"
  MEDIA_ASSETS ||--o{ NEWS_ITEMS : "cover"
  MEDIA_ASSETS ||--o{ SUCCESS_STORIES : "cover"
  CATEGORIES ||--o{ CONTENT_ITEMS : "categorizes"

  CATEGORIES {
    uuid id PK
    varchar slug UK
    varchar name_ar
    varchar name_en
    varchar color_hex
    int display_order
    boolean is_active
  }

  MEDIA_ASSETS {
    uuid id PK
    varchar storage_key UK
    varchar content_type
    bigint size_bytes
    varchar alt_text_ar
    varchar alt_text_en
    timestamptz created_at
  }

  TEAM_MEMBERS {
    uuid id PK
    varchar slug UK
    varchar status
    uuid avatar_media_id FK
    varchar draft_name_ar
    varchar draft_name_en
    varchar published_name_ar
    varchar published_name_en
    int display_order
    timestamptz published_at
    uint xmin
  }

  CONTENT_ITEMS {
    uuid id PK
    varchar slug UK
    uuid category_id FK
    varchar status
    uuid cover_media_id FK
    uuid guide_pdf_media_id FK
    varchar draft_title_ar
    varchar published_title_ar
    varchar external_resource_url
    timestamptz published_at
    uint xmin
  }

  NEWS_ITEMS {
    uuid id PK
    varchar slug UK
    varchar status
    uuid cover_media_id FK
    varchar draft_title_ar
    varchar published_title_ar
    timestamptz event_date
    timestamptz published_at
    uint xmin
  }

  SUCCESS_STORIES {
    uuid id PK
    varchar slug UK
    varchar status
    uuid cover_media_id FK
    varchar draft_title_ar
    varchar published_title_ar
    varchar external_project_url
    timestamptz published_at
    uint xmin
  }

  SUBSCRIBERS {
    uuid id PK
    citext email UK
    varchar status
    timestamptz consented_at
    varchar age_range
    varchar study_employment_status
    varchar discovery_source
  }

  FEEDBACK_SUBMISSIONS {
    uuid id PK
    smallint rating
    text comment
    timestamptz created_at
  }

  INQUIRIES {
    uuid id PK
    varchar inquiry_type
    varchar sender_name
    varchar sender_email
    varchar category
    text message
    varchar email_delivery_status
    timestamptz created_at
  }
```

## 3. Core Design Patterns
1. **Primary Keys**: Application-generated `UUIDv7` (`uuid`) for time-ordered B-Tree locality and zero-roundtrip ID generation.
2. **Draft vs. Published Isolation (`ADR-004`)**: Every publishable entity has `status` (`Draft | Published | Archived`) plus paired `draft_*` and `published_*` columns. Public queries filter `status = 'Published'` and select **only** `published_*` columns.
3. **Bilingual Strategy (`D-01`)**: Explicit `*_ar` and `*_en` columns per text attribute (3NF compliant, simple EF Core projection, zero EAV join overhead).
4. **Optimistic Concurrency**: PostgreSQL system column `xmin` mapped via EF Core `.IsRowVersion()` to prevent lost updates without extra column storage.
5. **Connection & Security**:
   - Least-privilege roles: `forasak_migrator` (DDL) vs `forasak_app` (DML only: `SELECT, INSERT, UPDATE, DELETE`).
   - Production (Supabase): Connect via IPv4-compatible Pooler with `SSL Mode=Require;Trust Server Certificate=false` and bounded Npgsql pool (`Max Pool Size=15`).
