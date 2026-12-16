# Site Configuration Architecture

## Runtime flow

```text
Admin Studio -> authenticated admin API -> validated draft -> atomic publish
                                              |                |
                                      version history       audit boundary
                                              |
Public browser <- GET /api/v1/site-config + ETag <- published configuration
```

The frontend `ConfigProvider` applies only approved semantic CSS variables. Runtime values do not become Tailwind class names, CSS, or JavaScript. Unsafe URL schemes and invalid colors are rejected by both the client validation helper and the server adapter.

## Implemented local contract

- `GET /api/v1/site-config` is public and read-only.
- `GET /api/v1/admin/site-config` returns the draft for the development admin key.
- `POST /api/v1/admin/site-config/draft` validates and persists a revision.
- `POST /api/v1/admin/site-config/publish` publishes the validated draft.
- `GET /api/v1/admin/site-config/history` returns prior published snapshots.
- `POST /api/v1/admin/site-config/rollback/{revision}` restores a prior valid snapshot as a new revision.
- Optimistic concurrency is enforced through the revision number; stale writes return `409`.
- Public responses carry weak ETags and `Cache-Control: no-cache, must-revalidate`.
- The client refetches on window focus and every 30 seconds.

## Persistence boundary

The production adapter is `PostgresSiteConfigurationStore`, backed by the `SiteConfigurationVersions` table and the configured PostgreSQL connection. It validates and persists drafts, publishes immutable revisions, supports rollback and ETags, and does not expose private administrator values through the public endpoint. No file-backed or in-memory configuration store is registered in the production execution path.
