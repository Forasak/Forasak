# Deployment and Rollback Runbook

## Normal deployment

1. Work in a remote clone of `https://github.com/Forasak/Forasak`; do not use the outdated local checkout.
2. Keep secrets in Azure/Vercel settings and validate `git diff --check`.
3. Push the intended branch. The GitHub workflows run .NET build/tests, frontend checks, dependency audits, publish the Web project, and deploy Azure.
4. Vercel deploys the connected repository commit to Production.
5. Verify the exact SHA in both GitHub Actions and the Vercel deployment.
6. Run:

```powershell
Invoke-WebRequest https://forasak-api-epfadtgxdcg4atdp.italynorth-01.azurewebsites.net/livez
Invoke-WebRequest https://forasak-api-epfadtgxdcg4atdp.italynorth-01.azurewebsites.net/healthz
Invoke-WebRequest https://forasak.vercel.app/robots.txt
Invoke-WebRequest https://forasak.vercel.app/sitemap.xml
```

7. Run browser smoke tests for public routes, admin login/refresh/logout, CORS/CSRF, and the relevant CMS operation.

## Rollback

Prefer reverting the bad commit on the remote branch so both deployment systems converge on one auditable SHA:

```powershell
git fetch origin
git switch chore/project-initialization
git revert <bad-sha>
git push origin chore/project-initialization
```

Wait for the new GitHub CI/Azure deployment and Vercel deployment to complete. Verify the new SHA and repeat health, auth, database, Storage, and email smoke checks. Do not use `git reset --hard` on shared history.

For an emergency Azure-only rollback, use the Azure deployment history to select the last known-good artifact, then immediately reconcile the GitHub/Vercel commit so the platforms do not drift. Record the artifact SHA and rollback time.

## Database rollback and restore

Application rollback does not reverse database migrations. Use the controlled procedure in `docs/database/BACKUP_RESTORE_RUNBOOK.md`: restore only into an explicitly isolated destination first, run migrations and health checks, validate published content/admin access, and obtain an operator decision before any destructive production restore.

## Evidence required for every release

- Commit SHA and branch.
- CI and Azure deployment URLs/conclusions.
- Vercel deployment URL/status.
- Artifact contents (`Forasak.Web.dll`, runtimeconfig, CA certificate).
- `/livez`, `/healthz`, CORS, CSRF, login, and anonymous admin checks.
- Backup identifier/checksum if a backup was made.
- Any FAILED, BLOCKED, or NOT TESTED acceptance item.
