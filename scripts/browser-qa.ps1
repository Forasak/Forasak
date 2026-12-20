[CmdletBinding()]
param(
    [string]$BaseUrl = "http://localhost:5173",
    [ValidateSet("chromium", "msedge")]
    [string]$BrowserChannel = "msedge"
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
$frontendRoot = Join-Path $repoRoot "frontend"

if (-not (Test-Path (Join-Path $frontendRoot "node_modules"))) {
    throw "Frontend dependencies are missing. Run npm ci in frontend first."
}

$env:FORASAK_E2E_BASE_URL = $BaseUrl
$env:FORASAK_BROWSER_CHANNEL = $BrowserChannel
Push-Location $frontendRoot
try {
    npm run test:e2e
    if ($LASTEXITCODE -ne 0) { throw "Playwright browser QA failed." }
}
finally {
    Pop-Location
}
