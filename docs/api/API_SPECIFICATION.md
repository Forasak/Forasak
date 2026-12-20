# Forasak API Specification

This is the Phase 06 API contract and route inventory. The current implementation is verified in `docs/reports/PHASE_06_07_FINAL_VERIFICATION.md`; this file remains the stable contract reference.

## Conventions

- Base path: `/api/v1`.
- JSON uses camelCase; timestamps are ISO 8601 UTC.
- Errors use RFC 9457 Problem Details.
- Public reads return published content only.
- Admin writes require an authenticated `Admin` role and anti-forgery protection where cookie-authenticated.
- List endpoints use `page`, `pageSize`, stable sorting, and bounded maximum page size.

## Endpoint groups

| Group | Endpoints | Auth |
|---|---|---|
| Content | `GET /content`, `GET /content/{slug}` | Public published read |
| Team | `GET /team`, `GET /team/{slug}` | Public published read |
| News | `GET /news`, `GET /news/{slug}` | Public published read |
| Stories | `GET /stories`, `GET /stories/{slug}` | Public published read |
| Social cards | `GET /og/team/{slug}.png`, `GET /og/story/{slug}.png` (also under `/api/v1/og`) | Public, published records only |
| Discovery | `GET /robots.txt`, `GET /sitemap.xml` | Public |
| Engagement | `POST /subscribers`, `POST /feedback`, `POST /inquiries` | Public, validated/rate-limited |
| Admin content | `POST/PUT /admin/content`, `POST /admin/content/{id}/publish` | Admin |
| Admin media | `POST /admin/media` | Admin, upload policy |
| Admin reporting | `GET /admin/subscribers/export`, `GET /admin/feedback/stats` | Admin |

## Error contract

```json
{
  "type": "https://forasak.example/problems/validation",
  "title": "Validation failed",
  "status": 400,
  "detail": "One or more fields are invalid.",
  "instance": "/api/v1/subscribers",
  "errors": { "email": ["A valid email is required."] }
}
```

The machine-readable endpoint inventory is in `openapi.yaml`. It intentionally distinguishes proposed endpoints from the currently implemented MVC scaffold.
