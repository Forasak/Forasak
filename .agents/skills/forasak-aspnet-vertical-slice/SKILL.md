---
name: forasak-aspnet-vertical-slice
description: Implement an approved ASP.NET Core 10 vertical slice (Domain, Application, Infrastructure, Web, and tests) following Forasak conventions.
---

# Skill: ASP.NET Core Vertical Slice Implementation

- **Trigger**: Implementing any `TASK-*` in `DEVELOPMENT_PLAN.md`.
- **Inputs**: Task ID, `AGENTS.md`, `MODULE_BOUNDARIES.md`, `CSHARP_GUIDELINES.md`.
- **Procedure**:
  1. Verify task dependencies and SRS requirements (`FR-*`, `D-*`).
  2. Add/update Domain entities & invariants in `Forasak.Domain`.
  3. Implement Application handler/DTOs/validators in `Forasak.Application/Features/<Slice>/`.
  4. Implement EF Core configuration/repositories in `Forasak.Infrastructure`.
  5. Wire MVC/API endpoints in `Forasak.Web` (only if UI gate `D-10` is satisfied for Razor views).
  6. Add Unit & Integration tests in `tests/`.
- **Quality Checks**: `dotnet build` (0 warnings), `dotnet test`, Draft/Published isolation verified.
- **Limitations**: Do not alter architecture or add unapproved NuGet packages without updating `Directory.Packages.props`.
