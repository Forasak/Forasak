# Risk Register

| ID | Risk | Likelihood | Impact | Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| **RSK-01** | 1-month target launch vs full v1 scope (`D-12`) | High | High | Strict vertical slicing, no scope creep, early prototype approval, automated CI |
| **RSK-02** | Azure App Service F1 cold starts & 60 CPU min/day quota | High | Medium | Aggressive output caching, minimal runtime allocations, lightweight Razor views, monitor quota |
| **RSK-03** | Supabase Free Tier 500 MB DB / 1 GB Storage / pause after 7 days inactivity | Medium | High | Keep media optimized (WebP), external video links (`D-03`), health-check ping / scheduled backup |
| **RSK-04** | Azure-to-Supabase IPv4/IPv6 & connection pool exhaustion | Medium | High | Use Supabase Transaction Pooler (IPv4-compatible port 6543 or session pooler) + bounded Npgsql pool; validate in PoC |
| **RSK-05** | Arabic text shaping/BiDi bugs in auto-generated OG share images (`D-08`) | Medium | Medium | Use SkiaSharp + HarfBuzz (`HarfBuzzSharp`) or Playwright/Chromium headless render; validate in PoC |
| **RSK-06** | Free email delivery rate limits or spam blocking (`FR-06`, `FR-15`) | Medium | Medium | Persist inquiries in DB first so no inquiry is ever lost, then send email asynchronously/with retry |
| **RSK-07** | Public GitHub repo exposing private stakeholder assets or secrets | Low | Critical | Keep raw stakeholder files outside repo; `.gitignore` `.env`; pre-push diff audit |
