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

# 4. Restore, build, and run tests
dotnet restore
dotnet build
dotnet test

# 5. Run the API and frontend in separate terminals
dotnet run --project src/Forasak.Web/Forasak.Web.csproj --urls https://localhost:7158
cd frontend
npm ci
npm run dev
```

## 3. Configuration Precedence
1. `appsettings.json` (non-sensitive defaults only)
2. `appsettings.Development.json` (dev logging/local behavior)
3. `.env` / Environment Variables / `dotnet user-secrets` (local secrets — never committed)
4. Azure App Service Application Settings (production secrets)

## 4. EF Core migration workflow

The web application applies reviewed EF Core migrations at startup when a relational provider is configured. It does not use `EnsureCreated` for PostgreSQL. The in-memory provider is retained only for isolated development/test runs.

```powershell
dotnet tool install --global dotnet-ef --version 10.0.16
dotnet ef migrations add InitialSupabase --project src/Forasak.Infrastructure/Forasak.Infrastructure.csproj --startup-project src/Forasak.Web/Forasak.Web.csproj --context ForasakDbContext --output-dir Persistence/Migrations
dotnet ef migrations script --idempotent --project src/Forasak.Infrastructure/Forasak.Infrastructure.csproj --startup-project src/Forasak.Web/Forasak.Web.csproj --context ForasakDbContext --output migration-review.sql
dotnet ef database update --project src/Forasak.Infrastructure/Forasak.Infrastructure.csproj --startup-project src/Forasak.Web/Forasak.Web.csproj --context ForasakDbContext
```

Review the generated migration and SQL script before applying them. Never use `database drop`, `EnsureDeleted`, or a destructive reset against Supabase.
