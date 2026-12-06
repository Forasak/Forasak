# Decision Log

## Stakeholder Decisions (from `Forasak_SRS_v0_8.docx` Section 11)

> Note: These decisions reflect stakeholder answers recorded on 6 December 2026 in SRS v0.8. Formal joint signature (Section 11.1) is still pending.

| ID | Topic | Approved Direction | Impact |
| :--- | :--- | :--- | :--- |
| **D-01** | Language | Arabic-first (RTL default) with English toggle (LTR) in v1 | Bilingual text fields (`_ar`, `_en`) in CMS; localized routing/UI |
| **D-02** | CMS / Roles | One `Admin` role only; no `Editor` role in v1 | Single authenticated admin surface; simplified RBAC |
| **D-03** | Content Delivery | Guide PDFs uploaded through CMS; recordings/other resources use external links; no LMS or video hosting | PDF upload + validation + storage; external URL validation |
| **D-04** | Content Types | Sessions, workshops, courses, articles, guides/PDF resources (extensible) | `content_types` / `categories` with brand-derived colors |
| **D-05** | Support / Payments | Display stakeholder-supplied bank/wallet details on Support page; no payment link or gateway | Static/CMS-managed support details; zero PCI scope |
| **D-06** | Mailing List | Subscribers stored in CMS DB with CSV export; same consent checkbox for all ages; popup on scroll or exit intent (not 8s timer), 7-day dismissal | Client-side scroll/exit-intent trigger; `subscribers` table + CSV export |
| **D-07** | Feedback | 1–5 stars, prompt once per visit, optional anonymous comment | `feedback_submissions` table + rate limiting + aggregate stats |
| **D-08** | Stories / Sharing | Admin-published stories; link & social preview + auto-generated shareable image card per team profile and story | Server-side Arabic-capable OG image generation |
| **D-09** | Analytics / Privacy | GA4 with cookie consent banner; aggregate survey/rating stats. Subscribers/survey kept until opt-out/deletion; feedback/inquiries kept until admin deletes | Consent-gated GA4 script; retention & deletion workflows |
| **D-10** | Design / Motion | Clickable desktop & mobile prototype with card states & motion approved before production UI build | No production Razor UI implementation before prototype sign-off |
| **D-11** | Hosting / Handover | Free/low-cost hosting at launch, free subdomain, Forasak owns all accounts/domain/hosting/code; automatic backups at launch | Azure App Service F1 + Supabase Free Tier; automated backup script |
| **D-12** | Delivery Terms | Developer enters structure, Forasak adds content; unlimited revisions until approval; 1-month target launch (risk accepted) | Vertical-slice delivery; clear backlog prioritization |

## Engineering & Architectural Decisions

| ID | Title | Status | Reference |
| :--- | :--- | :--- | :--- |
| **ADR-001** | Modular Monolith with Pragmatic Clean Architecture | Proposed | [ADR-001](../decisions/ADR-001-modular-monolith.md) |
| **ADR-002** | PostgreSQL on Supabase Free Tier + Local Docker | Proposed | [ADR-002](../decisions/ADR-002-postgresql-supabase.md) |
| **ADR-003** | Server-Rendered Razor Views + Tailwind + TypeScript + Vite + GSAP | Proposed | [ADR-003](../decisions/ADR-003-razor-vite-gsap.md) |
| **ADR-004** | Draft vs Published Content Separation | Proposed | [ADR-004](../decisions/ADR-004-draft-published-separation.md) |
