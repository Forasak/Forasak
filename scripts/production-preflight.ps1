[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"

function Get-Setting([string]$Name) {
    $item = Get-Item -Path "Env:$Name" -ErrorAction SilentlyContinue
    if ($null -eq $item) { return "" }
    return [string]$item.Value
}

function Has-Placeholder([string]$Value) {
    return [string]::IsNullOrWhiteSpace($Value) -or $Value -match "CHANGE_ME|YOUR_PROJECT_REF|SET_LOCALLY|localhost|127\.0\.0\.1"
}

$errors = [System.Collections.Generic.List[string]]::new()
$environment = Get-Setting "ASPNETCORE_ENVIRONMENT"
if ([string]::IsNullOrWhiteSpace($environment) -or $environment -eq "Development") {
    $errors.Add("ASPNETCORE_ENVIRONMENT must be a non-Development environment.")
}

foreach ($name in @(
    "ConnectionStrings__Forasak",
    "Forasak__AdminEmail",
    "Forasak__AdminPassword",
    "Supabase__Url",
    "Supabase__ServiceRoleKey",
    "Supabase__StorageBucket",
    "Supabase__PublicStorageBaseUrl",
    "Email__Host",
    "Email__Username",
    "Email__Password",
    "Email__FromAddress",
    "Email__ToAddress"
)) {
    $value = Get-Setting $name
    if (Has-Placeholder $value) { $errors.Add("$name is missing or still contains a development placeholder.") }
}

$supabaseUrl = Get-Setting "Supabase__Url"
if (-not [string]::IsNullOrWhiteSpace($supabaseUrl) -and $supabaseUrl -notmatch "^https://") {
    $errors.Add("Supabase__Url must use HTTPS.")
}
$publicStorageUrl = Get-Setting "Supabase__PublicStorageBaseUrl"
if (-not [string]::IsNullOrWhiteSpace($publicStorageUrl) -and $publicStorageUrl -notmatch "^https://") {
    $errors.Add("Supabase__PublicStorageBaseUrl must use HTTPS.")
}

$corsOrigins = @(Get-ChildItem Env: -ErrorAction SilentlyContinue | Where-Object { $_.Name -match "^Cors__Origins__\d+$" } | ForEach-Object { [string]$_.Value })
if (-not $corsOrigins.Count) {
    $corsJson = Get-Setting "Cors__Origins"
    if (-not [string]::IsNullOrWhiteSpace($corsJson)) {
        try { $corsOrigins = @($corsJson | ConvertFrom-Json) } catch { $errors.Add("Cors__Origins must be a valid JSON array or use Cors__Origins__0, Cors__Origins__1, and so on.") }
    }
}
if (-not $corsOrigins.Count) { $errors.Add("At least one deployed CORS origin is required.") }
foreach ($origin in $corsOrigins) {
    if ([string]::IsNullOrWhiteSpace([string]$origin) -or [string]$origin -notmatch "^https://") {
        $errors.Add("Every production CORS origin must be a non-empty HTTPS origin.")
        break
    }
}

if ($errors.Count) {
    Write-Error ("Production preflight failed:`n - " + ($errors -join "`n - "))
    exit 1
}

Write-Output "Production preflight passed: PostgreSQL, administrator seed, Supabase Storage, SMTP, HTTPS CORS, and non-Development environment settings are present."
