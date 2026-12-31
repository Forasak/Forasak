-- Operator-run only. Use a dedicated direct connection in autocommit mode.
-- PublishStatus.Published = 1. Check existing definitions and long transactions first.
SET lock_timeout = '5s';
SET statement_timeout = '10min';

CREATE INDEX CONCURRENTLY fs_catalogue_recent_v1
    ON forasak."ContentItems" ("PublishedAt" DESC, "TitleEn", "Id")
    WHERE "Status" = 1;

CREATE INDEX CONCURRENTLY fs_catalogue_type_recent_v1
    ON forasak."ContentItems" ("Type", "PublishedAt" DESC, "TitleEn", "Id")
    WHERE "Status" = 1;

CREATE INDEX CONCURRENTLY fs_admin_recent_v1
    ON forasak."ContentItems" ("UpdatedAt" DESC);

CREATE INDEX CONCURRENTLY fs_waiting_inquiries_v1
    ON forasak."Inquiries" ("Id")
    WHERE "EmailDeliveryStatus" = 'AwaitingSender';

RESET lock_timeout;
RESET statement_timeout;
