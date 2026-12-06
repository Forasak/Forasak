# ADR-004: Draft vs Published Content Separation

- **Status**: Proposed
- **Date**: 2026-12-07
- **Context**: `FR-27` requires that editing a published item does NOT expose its unpublished draft to public visitors.
- **Decision**: Store explicit `draft_*` and `published_*` (or versioned snapshot) columns on publishable entities (`team_members`, `content_items`, `news_items`, `success_stories`) alongside `status` (`Draft`, `Published`, `Archived`) and `published_at`. Public queries read **only** `published_*` where `status = 'Published'`.
- **Alternatives Considered**: Single-row `Status` flag only (rejected: editing a published item in-place would either unpublish it or leak unfinished edits); full event-sourced revision log (rejected: over-engineered for v1).
- **Consequences**: Zero risk of leaking draft edits; instant admin preview of `draft_*` fields; atomic publish operation copies `draft_*` to `published_*`.
