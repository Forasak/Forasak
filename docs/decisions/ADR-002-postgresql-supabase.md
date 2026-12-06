# ADR-002: PostgreSQL on Supabase Free Tier + Local Docker

- **Status**: Proposed
- **Date**: 2026-12-07
- **Context**: Need a free, relational database with strong transactional integrity and zero licensing cost.
- **Decision**: Use PostgreSQL 17 via Docker locally (`docker-compose.yml`) and Supabase Free Tier in production, accessed exclusively through EF Core + Npgsql from `Forasak.Infrastructure`.
- **Alternatives Considered**: SQLite in-app (rejected: Azure F1 local disk is ephemeral/unsuitable for concurrent writes/backups); Azure SQL Free/Serverless (viable fallback if Supabase limits are hit, but PostgreSQL is the primary baseline).
- **Consequences**: Must manage Supabase 500 MB DB limit, 7-day inactivity pause, and IPv4 pooler routing (`RSK-03`, `RSK-04`).
