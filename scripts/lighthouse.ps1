[CmdletBinding()]
param(
    [string]$Url = "http://127.0.0.1:4173/?lang=en",
    [string]$ChromePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    [string]$OutputPath = ".dev\\lighthouse-report.json",
    [ValidateSet("simulate", "provided")]
    [string]$ThrottlingMethod = "simulate"
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
$reportPath = if ([IO.Path]::IsPathRooted($OutputPath)) { $OutputPath } else { Join-Path $repoRoot $OutputPath }

if (-not (Test-Path -LiteralPath $ChromePath)) {
    throw "Chromium-compatible browser not found at '$ChromePath'. Pass -ChromePath with an approved local browser executable."
}

$reportDirectory = Split-Path -Parent $reportPath
New-Item -ItemType Directory -Force -Path $reportDirectory | Out-Null
$env:CHROME_PATH = $ChromePath

Push-Location (Join-Path $repoRoot "frontend")
try {
    npx --yes lighthouse $Url --output=json --output-path=$reportPath --only-categories=performance,accessibility --throttling-method=$ThrottlingMethod --quiet --chrome-flags="--headless=new"
    if ($LASTEXITCODE -ne 0) { throw "Lighthouse execution failed." }
}
finally {
    Pop-Location
}

$report = Get-Content -LiteralPath $reportPath -Raw | ConvertFrom-Json
[pscustomobject]@{
    Url = $Url
    Performance = [math]::Round($report.categories.performance.score * 100, 1)
    Accessibility = [math]::Round($report.categories.accessibility.score * 100, 1)
    FirstContentfulPaint = $report.audits."first-contentful-paint".displayValue
    LargestContentfulPaint = $report.audits."largest-contentful-paint".displayValue
    CumulativeLayoutShift = $report.audits."cumulative-layout-shift".displayValue
    TotalBlockingTime = $report.audits."total-blocking-time".displayValue
    Report = $reportPath
} | Format-List
