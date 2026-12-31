# Forasak — فُرَصَك

[Engineering results through Phase 1](docs/architecture/ENGINEERING_RESULTS.md) · [Engineering guide and module map](docs/architecture/ENGINEERING_GUIDE.md) · [Index experiments and rollback](database/indexes/README.md)

**Building bridges to opportunity | بُناة الجسر ورفقاء السير**

Forasak is a public-facing, Arabic-first (RTL default with English LTR toggle) community and educational platform with an administrative CMS, built to connect Arab youth with educational and professional opportunities.

## Paper bridge release

On Windows, configure PostgreSQL in .NET User Secrets or the environment, then run `Start-Forasak.cmd`. Run npm commands from `frontend`. For server-rendered discovery metadata, build the frontend before publishing the ASP.NET Core project. See [تشغيل النسخة ومراجعة الحركة والبحث والبريد](docs/reports/SEARCH_AND_MOTION_AR.md).

## Repository Status

- **Phase**: Frontend implementation and architecture validation; production business logic remains Phase 06
- **SRS Baseline**: `Forasak_SRS_v0_8.docx` (Draft with D-01..D-12 answered; pending formal joint sign-off)
- **Target Stack**: .NET 10 LTS, ASP.NET Core MVC, Razor Views, Tailwind CSS, TypeScript, Vite, GSAP, PostgreSQL (Docker local / Supabase Free Tier), Azure App Service F1.

## Quick Start (Local Development)

1. Verify prerequisites: .NET 10 SDK (`10.0.401`), Node.js (`>= 20`), Docker Desktop.
2. Copy `.env.example` to `.env` and set `ConnectionStrings__Forasak`, `Forasak__AdminEmail`, and `Forasak__AdminPassword` outside Git.
3. Start PostgreSQL:
   ```bash
   docker compose up -d
   ```
4. Build and test the .NET solution:
   ```bash
   dotnet restore
   dotnet build
   dotnet test
   ```

5. Run the backend:
   ```bash
   dotnet run --project src/Forasak.Web/Forasak.Web.csproj --urls https://localhost:7158
   ```

6. Run the frontend in another terminal:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

The frontend runs at `http://localhost:5173`; the backend runs at `https://localhost:7158`. Vite proxies `/api` to the backend during development.

See [docs/deployment/LOCAL_DEVELOPMENT_SETUP.md](docs/deployment/LOCAL_DEVELOPMENT_SETUP.md) for full setup and [docs/INDEX.md](docs/INDEX.md) for the complete documentation map.

Phase 04/05 handoff artifacts are indexed in [docs/INDEX.md](docs/INDEX.md), including the [Figma inventory](docs/design/DESIGN_INVENTORY.md), [design handoff](docs/design/DESIGN_HANDOFF.md), and [Software Design Specification](docs/SDS/Forasak_SDS_v1.0.md).

## AI-Assisted Engineering

- **Primary Engineering & Architecture Agent**: Google Antigravity
- **Primary Implementation Agent**: OpenAI Codex
- **Shared Contract**: [AGENTS.md](AGENTS.md)

## Ownership & Rights

All source code, accounts, domain, and assets are owned by Forasak. No public open-source license is granted unless explicitly added by the project owner.
