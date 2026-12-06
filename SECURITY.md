# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in the Forasak platform, please report it privately to the project owner at `Forasak.eg@gmail.com` with the subject `[SECURITY] Forasak Vulnerability Report`. Do not open a public GitHub issue for security vulnerabilities.

## Security Baseline

- All public and admin traffic must use HTTPS in deployed environments.
- No secrets, API keys, tokens, or connection strings may be committed to source control.
- Admin routes (`/admin/**`) require authenticated `Admin` role access (ASP.NET Core Identity).
- See [docs/security/SECURITY_ARCHITECTURE.md](docs/security/SECURITY_ARCHITECTURE.md) and [docs/security/THREAT_MODEL.md](docs/security/THREAT_MODEL.md).
