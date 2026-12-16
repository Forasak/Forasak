# Testing Strategy, Performance & UAT Plan

## 1. Testing Pyramid
- **Unit Tests (`tests/Forasak.UnitTests`)**: Domain invariants, slug normalization, draft-to-published state transitions, validation rules, CSV escaping, OG text formatting. Fast, zero external dependencies.
- **Integration Tests (`tests/Forasak.IntegrationTests`)**: EF Core + configured PostgreSQL persistence with uniquely identified records, draft/published query isolation, and a safe cleanup boundary. The opt-in PostgreSQL test is compiled/run with `-p:RunPostgresIntegration=true` and `FORASAK_TEST_POSTGRES_CONNECTION`; the default suite retains isolated InMemory coverage for fast controller tests.
- **E2E & Accessibility Tests (`frontend/tests/e2e`)**: Playwright across representative responsive sizes in both `ar` (RTL) and `en` (LTR), with `@axe-core/playwright` enforcing zero violations on the public home route.

## 2. Performance & Security Verification (`NFR-02`, `NFR-04`)
- **Lighthouse CI**: Verify `LCP <= 2.5s`, `CLS <= 0.1`, Accessibility `>= 95` on representative public pages.
- **k6**: Smoke & spike tests on `/`, `/content`, `/api/subscribers`, `/api/feedback` to verify rate limiting and Azure F1 cache hit behavior.
- **OWASP ZAP**: Baseline passive/active scan against local/staging instance before launch.

## 3. UAT Plan Mapping (`SRS Section 10.1`)
- `UAT-01`..`UAT-08` map directly to `FR-01`..`FR-29`, `UX-01`..`UX-03`, and `NFR-01`..`NFR-07` (see `REQUIREMENTS_TRACEABILITY_MATRIX.md`).
- Stakeholder (Mariam Eid) executes UAT on staging before production cutover.
