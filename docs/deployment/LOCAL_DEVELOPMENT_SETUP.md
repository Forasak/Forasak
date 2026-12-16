# Local Development Setup & Environment Configuration

## 1. Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/) (`10.0.401` or compatible `10.0.x`)
- [Node.js](https://nodejs.org/) (`>= 20 LTS`) and `npm`
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (optional, for local PostgreSQL 17)
- Git (`>= 2.40`)

## 2. Setup Steps
```powershell
# 1. Clone and switch to the development branch
git clone https://github.com/Forasak/Forasak.git
cd Forasak
git checkout feature/phase-04-05-design-architecture

# 2. Configure local User Secrets (the password is entered locally and is never printed)
dotnet user-secrets init --project src/Forasak.Web/Forasak.Web.csproj
$pgPassword = Read-Host "Supabase PostgreSQL password (hidden)" -AsSecureString
$adminPassword = Read-Host "Local Forasak Admin password (hidden, 12+ chars)" -AsSecureString
$pgBstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($pgPassword)
$adminBstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($adminPassword)
try {
  $pgPlain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pgBstr)
  $adminPlain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($adminBstr)
  dotnet user-secrets set "ConnectionStrings:Forasak" "Host=aws-0-eu-west-1.pooler.supabase.com;Port=5432;Database=postgres;Username=postgres.azepvtpfwqwcaivlcmhp;Password=$pgPlain;SSL Mode=Require;Maximum Pool Size=5" --project src/Forasak.Web/Forasak.Web.csproj
  dotnet user-secrets set "Forasak:AdminEmail" "admin@forasak.local" --project src/Forasak.Web/Forasak.Web.csproj
  dotnet user-secrets set "Forasak:AdminPassword" $adminPlain --project src/Forasak.Web/Forasak.Web.csproj
}
finally {
  if ($pgBstr) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pgBstr) }
  if ($adminBstr) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($adminBstr) }
  $pgPlain = $null; $adminPlain = $null
  $pgPassword.Dispose(); $adminPassword.Dispose()
}

# Do not put the password in .env, appsettings, source, logs, or Git.
# `.env.example` contains only a non-secret reference template.

# 3. Optional: start local PostgreSQL instead of using Supabase
# docker compose up -d

# If the existing development database already contains admin@forasak.local
# and the configured secret was changed, reconcile its Identity hash once.
.\scripts\reconcile-admin-password.ps1

# 4. Restore, build, and run tests
dotnet restore
dotnet build
dotnet test

# 5. Start the complete environment from the repository root
.\scripts\dev.ps1

# Stop only the processes started by that script
.\scripts\stop-dev.ps1

# Run `npm ci` once in `frontend` and `dotnet restore` once before first startup
# when the dependencies are not already restored.
```

## 3. Configuration Precedence
1. `appsettings.json` (non-sensitive defaults only)
2. `appsettings.Development.json` (dev logging/local behavior)
3. `.env` / Environment Variables / `dotnet user-secrets` (local secrets — never committed)
4. Azure App Service Application Settings (production secrets)

## 4. EF Core migration workflow

The web application requires the configured PostgreSQL connection and applies reviewed EF Core migrations at startup. It does not use `EnsureCreated` or silently fall back to an in-memory provider. Isolated tests may still configure EF Core InMemory explicitly in their own test fixtures.

```powershell
dotnet tool install --global dotnet-ef --version 10.0.16
dotnet ef migrations add InitialSupabase --project src/Forasak.Infrastructure/Forasak.Infrastructure.csproj --startup-project src/Forasak.Web/Forasak.Web.csproj --context ForasakDbContext --output-dir Persistence/Migrations
dotnet ef migrations script --idempotent --project src/Forasak.Infrastructure/Forasak.Infrastructure.csproj --startup-project src/Forasak.Web/Forasak.Web.csproj --context ForasakDbContext --output migration-review.sql
dotnet ef database update --project src/Forasak.Infrastructure/Forasak.Infrastructure.csproj --startup-project src/Forasak.Web/Forasak.Web.csproj --context ForasakDbContext
```

Review the generated migration and SQL script before applying them. Never use `database drop`, `EnsureDeleted`, or a destructive reset against Supabase.

## 5. Local URLs and external services

- Frontend: `http://localhost:5173`
- Backend: `https://localhost:7158`
- Backend HTTP fallback: `http://localhost:5075`
- Health: `https://localhost:7158/healthz`
- Admin login: `http://localhost:5173/admin/login?lang=ar`

The Vite development proxy targets `https://localhost:7158` with certificate
validation relaxed only inside the local proxy because the ASP.NET Core
developer certificate is not trusted by Node. Production HTTPS validation is
not changed. If Windows permits it, trust the certificate once with
`dotnet dev-certs https --trust`.

The same local proxy forwards `/og/*`, `/robots.txt`, and `/sitemap.xml` to the
backend so crawler-facing social cards and discovery files can be verified from
the frontend origin. A production reverse proxy must preserve those routes on
the public origin as well as `/api/*`.

Development uses `Media:Provider=Local` by default, so the admin device-upload
button stores optimized assets under the ignored `src/Forasak.Web/wwwroot/uploads`
directory and records their public paths in PostgreSQL. This is for local
authoring and QA only. Production is intentionally Supabase-only: configure
`Supabase:Url`, `Supabase:ServiceRoleKey`, `Supabase:StorageBucket`, and
optionally `Supabase:PublicStorageBaseUrl` as server-side deployment secrets.
The service-role key must never be placed in frontend environment variables.

For a deployed environment, set `Cors:Origins` to the exact frontend origin;
production startup rejects an empty allow-list. SMTP is also explicit: inquiry
records are persisted, but delivery returns a configuration error until the
approved SMTP host, credential, sender, and recipient are configured.

Before a deployment handoff, expose the production values through the hosting
environment (never through Git) and run the fail-closed preflight from the
repository root:

```powershell
.\scripts\production-preflight.ps1
```

It checks the non-Development environment, PostgreSQL connection, administrator
provisioning values, Supabase Storage, SMTP, and HTTPS CORS settings without
printing secret values. A failed preflight is a release blocker.
