$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$webProject = Join-Path $repoRoot 'src\Forasak.Web\Forasak.Web.csproj'

if (-not (Test-Path -LiteralPath $webProject)) {
    throw "Forasak.Web project was not found at $webProject"
}

$secretListing = dotnet user-secrets list --project $webProject 2>$null
$hasAdminEmail = [bool]($secretListing | Select-String -Pattern '^Forasak:AdminEmail\s*=')
$hasAdminPassword = [bool]($secretListing | Select-String -Pattern '^Forasak:AdminPassword\s*=')
if ($LASTEXITCODE -ne 0 -or -not $hasAdminEmail -or -not $hasAdminPassword) {
    throw 'Configure Forasak:AdminEmail and Forasak:AdminPassword with dotnet user-secrets before reconciliation.'
}

Write-Host 'Reconciling the existing local Admin identity with the configured secret (password values are not displayed)...'
dotnet run --no-launch-profile --environment ASPNETCORE_ENVIRONMENT=Development --project $webProject -- --reconcile-admin-password
if ($LASTEXITCODE -ne 0) {
    throw 'Admin password reconciliation failed.'
}

Write-Host 'Admin password reconciliation completed.'
