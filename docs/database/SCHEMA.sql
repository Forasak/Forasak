-- Forasak proposed Phase 05 logical schema.
-- Review artifact only: do not apply to production from this file.

create schema if not exists cms;
create schema if not exists engagement;
create schema if not exists audit;

create table if not exists cms.categories (
  id uuid primary key,
  slug varchar(120) not null unique,
  name_ar varchar(160) not null,
  name_en varchar(160) not null,
  color_hex char(7) not null,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists cms.media_assets (
  id uuid primary key,
  storage_key varchar(512) not null unique,
  content_type varchar(100) not null,
  size_bytes bigint not null check (size_bytes > 0),
  alt_text_ar varchar(500) not null,
  alt_text_en varchar(500) not null,
  created_at timestamptz not null default now()
);

create table if not exists engagement.subscribers (
  id uuid primary key,
  email varchar(320) not null unique,
  status varchar(30) not null check (status in ('Subscribed', 'OptedOut', 'Deleted')),
  consented_at timestamptz not null,
  opted_out_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ix_subscribers_status_consent
  on engagement.subscribers (status, consented_at desc);
