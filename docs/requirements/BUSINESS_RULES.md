# Business Rules

1. **BR-01 (Publication Isolation)**: Only items with `Status = Published` (and a published snapshot) are visible on public routes, sitemaps, and RSS/feeds. Editing a published item creates or updates a `Draft` version without altering the live published version until explicitly published (`FR-27`).
2. **BR-02 (Bilingual Fallback)**: Arabic (`ar`) is the default locale. If an English (`en`) translation is missing for a non-critical field, UI behavior must handle it gracefully without crashing or exposing raw keys (`D-01`).
3. **BR-03 (Consent Before Publication)**: Team profiles, quotes, and success stories are published only after WhatsApp "I agree" consent is recorded by Forasak staff (SRS Section 5.3).
4. **BR-04 (Single Admin Role)**: Only one `Admin` role exists in v1 (`D-02`). No self-registration or public accounts exist.
5. **BR-05 (No Payment Processing)**: Support page displays verified bank/wallet details only (`D-05`). No payment links, gateways, or card inputs may be rendered.
6. **BR-06 (Subscription Popup & Deduplication)**: Popup triggers only on scroll threshold or desktop exit intent (never on initial load or fixed timer). Dismissal suppresses for 7 days; signup suppresses permanently. Duplicate email submissions update/acknowledge without creating duplicate rows (`FR-20`, `FR-21`, `D-06`).
7. **BR-07 (Consent-Gated Analytics)**: Google Analytics 4 scripts must not execute or set cookies until the visitor explicitly accepts analytics cookies (`D-09`, `NFR-05`).
8. **BR-08 (Manual News Archiving)**: News items are never auto-archived by date; only explicit admin action moves a news item to `Archived` (`FR-17`).
9. **BR-09 (Feedback Constraints)**: Ratings must be integers `1..5`; comments are optional and anonymous; zero-response state displays a localized "No ratings yet" message (`FR-24`, `FR-25`).
10. **BR-10 (Safe Inquiry Persistence)**: Contact and Support inquiries are persisted to the database before attempting SMTP delivery so temporary email failures never lose user messages (`FR-06`, `FR-15`).
