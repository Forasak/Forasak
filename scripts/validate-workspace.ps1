# Forasak Local Environment Validation Script
$ErrorActionPreference = "Stop"

Write-Host "=== Forasak Workspace Validation ===" -ForegroundColor Cyan
dotnet --version
node -v
npm -v
git --version

Write-Host "`nBuilding .NET solution..." -ForegroundColor Cyan
dotnet build --configuration Release

Write-Host "`nRunning tests..." -ForegroundColor Cyan
dotnet test --no-build --configuration Release

Write-Host "`nChecking Docker daemon..." -ForegroundColor Cyan
try {
    docker info --format "Docker Server: {{.ServerVersion}}"
} catch {
    Write-Warning "Docker daemon is not running. Start Docker Desktop before running 'docker compose up -d'."
}

Write-Host "`nValidation complete." -ForegroundColor Green
