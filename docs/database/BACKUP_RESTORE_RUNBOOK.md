# PostgreSQL Backup and Restore Runbook

This runbook is the controlled recovery procedure for Forasak PostgreSQL databases. It is intentionally separate from application startup: the application applies forward EF Core migrations, while database backup and restore are operator-owned release activities.

## Safety rules

- Never restore over production as a test. Use a new disposable PostgreSQL database or an isolated Supabase project.
- Keep connection strings and backup files out of Git, issue trackers, terminal transcripts, and CI logs.
- Use a credential with only the permissions required for the environment being backed up or restored.
- Record the backup filename, database environment, operator, UTC timestamp, migration head, and validation result in the release record.
- A restore is destructive to the destination. Confirm the destination explicitly before running `pg_restore --clean`.

## Tooling check

The release workstation must have matching PostgreSQL client tools available:

```powershell
pg_dump --version
pg_restore --version
```

The verified local release workstation has `pg_dump` and `pg_restore` 18.4. The major version should be equal to or newer than the server major version; use the provider's documented client image in CI when the production server differs.

## Create a custom-format backup

Set the connection string in the current PowerShell process from an approved secret store. Do not paste it into a command or commit it:

```powershell
$env:FORASAK_BACKUP_CONNECTION_STRING = '<set from the approved secret store>'
$backupDirectory = Join-Path (Resolve-Path '.').Path '.dev\backups'
New-Item -ItemType Directory -Force -Path $backupDirectory | Out-Null
$backupPath = Join-Path $backupDirectory ('forasak-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.dump')

pg_dump `
  --format=custom `
  --no-owner `
  --file=$backupPath `
  --dbname=$env:FORASAK_BACKUP_CONNECTION_STRING

Get-Item -LiteralPath $backupPath | Select-Object FullName, Length, LastWriteTimeUtc
Remove-Item Env:FORASAK_BACKUP_CONNECTION_STRING
```

The custom format preserves schema/data/catalog metadata and is suitable for selective or complete `pg_restore` operations. Store the resulting file only in the approved encrypted backup location.

## Restore into an isolated destination

Create a new empty disposable database first, then set its connection string in the current process. The destination must not be the source database:

```powershell
$env:FORASAK_RECOVERY_CONNECTION_STRING = '<isolated destination from the approved secret store>'
$backupPath = (Resolve-Path '.dev\backups\forasak-YYYYMMDD-HHMMSS.dump').Path

pg_restore `
  --clean `
  --if-exists `
  --no-owner `
  --dbname=$env:FORASAK_RECOVERY_CONNECTION_STRING `
  $backupPath

Remove-Item Env:FORASAK_RECOVERY_CONNECTION_STRING
```

After restore, run the normal migration and smoke checks against the isolated destination:

```powershell
dotnet ef migrations list --project .\src\Forasak.Infrastructure\Forasak.Infrastructure.csproj --startup-project .\src\Forasak.Web\Forasak.Web.csproj
dotnet test --configuration Release --no-restore
.\scripts\live-api-smoke.ps1 -BaseUrl 'https://<isolated-api-host>'
```

Validate at minimum that `/healthz` is healthy, the migration head is present, published content is readable, an admin can authenticate, and the restored database contains the expected configuration/content counts. Remove or expire the disposable destination according to the environment's retention policy after the rehearsal.

## Release evidence

Attach the backup checksum, restore target identifier, migration head, smoke-test result, and operator/timestamp to the release record. The current Phase 06/07 verification report remains conditional until an authorized isolated restore rehearsal is completed.
