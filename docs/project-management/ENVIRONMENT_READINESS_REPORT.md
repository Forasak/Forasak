# Environment Readiness Report

**Inspection Date**: 2026-12-07
**Workspace Root**: `H:\Forasak Inc\Forasak`
**OS**: Windows 10.0.26200 (win-x64)
**PowerShell**: 5.1.26100.9168

## 1. Installed Tooling Verification

| Tool | Status | Observed Version / Details | Notes |
| :--- | :--- | :--- | :--- |
| Git | Ready | `2.51.0.windows.1` | Remote `origin` set to `https://github.com/Forasak/Forasak.git` |
| .NET SDK | Ready | `10.0.401` (`net10.0` + `net8.0` runtimes) | Supports `Forasak.slnx` and .NET 10 LTS |
| Node.js | Ready | `v26.13.1` | Available for Vite, Tailwind CSS, TypeScript, Playwright |
| npm | Ready | `12.0.2` | Ready for frontend dependency management |
| Docker CLI | Installed (Daemon Stopped) | `29.9.1` (build `dfc520d`) | `dockerDesktopLinuxEngine` pipe not running; start Docker Desktop before `docker compose up -d` |
| PostgreSQL CLI | Installed | `psql (PostgreSQL) 18.4` | Local `psql` available; no Windows PostgreSQL service running by default |
| GitHub CLI (`gh`) | Not Installed | Command not found | Optional; standard `git` CLI is available |
| `dotnet-ef` | Not Installed Globally | Command not found | To be added via `.config/dotnet-tools.json` when EF Core packages are added |

## 2. Integrations & MCP Servers

| Integration | Status | Notes |
| :--- | :--- | :--- |
| Canva MCP | Configured | Available in Antigravity MCP servers |
| Figma MCP | Not Available | No Figma MCP server or write-capable Figma integration is configured; fallback HTML/CSS/GSAP prototype + SVG assets + import guide provided |
| Azure Account / CLI | Pending Stakeholder | Requires Forasak-owned Azure account for F1 deployment (D-11) |
| Supabase Account | Pending Stakeholder | Requires Forasak-owned Supabase project for Free Tier PostgreSQL & Storage (D-11) |

## 3. Antigravity Customization Support

Verified against built-in `agy-customizations` guide:
- `AGENTS.md` at repository root (shared contract for Antigravity & Codex)
- `.agents/rules/*.md` for workspace rules
- `.agents/skills/<name>/SKILL.md` for reusable on-demand skills and workflows

## 4. Blockers & Required Actions

1. **Docker Desktop**: Start Docker Desktop before running `docker compose up -d` for local PostgreSQL or Testcontainers.
2. **Public Repository Check**: `https://github.com/Forasak/Forasak.git` is assumed public unless changed by the owner. Private stakeholder source files (`Forasak_SRS_v0_8.docx`, `ملف فرصك.pdf`, `هوية فرصك (1).pdf`, `forsak_profile_blue.png`) remain outside the Git repository in `H:\Forasak Inc\`.
3. **External Accounts**: Azure App Service F1, Supabase Free Tier, Google Analytics 4 ID, and SMTP/email delivery credentials are pending stakeholder provisioning.
