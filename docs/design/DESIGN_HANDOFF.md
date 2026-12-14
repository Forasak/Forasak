# Forasak Design Handoff

## Source of truth

Figma governs visual appearance and interaction intent. The SRS governs functional scope, and the brand documents govern identity. When the design shows a demo state or sample value, the implementation must label it as illustrative until approved data exists.

## Confirmed foundations

- Arabic-first Cairo typography.
- Turquoise-led brand system with navy ink.
- Official palette: `#32CBB8`, `#1B263B`, `#F4AF42`, `#DD6367`, and `#FFFFFF`.
- Reusable 16px-radius button/card language in the design-system frame.
- Responsive public references at desktop and 390px mobile sizes.
- Public and CMS surfaces are separate visual contexts.

## Handoff to code

| Figma concept | Prototype location | Production location after D-10 |
|---|---|---|
| Brand tokens | `design/tokens/tokens.json`, `design/prototypes/v2/src/style.css` | `Forasak.Web/ClientApp/src/styles` and Tailwind theme |
| Public shell | `app.js`: `header`, `footer` | Razor `_Layout`, `_Header`, `_Footer` |
| Content cards | `app.js`: `card` | `_ResourceCard.cshtml` / typed view model |
| Team cards | `app.js`: `teamCard` | `_MemberCard.cshtml` / typed view model |
| Mobile navigation | `app.js`: `data-action="menu"` | TypeScript module with focus and Escape handling |
| Subscription/feedback overlays | `app.js` modal handlers | Accessible `<dialog>` + API-backed TypeScript |
| Admin screens | `app.js` admin views | Admin area, Identity, vertical slices |

## Asset policy

The prototype uses local copies in `design/prototypes/v2/public/media/`. Production must reuse approved assets, self-host fonts where licensing permits, add localized alt text, and reject temporary Figma URLs in runtime code. The official logo must not be redrawn or replaced.

## Verification plan

1. Render representative homepage, content, detail, contact, admin login, and feedback states.
2. Compare 1440px Arabic, 390px Arabic, 1440px English, and 390px English against Figma.
3. Verify no horizontal overflow, focus visibility, keyboard flow, reduced motion, asset loading, and route transitions.
4. Record screenshot evidence in `artifacts/visual-review/` and update `docs/reports/VISUAL_VERIFICATION_REPORT.md`.

## Open design decisions

- Final approved copy and official portraits are still pending.
- The SRS remains pending formal joint sign-off.
- The precise production boundary between Figma CMS screens and the first approved release needs stakeholder confirmation.
