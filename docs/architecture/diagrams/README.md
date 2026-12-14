# Forasak Architecture Diagrams

These diagrams describe the proposed Phase 05 architecture. They are intentionally implementation-neutral where the current scaffold has not yet introduced a production feature.

## System context

```mermaid
flowchart LR
  Visitor --> Web[Forasak.Web MVC]
  Admin --> Web
  Web --> App[Application vertical slices]
  App --> DB[(PostgreSQL)]
  Web --> Storage[(Approved media storage)]
  Web --> Mail[Approved email provider]
```

## Modular monolith dependency

```mermaid
flowchart LR
  Domain[Domain: rules and entities] --> Application[Application: use cases and contracts]
  Application --> Infrastructure[Infrastructure: EF Core, Identity, storage, email]
  Infrastructure --> Web[Web: MVC composition root]
  Application --> Web
```

## Frontend/prototype boundary

```mermaid
flowchart TB
  Figma[Figma approved design] --> Prototype[Vite prototype]
  Prototype -.handoff after D-10.-> Razor[Razor layouts and views]
  Razor --> TS[TypeScript interactions]
  TS --> API[/Proposed API v1/]
```

## Database relationships

```mermaid
erDiagram
  CATEGORIES ||--o{ CONTENT_ITEMS : categorizes
  MEDIA_ASSETS ||--o{ CONTENT_ITEMS : illustrates
  MEDIA_ASSETS ||--o{ TEAM_MEMBERS : avatar
  MEDIA_ASSETS ||--o{ NEWS_ITEMS : cover
  MEDIA_ASSETS ||--o{ STORIES : cover
  CONTENT_ITEMS {
    uuid id PK
    varchar slug UK
    varchar status
    uuid category_id FK
  }
  CATEGORIES { uuid id PK; varchar slug UK }
  MEDIA_ASSETS { uuid id PK; varchar storage_key UK }
  TEAM_MEMBERS { uuid id PK; varchar slug UK; uuid avatar_media_id FK }
  NEWS_ITEMS { uuid id PK; varchar slug UK; uuid cover_media_id FK }
  STORIES { uuid id PK; varchar slug UK; uuid cover_media_id FK }
```

## Authentication sequence

```mermaid
sequenceDiagram
  actor Admin
  participant Web as Web
  participant Identity as Identity
  Admin->>Web: POST /admin/login
  Web->>Identity: Validate credentials
  Identity-->>Web: Admin role or failure
  Web-->>Admin: Secure cookie or generic error
```

## Published content retrieval

```mermaid
sequenceDiagram
  actor Visitor
  participant Web
  participant App
  participant DB
  Visitor->>Web: GET /content
  Web->>App: ListPublishedContent
  App->>DB: status=Published; published_* projection
  DB-->>App: bounded page
  App-->>Web: view model
  Web-->>Visitor: localized HTML
```

## Admin content lifecycle

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Preview: save draft
  Preview --> Draft: continue editing
  Preview --> Published: Admin publishes
  Published --> Draft: edit draft fields
  Published --> Archived: Admin archives
  Archived --> Draft: explicit restore
```

## Media handling

```mermaid
sequenceDiagram
  actor Admin
  participant Web
  participant Scanner as Validation
  participant Storage
  participant DB
  Admin->>Web: Upload approved file
  Web->>Scanner: size, extension, magic bytes
  Scanner-->>Web: accepted/rejected
  Web->>Storage: random storage key
  Web->>DB: media metadata
  Web-->>Admin: localised result
```

## CI workflow

```mermaid
flowchart LR
  Push --> Restore[Restore .NET + npm]
  Restore --> Backend[Build and test backend]
  Restore --> Prototype[Build Vite prototype]
  Backend --> Review[PR review]
  Prototype --> Review
```
