# System Architecture & Software Design Document

## 1. Architectural Style
Forasak is a **Modular Monolith** built on **.NET 10 LTS** and **ASP.NET Core MVC** using **Pragmatic Clean Architecture** and **Vertical Slice Development**.

- **Why Modular Monolith?** Zero-budget Azure App Service F1 hosting (`D-11`), single developer + AI agents, 1-month target timeline (`D-12`), and zero operational overhead compared to microservices.
- **Database Boundary**: PostgreSQL (local Docker for dev/test; Supabase Free Tier for production). Supabase is strictly used as managed PostgreSQL + optional S3-compatible/REST Storage (`FR-29`); **all** business logic, authentication, authorization, validation, and data access remain in ASP.NET Core.

## 2. System Context Diagram

```mermaid
flowchart TB
  Visitor["Public Visitor / Youth / Parent / Partner"] -->|HTTPS| Web["Forasak.Web (ASP.NET Core MVC + Razor + Vite/Tailwind/GSAP)"]
  Admin["Forasak Admin (Mariam Eid / Staff)"] -->|HTTPS + Identity Cookie| Web
  Web -->|Npgsql + EF Core + TLS| DB[("PostgreSQL (Supabase Free Tier / Docker)")]
  Web -->|HTTPS Upload/Read| Storage[("Supabase Storage (Images & Guide PDFs)")]
  Web -->|SMTP / TLS| Email["Free Email Provider -> Forasak.eg@gmail.com"]
  Visitor -.->|Consent-gated only| GA4["Google Analytics 4"]
```

## 3. Container & Layer Architecture

```mermaid
flowchart LR
  Web["Forasak.Web (Controllers, Razor Views, ViewModels, Middleware, Vite Assets)"] --> App["Forasak.Application (Vertical Slices: UseCases, DTOs, Validators, Interfaces)"]
  Infra["Forasak.Infrastructure (EF Core DbContext, Npgsql, Identity, Storage, Email, OG Image Gen)"] --> App
  Infra --> Domain["Forasak.Domain (Entities, Enums, ValueObjects, Domain Rules)"]
  App --> Domain
```

## 4. Key Architectural Invariants
1. **Dependency Rule**: `Domain` has zero external dependencies. `Application` depends only on `Domain`. `Infrastructure` implements `Application` interfaces. `Web` wires DI and handles HTTP/Razor presentation.
2. **Draft/Published Isolation**: Public queries strictly filter `Status == PublishStatus.Published` and read from published columns/snapshots (`ADR-004`).
3. **No Silent Failures**: Contact/Support inquiries persist to PostgreSQL before email dispatch (`BR-10`).
4. **Azure F1 Resource Discipline**: Use ASP.NET Core `OutputCache` for public read-heavy pages (invalidated on admin publish/unpublish/archive) to minimize CPU minutes and Supabase DB roundtrips.
