# Non-Functional Requirements & Acceptance Criteria

| ID | Category | Requirement | Measurable Target / Acceptance |
| :--- | :--- | :--- | :--- |
| **NFR-01** | Responsive & Arabic-first | Desktop, tablet, mobile; Arabic RTL default + English LTR toggle preserving current page | Tested at `360`, `768`, `1024`, `1440` CSS px; zero unintended horizontal scroll or overlapping controls |
| **NFR-02** | Performance | Optimized images, fonts, scripts; deferred nonessential media | Lab/field targets: `LCP <= 2.5 s`, `CLS <= 0.1`, `INP <= 200 ms` (p75) on agreed mobile profile |
| **NFR-03** | Accessibility | WCAG 2.2 AA | Keyboard navigation, visible focus, contrast ratios, form labels/errors, alt text, modal focus trap, `prefers-reduced-motion` |
| **NFR-04** | Security | HTTPS, Identity auth, server-side validation, rate limiting, safe uploads, no leaked secrets/stack traces | Unauthorized `/admin/**` returns 401/403/redirect; invalid uploads rejected; secrets externalized |
| **NFR-05** | Privacy & Retention | Privacy notice, consent-gated GA4 (`D-09`), data minimization, opt-out/deletion | GA4 script does not load before cookie consent; subscriber/survey data kept until opt-out/deletion; feedback/inquiries kept until admin deletes |
| **NFR-06** | Compatibility & Reliability | Major browsers (Chrome, Edge, Firefox, Safari + mobile); graceful degradation | Core journeys pass browser matrix; missing records show 404; external failures show clear retryable messages |
| **NFR-07** | Discoverability & Maintenance | Descriptive URLs, unique meta/OG tags, `sitemap.xml`, `robots.txt`, automated backups (`D-11`) | Sitemap includes published pages only; admin routes disallowed/protected; automated backup & restore tested |
