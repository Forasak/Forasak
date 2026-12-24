# Forasak Security Audit

Date: 2026-12-25

## OWASP/API review

| Control | Status | Evidence |
|---|---|---|
| Broken access control | VERIFIED | Admin endpoints require ASP.NET Identity Admin role; anonymous summary returned 401 |
| Authentication/session | VERIFIED | Browser login, refresh persistence, logout, Secure cross-origin cookie, and invalid credentials tested |
| CSRF | VERIFIED | Anti-forgery header required; missing token returned 400 |
| CORS | VERIFIED | Exact Vercel origin only; credentials enabled; wildcard rejected by startup validation |
| Injection | VERIFIED by code review/tests | EF Core parameterization and projection APIs; no user-built SQL identified in reviewed paths |
| XSS/content safety | VERIFIED by code review/tests | URL safety, validation, output encoding, and CSP headers present |
| Upload abuse | VERIFIED | MIME allowlist, magic-byte signature checks, size limits, optimization, random storage keys; invalid signature rejected |
| Rate limiting | VERIFIED by code review | Public writes, sign-in, and media uploads have dedicated rate limits |
| Security headers | VERIFIED | HSTS, `nosniff`, frame denial, referrer policy, permissions policy, CSP observed/configured |
| Secrets in repository | VERIFIED with local pattern scan | No tracked credential values; `.env.example` only |
| Dependency vulnerabilities | VERIFIED | npm and NuGet vulnerability scans returned none |
| Full secret scanner | NOT TESTED | `gitleaks` not installed |

## Credential rotation status

Credential rotation is BLOCKED, not silently marked complete:

- The email relay key cannot be changed safely from the backend alone. The existing Apps Script must accept the new key, but the explicit constraint is to keep that deployed script unchanged. Rotation therefore requires an operator with Apps Script deployment control to rotate/accept the key, followed by updating only Azure `Email__RelayKey`.
- Supabase database password rotation requires Supabase project-owner control and a coordinated Azure connection-string update. The current verified connection uses `SSL Mode=VerifyFull` and the bundled public CA; it was not replaced blindly.
- The admin password requires an authenticated identity-management change or a controlled seed reconciliation. Updating an environment variable alone does not prove that an existing Identity row changed.

No credential values are included in this repository or report. After the blocked rotations are performed by an authorized owner, rerun login, database health, email relay, and storage acceptance checks.

## Residual risks

- Inbox placement was not observed in Gmail.
- GA4 DebugView/Realtime was not observed.
- F1 quotas and cold starts can produce transient availability failures.
- Performance has a low mobile Lighthouse score and a non-zero desktop CLS; accessibility scored 100 in the captured runs.
