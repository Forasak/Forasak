# Local Development Setup & Environment Configuration

## 1. Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/) (`10.0.401` or compatible `10.0.x`)
- [Node.js](https://nodejs.org/) (`>= 20 LTS`) and `npm`
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for local PostgreSQL 17 and Testcontainers)
- Git (`>= 2.40`)

## 2. Setup Steps
```powershell
# 1. Clone and switch to working branch
git clone https://github.com/Forasak/Forasak.git
cd Forasak
git checkout chore/project-initialization

# 2. Configure local environment variables
Copy-Item .env.example .env
# Edit .env if you want custom local passwords

# 3. Start local PostgreSQL (ensure Docker Desktop is running)
docker compose up -d

# 4. Restore, build, and run tests
dotnet restore
dotnet build
dotnet test
```

## 3. Configuration Precedence
1. `appsettings.json` (non-sensitive defaults only)
2. `appsettings.Development.json` (dev logging/local behavior)
3. `.env` / Environment Variables / `dotnet user-secrets` (local secrets — never committed)
4. Azure App Service Application Settings (production secrets)
