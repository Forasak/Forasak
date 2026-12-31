-- Run outside transactions. Only remove indexes created by this change.
SET lock_timeout = '5s';
SET statement_timeout = '10min';
DROP INDEX CONCURRENTLY IF EXISTS forasak.fs_waiting_inquiries_v1;
DROP INDEX CONCURRENTLY IF EXISTS forasak.fs_admin_recent_v1;
DROP INDEX CONCURRENTLY IF EXISTS forasak.fs_catalogue_type_recent_v1;
DROP INDEX CONCURRENTLY IF EXISTS forasak.fs_catalogue_recent_v1;
RESET lock_timeout;
RESET statement_timeout;
