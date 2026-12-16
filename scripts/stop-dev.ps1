[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$repository = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$runtimeDirectory = Join-Path $repository ".dev"

function Get-DescendantProcessIds([int]$RootId) {
    $children = @(Get-CimInstance Win32_Process -Filter "ParentProcessId = $RootId" -ErrorAction SilentlyContinue)
    foreach ($child in $children) {
        $child.ProcessId
        Get-DescendantProcessIds $child.ProcessId
    }
}

foreach ($name in @("backend.pid", "frontend.pid")) {
    $pidFile = Join-Path $runtimeDirectory $name
    if (-not (Test-Path $pidFile)) { continue }
    $rootId = [int](Get-Content -Raw -LiteralPath $pidFile)
    $processIds = @($rootId) + @(Get-DescendantProcessIds $rootId) | Select-Object -Unique
    foreach ($processId in ($processIds | Sort-Object -Descending)) {
        $process = Get-CimInstance Win32_Process -Filter "ProcessId = $processId" -ErrorAction SilentlyContinue
        if ($process -and $process.CommandLine -and $process.CommandLine.Contains($repository)) {
            Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
        }
    }
    Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
}

Write-Output "Forasak development processes started by this workspace were stopped."
