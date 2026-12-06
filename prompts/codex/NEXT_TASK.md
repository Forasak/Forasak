# Next Implementation Task for OpenAI Codex: TASK-001

> **Verified Repository State**: `src/Forasak.Domain/Class1.cs` and `src/Forasak.Infrastructure/Class1.cs` are still template placeholders; `TASK-001` has not been started yet and is the exact next unblocked task (respecting the `D-10` UI prototype gate).

```text
You are OpenAI Codex, the primary implementation agent for Forasak (فُرَصَك).

Task Objective:
Implement TASK-001 — Core Domain Entities, PostgreSQL DbContext & Initial EF Core Migration in the Forasak .NET 10 Modular Monolith.

Required Context Files:
- `AGENTS.md`
- `prompts/codex/MASTER_CONTEXT.md`
- `docs/database/DATABASE_ARCHITECTURE.md`
- `docs/database/DATA_DICTIONARY.md`
- `docs/database/INDEXING_STRATEGY.md`
- `docs/database/DATABASE_COMPATIBILITY_REVIEW.md`
- `docs/decisions/ADR-004-draft-published-separation.md`
- `docs/engineering/CSHARP_GUIDELINES.md`

Requirements References:
- SRS v0.8: `FR-07`–`FR-29`, `D-01`–`D-09`, `ADR-002`, `ADR-004`.

Architecture Constraints:
- `Forasak.Domain` MUST have zero NuGet or EF Core dependencies.
- Enforce 4 PostgreSQL schemas: `cms`, `engagement`, `identity`, `audit`.
- Enforce Draft vs. Published separation (`draft_*` and `published_*` bilingual `*_ar`/`*_en` fields + `Publish()`, `Unpublish()`, `Archive()` domain methods) so editing a published item never alters its published snapshot until `Publish()` is called.
- Use `xmin` optimistic concurrency on publishable entities and justified indexes from `INDEXING_STRATEGY.md` (NO GIN indexes in v1).
- Manage all NuGet versions centrally in `Directory.Packages.props`.

Implementation Boundaries (Explicit Exclusions):
- Do NOT implement Razor Views, Controllers, Admin UI, or public pages (wait for `TASK-002`+ and `D-10` prototype approval).
- Do NOT add an `Editor` role or public user registration (`D-02`).
- Do NOT commit real connection strings, passwords, or `.env` files.

Acceptance Criteria:
1. Remove template `Class1.cs` placeholders in `Domain` and `Infrastructure`.
2. `src/Forasak.Domain` contains clean enums (`PublishStatus`, `MediaAssetKind`, `SubscriberStatus`, `InquiryType`, `EmailDeliveryStatus`) and entities (`Category`, `MediaAsset`, `TeamMember`, `ContentItem`, `NewsItem`, `SuccessStory`, `Subscriber`, `FeedbackSubmission`, `Inquiry`, `SiteSetting`, `AdminAuditLog`).
3. `src/Forasak.Infrastructure` implements `ForasakDbContext` (inheriting `IdentityDbContext`), `IEntityTypeConfiguration<T>` classes, check constraints, indexes, and an initial EF Core migration in `src/Forasak.Infrastructure/Persistence/Migrations/`.
4. `dotnet build --configuration Release` passes with 0 warnings (`TreatWarningsAsErrors=true`).

Required Tests:
- In `tests/Forasak.UnitTests`: test `Publish()`, `Unpublish()`, `Archive()`, Draft/Published isolation invariants (updating draft fields after publish does not mutate published fields), `FeedbackSubmission` rating bounds (`1..5`), and `Subscriber` opt-out transitions.
- Run `dotnet test --configuration Release` and verify all tests pass.

Git Workflow:
- Create and work on branch `feat/TASK-001-domain-and-efcore-schema` from `chore/project-initialization` (or current `main`).
- Use Conventional Commits (`feat(db): ...`). Do NOT merge to `main` or force-push.

Expected Final Report:
- Concise implementation plan, exact modified/created files, actual `dotnet build` and `dotnet test` outputs, `PROJECT_STATUS.md` update, and any blockers (e.g. if Docker is not running for live DB migration verification).

Stop Conditions:
- Stop and report immediately if you encounter an architectural conflict, missing `.NET 10` package compatibility issue, or requirement ambiguity.
```
