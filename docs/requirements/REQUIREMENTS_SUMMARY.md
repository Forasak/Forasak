# Requirements Summary, Scope & Exclusions

**Source of Truth**: `Forasak_SRS_v0_8.docx` (6 December 2026) + `ملف فرصك.pdf` (S1) + `هوية فرصك (1).pdf` (S2) + Stakeholder S4 wording (6 Dec 2026).
**Approval Status**: Draft with `D-01`–`D-12` answered; pending formal joint signature (SRS Section 11.1).

## 1. Included v1 Scope

- **Public Website (Arabic-first RTL default + English LTR toggle, `D-01`)**:
  - Homepage (`/`), About Us (`/about`), Contact Us (`/contact`), Team Directory & Profiles (`/team`, `/team/{slug}`), Content Hub & Details (`/content`, `/content/{slug}`), News & Archive (`/news`, `/news/{slug}`), Success Stories & Projects (`/stories`, `/stories/{slug}`), Support Us (`/support`), Privacy Policy (`/privacy`), Not-Found / Error pages.
  - Interactive features: Color-coded content category filtering without full reload, personalized Share & Copy Link with auto-generated OG image cards for team profiles and success stories (`D-08`), dismissible mailing-list popup with optional demographic survey (`D-06`), non-blocking 1–5 star feedback widget (`D-07`), cookie consent banner gating Google Analytics 4 (`D-09`).
- **Administrative CMS (`/admin`, `/admin/login`)**:
  - Single `Admin` role only (`D-02`).
  - Draft, preview, publish, unpublish, and manual archive lifecycle for Team, Content, News, and Success Stories.
  - Guide PDF upload + external recording/resource links (`D-03`), image upload + alt text + optimized derivatives (`FR-29`).
  - Subscriber list + aggregate demographic counts + CSV export (`D-06`).
  - Feedback ratings mean/count + comments review (`D-07`), Contact & Support inquiries review, and approved site settings management.

## 2. Explicit Exclusions (Out of Scope for v1)

Per SRS Section 1.4 & `D-01`–`D-12`, the following are **excluded** unless formally approved via change control:
- Native mobile apps
- Public user accounts, registration, or login
- `Editor` or multi-role CMS permissions (`D-02`)
- Full LMS, video hosting, progress tracking, or certificates (`D-03`)
- Shopping cart, merchandise inventory, order handling, or delivery
- Payment gateway, payment links, or card/wallet data collection (`D-05`)
- Browser push notifications
- Public forums or public comment/review feeds
- Automated email newsletter campaigns or external mailing-provider integration (`D-06`)
- Direct opportunity application forms/tracking
- Public story submission form (out of v1 baseline)
- Automatic news archiving (manual admin archive only, `FR-17`)
