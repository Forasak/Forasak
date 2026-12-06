# Project Roadmap & Milestones

> **Target Launch**: Within 1 month of formal SRS approval (`D-12`), retaining full v1 scope (schedule risk accepted by stakeholder).

## Milestones

| Milestone | Target | Exit Criteria |
| :--- | :--- | :--- |
| **M0: Initialization & Prototype** | Week 0 | Repo, docs, DB design, interactive prototype ready; SRS v0.8 & prototype (`D-10`) signed off |
| **M1: Core Foundation & Auth** | Week 1 | Domain/EF Core schema + migrations, Identity Admin login (`FR-26`), Localization (`D-01`), Vite/Tailwind shell |
| **M2: Public Storytelling & CMS Core** | Week 2 | Home, About, Contact/Support forms (`FR-01..06`, `FR-13..15`), Team (`FR-07..09`), Content Hub & PDFs (`FR-10..12`), Media (`FR-29`) |
| **M3: Stories, News, Engagement & OG Cards** | Week 3 | News (`FR-16..17`), Stories (`FR-18..19`), Arabic OG image generator (`D-08`), Mailing list popup & CSV (`FR-20..22`), Feedback widget (`FR-23..25`) |
| **M4: Hardening, UAT & Launch** | Week 4 | GA4 + Cookie Consent (`FR-NFR-05`), SEO/Sitemap, Lighthouse/axe-core/k6/OWASP checks, Stakeholder UAT (`UAT-01..08`), Azure F1 + Supabase deploy & automated backup |

## Dependency Graph

```mermaid
flowchart LR
  M0[M0: SRS & Prototype Sign-off] --> T1[TASK-001: Domain & PostgreSQL Schema]
  T1 --> T2[TASK-002: Admin Auth & CMS Shell]
  T1 --> T3[TASK-003: Public Shell, RTL/LTR & Vite]
  T2 --> T4[TASK-004..010: Public + CMS Vertical Slices]
  T3 --> T4
  T4 --> T11[TASK-011: OG Share Card Generator]
  T4 --> T12[TASK-012..013: Mailing List & Feedback]
  T2 --> T14[TASK-014..015: Admin Media & Settings]
  T11 --> T16[TASK-016: Privacy, GA4, SEO]
  T12 --> T16
  T14 --> T16
  T16 --> T17[TASK-017: Perf, A11y, Security & Launch]
```
