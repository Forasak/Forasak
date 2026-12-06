# Forasak — فُرَصَك

**Building bridges to opportunity | بُناة الجسر ورفقاء السير**

Forasak is a public-facing, Arabic-first (RTL default with English LTR toggle) community and educational platform with an administrative CMS, built to connect Arab youth with educational and professional opportunities.

## Repository Status

- **Phase**: Engineering Workspace Initialization (Pre-Implementation)
- **SRS Baseline**: `Forasak_SRS_v0_8.docx` (Draft with D-01..D-12 answered; pending formal joint sign-off)
- **Target Stack**: .NET 10 LTS, ASP.NET Core MVC, Razor Views, Tailwind CSS, TypeScript, Vite, GSAP, PostgreSQL (Docker local / Supabase Free Tier), Azure App Service F1.

## Quick Start (Local Development)

1. Verify prerequisites: .NET 10 SDK (`10.0.401`), Node.js (`>= 20`), Docker Desktop.
2. Copy `.env.example` to `.env` and adjust local-only values.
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

See [docs/deployment/LOCAL_DEVELOPMENT_SETUP.md](docs/deployment/LOCAL_DEVELOPMENT_SETUP.md) for full setup and [docs/INDEX.md](docs/INDEX.md) for the complete documentation map.

## AI-Assisted Engineering

- **Primary Engineering & Architecture Agent**: Google Antigravity
- **Primary Implementation Agent**: OpenAI Codex
- **Shared Contract**: [AGENTS.md](AGENTS.md)

## Ownership & Rights

All source code, accounts, domain, and assets are owned by Forasak. No public open-source license is granted unless explicitly added by the project owner.
