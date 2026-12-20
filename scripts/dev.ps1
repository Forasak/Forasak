[CmdletBinding()]
param(
    [switch]$NoFrontend
)

$ErrorActionPreference = "Stop"
$repository = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$backendProject = Join-Path $repository "src\Forasak.Web\Forasak.Web.csproj"
$frontendDirectory = Join-Path $repository "frontend"
$runtimeDirectory = Join-Path $repository ".dev"
$backendOutput = Join-Path $runtimeDirectory "backend.out.log"
$backendError = Join-Path $runtimeDirectory "backend.err.log"
$frontendOutput = Join-Path $runtimeDirectory "frontend.out.log"
$frontendError = Join-Path $runtimeDirectory "frontend.err.log"

function Assert-Command([string]$Name) {
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Required command '$Name' was not found on PATH."
    }
}

function Assert-PortFree([int]$Port) {
    $listener = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue
    if ($listener) {
        $owners = $listener | Select-Object -ExpandProperty OwningProcess -Unique
        throw "Port $Port is already in use by process $($owners -join ', '). Stop only that development process or choose a free port."
    }
}

function Wait-ForBackend {
    $deadline = (Get-Date).AddSeconds(45)
    do {
        try {
            $response = Invoke-WebRequest -Uri "https://localhost:7158/healthz" -SkipCertificateCheck -UseBasicParsing -TimeoutSec 3
            if ($response.StatusCode -eq 200) { return }
        } catch { }
        Start-Sleep -Milliseconds 500
    } while ((Get-Date) -lt $deadline)
    throw "The backend did not become healthy within 45 seconds. See $backendOutput and $backendError."
}

Assert-Command "dotnet"
Assert-Command "npm"
if (-not (Test-Path $backendProject)) { throw "Backend project not found: $backendProject" }
if (-not (Test-Path $frontendDirectory)) { throw "Frontend directory not found: $frontendDirectory" }
$backendAlreadyHealthy = $false
try {
    $health = Invoke-WebRequest -Uri "https://localhost:7158/healthz" -SkipCertificateCheck -UseBasicParsing -TimeoutSec 3
    $backendAlreadyHealthy = $health.StatusCode -eq 200
} catch { }
$frontendAlreadyHealthy = $false
if (-not $NoFrontend) {
    try {
        $frontendCheck = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 3
        $frontendAlreadyHealthy = $frontendCheck.StatusCode -eq 200
    } catch { }
}
if (-not $backendAlreadyHealthy) {
    Assert-PortFree 7158
    Assert-PortFree 5075
}
if (-not $NoFrontend -and -not $frontendAlreadyHealthy) { Assert-PortFree 5173 }

$secretKeys = @(dotnet user-secrets list --project $backendProject 2>$null | ForEach-Object { if ($_ -match "^(.+?)\s*=") { $Matches[1].Trim() } })
if ("ConnectionStrings:Forasak" -notin $secretKeys) { throw "Missing local User Secret: ConnectionStrings:Forasak" }
if ("Forasak:AdminEmail" -notin $secretKeys) { throw "Missing local User Secret: Forasak:AdminEmail" }
if ("Forasak:AdminPassword" -notin $secretKeys) { throw "Missing local User Secret: Forasak:AdminPassword" }

New-Item -ItemType Directory -Force -Path $runtimeDirectory | Out-Null
Remove-Item -LiteralPath $backendOutput, $backendError, $frontendOutput, $frontendError -Force -ErrorAction SilentlyContinue

if (-not $backendAlreadyHealthy) {
    $backendArguments = "run --no-launch-profile --environment ASPNETCORE_ENVIRONMENT=Development --project `"$backendProject`" --urls `"https://localhost:7158;http://localhost:5075`""
    $backend = Start-Process -FilePath "dotnet" -ArgumentList $backendArguments -WorkingDirectory $repository -RedirectStandardOutput $backendOutput -RedirectStandardError $backendError -PassThru -WindowStyle Hidden
    Set-Content -LiteralPath (Join-Path $runtimeDirectory "backend.pid") -Value $backend.Id
}
try {
    if (-not $backendAlreadyHealthy) { Wait-ForBackend }
    if (-not $NoFrontend -and -not $frontendAlreadyHealthy) {
        $frontend = Start-Process -FilePath "npm.cmd" -ArgumentList @("run", "dev", "--", "--host", "127.0.0.1") -WorkingDirectory $frontendDirectory -RedirectStandardOutput $frontendOutput -RedirectStandardError $frontendError -PassThru -WindowStyle Hidden
        Set-Content -LiteralPath (Join-Path $runtimeDirectory "frontend.pid") -Value $frontend.Id
    }
} catch {
    & (Join-Path $PSScriptRoot "stop-dev.ps1")
    throw
}

Write-Output "Forasak development environment is running."
Write-Output "Frontend: http://localhost:5173"
Write-Output "Backend:  https://localhost:7158"
Write-Output "Health:   https://localhost:7158/healthz"
Write-Output "Admin:    http://localhost:5173/admin/login?lang=ar"
Write-Output "Stop:     .\scripts\stop-dev.ps1"
