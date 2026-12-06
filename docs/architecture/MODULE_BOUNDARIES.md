# Module Boundaries, Dependency Rules & Application Flows

## 1. Vertical Slice Organization (`src/Forasak.Application/Features/`)
Each business capability lives in its own cohesive slice folder rather than monolithic service classes:
- `Public/` (`Home`, `About`, `Contact`, `Support`, `Privacy`, `Sitemap`)
- `Team/` (`ListPublishedTeam`, `GetPublishedMember`, `AdminManageTeam`)
- `Content/` (`ListPublishedContent`, `GetPublishedContent`, `AdminManageContent`, `ManageCategories`)
- `News/` (`ListPublishedNews`, `GetPublishedNews`, `AdminManageNews`, `ArchiveNews`)
- `Stories/` (`ListPublishedStories`, `GetPublishedStory`, `AdminManageStories`)
- `Engagement/` (`SubscribeMailingList`, `OptOutSubscriber`, `ExportSubscribersCsv`, `SubmitFeedback`, `GetFeedbackStats`)
- `Media/` (`UploadMedia`, `UploadGuidePdf`, `DeleteMedia`)
- `Settings/` (`GetPublicSettings`, `UpdateSiteSettings`)

## 2. Dependency Rules
- `Forasak.Domain` -> No project or NuGet dependencies (pure C#).
- `Forasak.Application` -> `Forasak.Domain` only. No `Microsoft.EntityFrameworkCore`, no `Microsoft.AspNetCore.Mvc`, no `Npgsql`.
- `Forasak.Infrastructure` -> `Forasak.Application`, `Forasak.Domain`, EF Core, Npgsql, Identity, Storage/Email/OG clients.
- `Forasak.Web` -> `Forasak.Application`, `Forasak.Infrastructure` (composition root only; controllers call `Application` handlers, never `DbContext` directly).

## 3. Critical Application Flows

### 3.1 Draft-Edit-Preview-Publish Flow (`FR-27`)
```mermaid
sequenceDiagram
  actor Admin
  participant Web as Forasak.Web (/admin)
  participant App as ContentHandler
  participant DB as PostgreSQL
  Admin->>Web: Edit published item (saves Draft fields)
  Web->>App: SaveDraftCommand
  App->>DB: Update draft_* columns (published_* untouched)
  Admin->>Web: Click Preview
  Web->>App: GetPreviewQuery (Admin-only)
  App-->>Web: Render draft_* snapshot
  Admin->>Web: Click Publish
  Web->>App: PublishCommand
  App->>DB: Copy draft_* -> published_*, Status=Published, PublishedAt=now()
  App->>Web: Invalidate OutputCache tag
```

### 3.2 Mailing List Popup & Subscription (`FR-20`, `FR-21`, `D-06`)
```mermaid
sequenceDiagram
  actor Visitor
  participant JS as Vite/TS Client
  participant Web as /api/subscribers
  participant DB as PostgreSQL
  JS->>JS: Check localStorage (dismissed < 7d or subscribed?)
  Visitor->>JS: Scroll past threshold OR desktop exit-intent
  JS->>Visitor: Show accessible modal (focus trap, Escape closes)
  Visitor->>JS: Submit email + consent + optional demographics
  JS->>Web: POST /api/subscribers (AntiForgery + RateLimit)
  Web->>DB: Upsert by normalized email (no duplicate row)
  DB-->>Web: Success
  Web-->>JS: 200 OK -> set subscribed flag permanently
```
