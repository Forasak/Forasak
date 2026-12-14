# Forasak Threat Model

## Trust boundaries

1. Public browser to ASP.NET Core web application.
2. Admin browser to authenticated CMS endpoints.
3. Web application to PostgreSQL/Supabase.
4. Web application to approved storage and email providers.

## Primary threats and controls

| Threat | Control | Verification |
|---|---|---|
| Admin credential abuse | ASP.NET Core Identity, Admin role, lockout, rate limit, secure cookies | Integration/E2E auth tests |
| CSRF on state changes | Anti-forgery tokens and same-site cookies | Request tests |
| Stored/reflected XSS | Razor encoding, safe rich-text policy, input validation | Security review + XSS tests |
| SQL injection | EF Core parameterization and projections; no string SQL from user input | Code review |
| Spam/flooding | ASP.NET Core rate limiting, honeypot, bounded payloads | Rate-limit tests |
| Malicious uploads | Extension and magic-byte allowlists, size limits, random storage keys, `nosniff` | Upload tests |
| Secret leakage | Environment variables/user-secrets/Azure settings; secret scanning | CI and review |
| Privacy leakage | Consent-gated analytics, retention policy, no sensitive browser storage | Privacy/UAT review |

## Explicit non-controls

Frontend route guards and the prototype demo login are not authorization. Prototype localStorage data is not a protected database and must never be used for production credentials or submissions.
