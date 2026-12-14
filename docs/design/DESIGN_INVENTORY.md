# Forasak Figma Design Inventory

**Source file:** [Forasak — Complete UI/UX — Design System v1](https://www.figma.com/design/mvqf2Uoxg5cv5oO90fgFuR/Forasak-%E2%80%94-Complete-UI-UX---Design-System-v1?node-id=1-62)  
**File key:** `mvqf2Uoxg5cv5oO90fgFuR`  
**Inspection date:** 2026-12-14

## Design-system sources

| Page/frame | Node | Implementation target |
|---|---:|---|
| `00 · Design System` | `0:1` | Shared tokens and primitives |
| `Design System / Brand Foundations` | `1:25` | `design/tokens/tokens.json`, production CSS variables |
| `Button / Primary` | `1:19` | Shared primary action |
| `Card / Content` | `1:21` | Shared content card |
| `Atlas · Components & usability` | `10:249` | Component/accessibility reference |

## Arabic desktop public screens

| Frame | Node | Route |
|---|---:|---|
| `Desktop / 01 · Homepage` | `1:63` | `/` |
| `Desktop / 02 · About` | `1:125` | `/about` |
| `Desktop / 03 · Team Directory` | `1:174` | `/team` |
| `Desktop / 04 · Team Profile` | `1:223` | `/team/{slug}` |
| `Desktop / 05 · Content Hub` | `1:272` | `/content` |
| `Desktop / 06 · Content Detail` | `1:321` | `/content/{slug}` |
| `Desktop / 07 · PDF Guide` | `1:370` | `/content/{slug}/guide` |
| `Desktop / 08 · News Listing` | `1:419` | `/news` |
| `Desktop / 09 · News Detail` | `1:468` | `/news/{slug}` |
| `Desktop / 10 · Stories Listing` | `1:517` | `/stories` |
| `Desktop / 11 · Story Detail` | `1:566` | `/stories/{slug}` |
| `Desktop / 12 · Support` | `1:615` | `/support` |
| `Desktop / 13 · Contact` | `1:664` | `/contact` |
| `Desktop / 14 · Privacy` | `1:713` | `/privacy` |
| `Desktop / 15 · Subscription Overlay` | `1:762` | Overlay on public routes |
| `Desktop / 16 · Feedback Widget` | `1:811` | Widget/modal on public routes |

## English desktop public screens

The equivalent frames are `4:6`, `4:53`, `4:100`, `4:147`, `4:194`, `4:241`, `4:288`, `4:335`, `4:382`, `4:429`, `4:476`, `4:523`, `4:570`, `4:617`, `4:664`, and `4:711`, mapped in the same order to `/`, `/about`, `/team`, `/team/{slug}`, `/content`, `/content/{slug}`, `/content/{slug}/guide`, `/news`, `/news/{slug}`, `/stories`, `/stories/{slug}`, `/support`, `/contact`, `/privacy`, subscription overlay, and feedback widget.

## Mobile public screens

Arabic mobile frames are `2:7`, `2:37`, `2:67`, `2:97`, `2:127`, `2:157`, `2:187`, `2:217`, `2:247`, `2:277`, `2:307`, `2:337`, `2:367`, `2:397`, `2:427`, and `2:457`. English mobile equivalents are `4:758`, `4:786`, `4:814`, `4:842`, `4:870`, `4:898`, `4:926`, `4:954`, `4:982`, `4:1010`, `4:1038`, `4:1066`, `4:1094`, `4:1122`, `4:1150`, and `4:1178`. All use a 390px reference frame and map to the same route order as the desktop inventory.

## CMS screens

The design includes 23 desktop admin frames (`2:487` through `2:1761`) and 23 mobile admin frames (`4:1206` through `4:1800`). They cover login, overview, team, content, categories, news, stories, media, preview, publishing, subscribers, audience, feedback, inquiries, settings, and confirmation. These are design references only until D-10 approval and production Identity/CMS implementation.

## Responsive and interaction requirements

- Arabic is the default direction; English uses LTR.
- Public mobile reference width is 390px; the repository verification matrix also covers 320/375/768/1024/1280/1440/1920px.
- Navigation collapses to a mobile menu; overlays require Escape, focus management, and a visible close action.
- Content filters, share/copy actions, subscription, and feedback are prototype interactions now and service-backed features later.
- Figma copy contains explicit demo notices in several screens; sample metrics and sample content must not be presented as production facts.

## Implementation status

The V2 prototype covers the route families and interactions as a simulated prototype. The production MVC scaffold does not yet implement these screens. This inventory therefore records design coverage, not production completion.
