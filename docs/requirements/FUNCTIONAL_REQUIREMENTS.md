# Functional Requirements & UX Specifications

> **Notation**: `[R / Must]` = Stakeholder Requested; `[P / Must | Should]` = Proposed; all pending formal SRS v0.8 joint sign-off.

## Public Pages & Communication (Section 3)
- **FR-01 | Homepage `[P / Must]`**: Concise branded introduction, primary CTA to explore content, links to team, stories, news, support, contact. Featured items from published records only; empty featured sections hidden or show fallback.
- **FR-02 | Consistent Navigation `[P / Must]`**: Desktop nav, keyboard-accessible mobile menu, footer, and recovery-friendly 404/error pages.
- **FR-03 | Organization Pitch (`/about`) `[R / Must]`**: Problem, vision, mission, objectives, services, four focus areas (self-understanding, searching, applying, excelling), and four audiences (`S1`, `S4`). No unsupported stats.
- **FR-04 | Storytelling Experience `[R / Must]`**: Bridge/journey visual narrative with restrained scroll-triggered reveals; readable without motion; no scroll hijacking; mobile preserves section sequence.
- **FR-05 | Contact Channels `[R / Must]`**: Display `Forasak.eg@gmail.com` and the 5 verified social links (`S4`, tracking params stripped).
- **FR-06 | Contact Form `[P / Must]`**: Name, email, optional subject, message; server-side validation, anti-spam/rate-limit, persist + deliver to `Forasak.eg@gmail.com`. Confirm only on success; preserve input on failure.

## Team & Educational Content (Section 4)
- **FR-07 | Team Directory & Cards `[R / Must]`**: Published members with approved name, role, image (accessible fallback), short bio, personal visual accent.
- **FR-08 | Individual Profiles (`/team/{slug}`) `[R / Must]`**: Stable URL, approved bio, optional contributions, quote, professional links. Unpublished profiles return 404 to public.
- **FR-09 | Personalized Sharing `[R / Must]`**: Share & Copy Link actions, OG metadata (e.g., "Meet me at Forasak"), auto-generated Arabic-capable image card (`D-08`) using only approved name, role, image.
- **FR-10 | Categorized Content Library `[R / Must]`**: Sessions, workshops, courses, articles, guides/PDFs (extensible). Brand-derived color + visible text label (not color-only). Published items only.
- **FR-11 | Filter & Discover Content `[R / Must]`**: "All" + type filters updating without unnecessary full page reload; helpful empty state.
- **FR-12 | Content Detail & Resource Access (`/content/{slug}`) `[R / Must]`**: Title, type, summary, learning outcomes, access/recording link (external) or uploaded guide PDF (`D-03`), optional presenter/date/duration.

## Support, News & Impact (Section 5)
- **FR-13 | Financial Support Info (`/support`) `[R / Must]`**: Display stakeholder-supplied bank/wallet details verbatim (`D-05`). Zero payment links or card-entry fields.
- **FR-14 | Non-Financial Support `[R / Must]`**: Advice & expertise, volunteering, sponsorship inquiries, organizational partnerships.
- **FR-15 | Support Inquiry Form `[P / Must]`**: Contact details, support category, message; persist + deliver to `Forasak.eg@gmail.com`.
- **FR-16 | News & Announcements (`/news`, `/news/{slug}`) `[R / Must]`**: Meetups, events, winners, project updates, merchandise announcements (no e-commerce). Chronological order, past-event labeling.
- **FR-17 | News Sharing & Archiving `[P / Should]`**: Direct URLs, optional share actions, **manual** admin archive (no auto-archiving).
- **FR-18 | Stories & Projects (`/stories`, `/stories/{slug}`) `[R / Must]`**: Winners, projects, experiences, testimonials, impact stories with approved names, description, outcome, image, optional external link.
- **FR-19 | Shareable Story Pages `[R / Must]`**: Stable URL, Share/Copy Link, OG metadata + auto-generated image card (`D-08`).

## Mailing List & Experience Feedback (Section 6)
- **FR-20 | Dismissible Subscription Popup `[R / Must]`**: Triggered on first visit via scroll threshold or desktop exit intent (touch = scroll only; never on initial page load or 8s timer, `D-06`). Closable via button + `Escape`, restores focus, suppressed 7 days on dismiss, suppressed permanently on signup.
- **FR-21 | Subscription & Optional Demographics `[R / Must]`**: Required valid email + explicit consent checkbox (same checkbox for all ages, `D-06`). Optional age range, study/employment status, discovery source. Duplicate email prevented.
- **FR-22 | Subscription Lifecycle & Stats `[P / Must]`**: Store status & consent timestamp, support opt-out, aggregate counts by optional fields, admin CSV export (`D-06`).
- **FR-23 | Visit-Based Feedback Invitation `[R / Must]`**: Non-blocking side widget (compact bottom-edge on phones); delayed until mailing popup is closed/skipped; dismissible for remainder of visit.
- **FR-24 | Rating & Optional Comment `[R / Must]`**: 1–5 stars + optional anonymous comment; thank-you state; rate-limited.
- **FR-25 | Feedback Reporting `[P / Should]`**: Admin views mean rating, total count ("No ratings yet" when 0), and comments.

## Administration & Media (Section 7)
- **FR-26 | Protected Admin Access `[P / Must]`**: Single `Admin` role (`D-02`); ASP.NET Core Identity authentication; public cannot access `/admin/**` or private submissions.
- **FR-27 | Content Lifecycle `[P / Must]`**: Create (AR/EN), edit, preview, publish, unpublish, archive Team, Content, News, Stories; manage categories & links. Editing a published item must NOT expose its unpublished draft.
- **FR-28 | Site & Engagement Management `[P / Should]`**: Manage approved homepage/about/contact/support fields; view subscriber stats/CSV, inquiries, feedback.
- **FR-29 | Media Uploads `[P / Must]`**: Approved image formats + guide PDFs (`D-03`), size limits, alt text, optimized public image derivatives.

## Visual Design & Motion (Section 8)
- **UX-01 | Design Direction `[R / Must]`**: Modern, minimal, youthful, trustworthy; generous whitespace; Arabic-first RTL + English LTR toggle; Cairo body + approved free Arabic display font.
- **UX-02 | Responsive & Interactive Cards `[R / Must]`**: Coherent cards, clear focus/touch states, no hover-only essential info.
- **UX-03 | Smooth Motion `[R / Must]`**: Restrained GSAP scroll storytelling, card reveals (once per view), hover/filter/modal transitions, `prefers-reduced-motion` support, no scroll hijacking.
