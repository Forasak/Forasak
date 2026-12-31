# Forasak engineering guide

This page describes the implementation in the architecture branch. The design documents remain useful for intent. For concrete database names follow ForasakDbContext and its migrations. For HTTP behaviour use the controllers and tests.

## Runtime and ownership

One React client calls one ASP.NET Core application. Keeping deployment together avoids introducing distributed transactions or extra services on the current hosting plan. Feature boundaries are enforced first for public catalogue reads and admin reporting. Other endpoints still work directly with EF Core and are candidates for incremental extraction.

```mermaid
flowchart LR
  Browser[React client] --> Vercel[Static assets and public snapshot]
  Browser --> API[Azure API]
  Vercel -->|Public reads| API
  API --> DB[(Supabase PostgreSQL)]
  API --> Storage[Media storage]
  Worker[WelcomeWorker in API process] --> DB
  Worker --> Mail[Configured mail provider]
  API --> Mail
```

| Change | Start here | Guardrail |
| --- | --- | --- |
| Public content, team, news, stories | [Catalogue contract](../../src/Forasak.Application/Catalogue/IPublicCatalogue.cs) and [adapter](../../src/Forasak.Infrastructure/Catalogue/PublicCatalogue.cs) | Keep the published predicate in the shared query. Project individual fields. Never materialize a draft into a public DTO. |
| Search and pagination | [CatalogueQuery](../../src/Forasak.Application/Catalogue/CatalogueQuery.cs) | Keep v1 filtering and bounds. Order by PublishedAt descending, TitleEn and Id ascending before pagination. |
| Dashboard and activity | [AdminReports](../../src/Forasak.Infrastructure/Reporting/AdminReports.cs) | Require Admin. Count active subscribers only. Draft edits do not change the publication count. |
| Editing and publishing | [AdminController](../../src/Forasak.Web/Controllers/AdminController.cs) | Keep authentication, CSRF, validation and audit behaviour. Test draft → publish → archive. |
| Browser API calls | [Feature clients](../../frontend/src/api) and [facade](../../frontend/src/services.ts) | Share transport and errors. Keep writes outside automatic retries. Never add private fields to the public snapshot. |
| Database performance | [Plan evidence and rollback](../../database/indexes/README.md) | Measure on staging first. Physical indexes are an independent operator decision. |

## Request boundaries

```mermaid
sequenceDiagram
  participant UI as Catalogue client
  participant Web as PublicContentController
  participant Read as IPublicCatalogue
  participant DB as PostgreSQL
  UI->>Web: GET /api/v1/content
  Web->>Web: Validate and normalize CatalogueQuery
  alt Invalid bounds
    Web-->>UI: 400 ProblemDetails
  else Valid request
    Web->>Read: SearchAsync with cancellation
    Read->>DB: Count published matches
    Read->>DB: Read ordered page of public fields
    Read-->>Web: PageResponse
    Web-->>UI: Existing v1 JSON
  end
```

The public endpoints return live published fields even when the editor has saved a draft. Search retains existing case and substring semantics. The browser can display a cached summary while refreshing. A snapshot may lag a publication, so the live API remains authoritative. Count and page are separate statements and can observe concurrent edits.

The summary previously issued seven independent counts. It now uses one statement with UNION ALL over per-table aggregates. Empty groups map to zero. The dashboard uses four sequential queries instead of fourteen for its data, excluding authentication. A single scoped DbContext must never be used concurrently. Dashboard reads are operational statistics and do not guarantee a transaction-wide snapshot.

## Safe development path

1. Use Node 24, .NET 10 and an isolated PostgreSQL 17 database. Follow [the CI job](../../.github/workflows/ci.yml) for disposable credentials, loopback mail and test flags. The API can migrate its configured database at startup. Never point development or test runs at a live instance.
2. Run the build and tests locally. The PostgreSQL and live smoke suites need the isolated API and connection variables in CI. Browser contract checks are in [tests/launch/check.py](../../tests/launch/check.py). They use only a local API and test inbox.
3. For a new read slice, define transport-independent records and a narrow interface in Application, implement projections in Infrastructure, then register the adapter in Web/Program.cs. Keep authorization in Web. Extend [the architecture checks](../../tests/Forasak.UnitTests/ArchitectureTests.cs) and the PostgreSQL suite.
4. Compare Arabic mobile and English desktop states with the same fixtures. Run npm ci, npm run lint, npm run test:unit and npm run build in frontend.
5. Review changes before merging. The default branch triggers deployments. The SQL files have no automatic migration or deployment hook.

## Scaling decisions to revisit with measurements

- Track warm and post-idle latency separately. Measure p50/p95, error rate, pool waits and query plans before adding caches. F1 can suspend the entire process, including background delivery.
- The first browser page can trigger further requests until all courses are available. If payloads grow, design a versioned cursor API that preserves lesson grouping and tie order. Avoid silently truncating v1.
- Check sustained pending-mail age, provider quotas and delivery failures before separating the worker. Require an idempotency key and a recovery strategy for ambiguous sends before automatic replay.
- Admin lists and CSV export still buffer complete sets. Track memory per export and row counts. Introduce bounded paging and streaming behind contract tests when workload justifies it.
- Keep the current token, consent, storage and email configuration outside Git. Review backup restoration and index storage requirements before any database rollout.
