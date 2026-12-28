# Production Environment Variables

This document intentionally lists names and ownership only. It contains no secret values.

## Azure App Service — `forasak-api`

Store in Azure App Service **Configuration → Application settings** or **Connection strings**. Never copy these to GitHub, Vercel, terminal output, or source code.

| Name | Classification | Purpose |
|---|---|---|
| `ConnectionStrings__Forasak` | SECRET | PostgreSQL connection; must retain `SSL Mode=VerifyFull` and the CA path |
| `Forasak__AdminEmail` | Non-secret | Admin identity email |
| `Forasak__AdminPassword` | SECRET | Admin seed/reconciliation secret |
| `Cors__Origins__0` | Non-secret | `https://forasak.vercel.app` |
| `Public__BaseUrl` | Non-secret | Public Vercel origin |
| `AllowedHosts` | Non-secret | Azure API host |
| `ASPNETCORE_ENVIRONMENT` | Non-secret | `Production` |
| `Supabase__Url` | Non-secret | Supabase project URL |
| `Supabase__ServiceRoleKey` | SECRET | Server-side Storage access |
| `Supabase__StorageBucket` | Non-secret | `forasak-media` |
| `Supabase__PublicStorageBaseUrl` | Non-secret | Public object URL prefix |
| `Email__Provider` | Non-secret | `AppsScript` |
| `Email__OfficialRelayUrl` | Non-secret | Deploy ForasakMail.gs as forasak.eg@gmail.com only |
| `Email__RelayKey` | SECRET | Backend-to-relay authentication |
| `Email__ToAddress` | Non-secret | Owner recipient |
| `Email__PublicApiUrl` | Non-secret | Azure API public URL |
| `Email__PublicSiteUrl` | Non-secret | Vercel site URL |
| `Email__BrandImageUrl` | Non-secret | Public logo URL |

## Vercel Production

Store in the Vercel project Production environment:

| Name | Classification | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | Non-secret | Azure API origin |
| `VITE_GA4_MEASUREMENT_ID` | Public identifier | GA4 measurement ID; consent-gated in the client |

Vite variables are public in the browser bundle. Never put database passwords, service-role keys, relay keys, or admin passwords in Vercel `VITE_*` variables.

## Rotation procedure

Rotate a secret in its system of record first, update the Azure setting, restart/redeploy, and run `/healthz`, admin login/CSRF, Storage, and email relay checks. Do not rotate the Apps Script relay key until the deployed script is prepared to accept the replacement.
