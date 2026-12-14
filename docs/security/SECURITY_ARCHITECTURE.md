# Security Architecture, Threat Model & Authorization Matrix

## 1. Authorization Matrix (`D-02`, `FR-26`)

| Resource / Action | Public Visitor | Authenticated `Admin` |
| :--- | :--- | :--- |
| Public Pages (`/`, `/about`, `/team`, `/content`, `/news`, `/stories`, `/support`, `/contact`, `/privacy`) | Read (`Published` only) | Read |
| Draft / Unpublished / Archived Items & Preview | **Denied (404)** | Read / Write / Publish / Archive |
| Contact & Support Inquiry Submission | Create (Validated + Rate-Limited) | Read / Mark Handled / Delete |
| Mailing List Subscribe / Opt-Out | Create / Self Opt-Out | Read / Aggregate Stats / CSV Export / Delete |
| Feedback Submission (1–5 stars) | Create (Rate-Limited) | Read Stats & Comments / Delete |
| Admin CMS (`/admin/**`) & Site Settings | **Denied (Redirect/401)** | Full Access |

## 2. Threat Model (STRIDE Summary)
- **Spoofing / Brute Force on `/admin/login`**: Mitigate with ASP.NET Core Identity lockout (`MaxFailedAccessAttempts = 5`), strong password policy, HTTPS-only `HttpOnly` + `SameSite=Strict` cookies, and IP rate limiting.
- **CSRF**: Enforce `[ValidateAntiForgeryToken]` on all state-changing MVC/API POST endpoints.
- **XSS / HTML Injection in CMS**: Sanitize/encode Razor output (`@Model.Field`); if rich text is used, restrict to safe Markdown or allowlisted HTML sanitizer.
- **Malicious File Uploads (`FR-29`)**: Validate magic bytes + extension allowlist (`.jpg`, `.jpeg`, `.png`, `.webp`, `.pdf`), enforce size limits (5 MB images, 20 MB PDFs proposed), generate random storage keys, serve PDFs with `Content-Disposition` / `X-Content-Type-Options: nosniff`.
- **Spam / Flooding on Public Forms (`FR-06`, `FR-15`, `FR-21`, `FR-24`)**: ASP.NET Core `RateLimiter` (sliding window per IP) + honeypot field.
- **Secret Leakage**: Zero secrets in Git; use `.env` locally and Azure App Service Application Settings in production.

## 3. Data Privacy & Retention (`NFR-05`, `D-09`)
- **GA4 Consent**: Google Analytics 4 loads **only** after explicit cookie consent acceptance.
- **Retention**:
  - Subscribers & optional demographic answers: retained until user unsubscribes or requests deletion (`D-09`).
  - Feedback comments & Contact/Support inquiries: retained until deleted by Admin (`D-09`).
  - Team/Story consent records: maintained offline/WhatsApp by Forasak staff per SRS Section 5.3.
# Remediation status (2026-12-14)

The runtime configuration endpoints perform server-side key validation in local Development and reject unsafe URL schemes and invalid theme values. The development key is not a production identity solution. Production deployment remains blocked until the approved Identity provider, authorization policies, PostgreSQL audit log, secret management, and abuse protection are implemented and tested.
