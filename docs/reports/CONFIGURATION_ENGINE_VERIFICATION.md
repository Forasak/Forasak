# Configuration Engine Verification

## Local end-to-end result

The local development API was started at `http://localhost:5180` with the development key from `appsettings.Development.json`.

1. Admin Appearance Studio loaded `/admin/settings` and showed `Central API connected`.
2. A primary color was changed to `#234567`.
3. Save Draft returned a success state and the server draft endpoint returned revision `5` with `#234567`.
4. Before publication, a separate public browser tab retained the prior published color.
5. Publish returned revision `6`.
6. A fresh public browser tab loaded `#234567` from the public endpoint without a frontend rebuild.
7. Rollback to revision `2` returned revision `7` and restored `#123456`.
8. The public endpoint returned the rollback revision.

The public endpoint uses ETag revalidation and `Cache-Control: public, no-cache, must-revalidate`; the client requests `cache: no-cache`, refetches on focus, and polls every 30 seconds.

Screenshot evidence: [public homepage](screenshots/remediation_public_home.png) and [authenticated appearance studio](screenshots/remediation_admin_settings.png).

## Security checks

The admin endpoints require `X-Forasak-Admin-Key`; a missing or invalid key returns `401`. The public endpoint exposes only published configuration. Unsafe `javascript:` and `data:text/html` values and invalid theme colors are rejected.

Direct local checks returned `401` for an unauthenticated admin request and returned the public endpoint's weak ETag (`W/"1"`) with `Cache-Control: public, no-cache, must-revalidate`. Conditional `304` behavior is implemented in `SiteConfigurationController` and is covered by the browser provider's revalidation path.

## Blocker

The local adapter is file-backed because Docker Desktop is not running and no PostgreSQL service is listening on port 5432. This is not evidence of PostgreSQL persistence or production readiness. The required EF Core/Npgsql adapter, migrations, authenticated Identity, and audit database are pending.
