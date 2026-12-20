@echo off
setlocal
cd /d "%~dp0"
where dotnet >nul 2>&1 || (echo Install the .NET 10 SDK first. & goto failed)
where npm >nul 2>&1 || (echo Install Node.js and npm first. & goto failed)
if not exist frontend\node_modules\.bin\vite.cmd (
    call npm --prefix frontend ci --no-audit --no-fund
    if errorlevel 1 goto failed
)
set "FORASAK_DEV_API=http://127.0.0.1:5075"
set "VITE_API_BASE_URL=http://127.0.0.1:5173"
set "ASPNETCORE_ENVIRONMENT=Development"
set "ASPNETCORE_URLS=%FORASAK_DEV_API%"
echo Building the API...
dotnet build src\Forasak.Web
if errorlevel 1 goto failed
echo Starting the API and checking the database...
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $p=Start-Process dotnet -ArgumentList 'run --no-build --no-launch-profile --project src/Forasak.Web' -PassThru; for($n=0;$n -lt 90;$n++){Start-Sleep -Seconds 1; if($p.HasExited){exit 1}; try{if((Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 -Uri ($env:FORASAK_DEV_API+'/healthz')).Content.Trim() -eq 'Healthy'){exit 0}}catch{}}; exit 1"
if errorlevel 1 (
    echo API did not become ready. Check the API window or run dotnet run --project src\Forasak.Web --no-launch-profile
    goto failed
)
echo Database and API ready. Keep both windows open.
cd frontend
call node_modules\.bin\vite.cmd --host 127.0.0.1 --port 5173 --strictPort --open
if errorlevel 1 goto failed
exit /b 0
:failed
pause
exit /b 1
