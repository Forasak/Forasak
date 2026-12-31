-- Historical design only. For the deployed EF schema see ../indexes/README.md.
-- Benchmark Plan & Representative EXPLAIN (ANALYZE, BUFFERS) Queries
-- Run against local Docker PostgreSQL seeded with synthetic data (e.g. 5,000 content_items, 10,000 subscribers).
-- Do NOT fabricate results; record actual EXPLAIN output after running.

-- BENCH-01: Public Team Directory
EXPLAIN (ANALYZE, BUFFERS)
SELECT slug, published_name_ar, published_name_en, published_role_ar, published_role_en, avatar_media_id
FROM cms.team_members
WHERE status = 'Published'
ORDER BY display_order ASC, published_at DESC
LIMIT 24;

-- BENCH-02: Content Hub Filtered by Category
EXPLAIN (ANALYZE, BUFFERS)
SELECT c.slug, c.published_title_ar, c.published_summary_ar, c.published_at, cat.color_hex
FROM cms.content_items c
JOIN cms.categories cat ON cat.id = c.category_id
WHERE c.status = 'Published' AND c.category_id = '00000000-0000-0000-0000-000000000001'
ORDER BY c.published_at DESC
LIMIT 12;

-- BENCH-06: Case-Insensitive Subscriber Lookup
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, status
FROM engagement.subscribers
WHERE lower(email) = lower('Youth.Test@Example.com');

-- BENCH-07: Admin Active Subscribers CSV Export
EXPLAIN (ANALYZE, BUFFERS)
SELECT email, consented_at, age_range, study_employment_status, discovery_source
FROM engagement.subscribers
WHERE status = 'Subscribed'
ORDER BY consented_at DESC;
