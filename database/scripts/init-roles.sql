-- Local Docker PostgreSQL Initialization: Least-Privilege Roles
-- Mounted into /docker-entrypoint-initdb.d/01-init-roles.sql

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'forasak_migrator') THEN
    CREATE ROLE forasak_migrator LOGIN PASSWORD 'CHANGE_ME_LOCAL_MIGRATOR_ONLY';
  END IF;

  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'forasak_app') THEN
    CREATE ROLE forasak_app LOGIN PASSWORD 'CHANGE_ME_LOCAL_DEV_ONLY';
  END IF;
END
$$;

CREATE SCHEMA IF NOT EXISTS cms AUTHORIZATION forasak_migrator;
CREATE SCHEMA IF NOT EXISTS engagement AUTHORIZATION forasak_migrator;
CREATE SCHEMA IF NOT EXISTS identity AUTHORIZATION forasak_migrator;
CREATE SCHEMA IF NOT EXISTS audit AUTHORIZATION forasak_migrator;

GRANT USAGE ON SCHEMA cms, engagement, identity, audit TO forasak_app;
ALTER DEFAULT PRIVILEGES FOR ROLE forasak_migrator IN SCHEMA cms, engagement, identity, audit
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO forasak_app;
ALTER DEFAULT PRIVILEGES FOR ROLE forasak_migrator IN SCHEMA cms, engagement, identity, audit
  GRANT USAGE, SELECT ON SEQUENCES TO forasak_app;
