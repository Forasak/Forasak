# Requirements to Design Traceability

| Requirement | Figma references | Prototype coverage | Production status |
|---|---|---|---|
| FR-01 Homepage | `1:63`, `2:7`, `4:6`, `4:758` | `home` | Not started; D-10 gate |
| FR-02 Shared navigation/footer | `1:64`, `1:119`, mobile public frames | `header`, `footer`, mobile menu | Not started |
| FR-03/04 About | `1:125`, `2:37`, `4:53`, `4:786` | `about` | Not started |
| FR-05/06 Contact | `1:664`, `2:367`, `4:570`, `4:1094` | `contact` with local simulation | Not started |
| FR-07..09 Team/profile/share | `1:174`, `1:223`, mobile equivalents | `team`, `profile`, share UI | Not started |
| FR-10..12 Content/PDF | `1:272`, `1:321`, `1:370` | `content`, `detail`, guide | Not started |
| FR-13..15 Support | `1:615`, `2:337`, `4:523` | `support` | Not started |
| FR-16/17 News | `1:419`, `1:468` | `news`, detail, archive | Not started |
| FR-18/19 Stories | `1:517`, `1:566` | `stories`, detail | Not started |
| FR-20..22 Subscription | `1:762`, `2:427`, `4:664`, `4:1150` | Modal simulation | Not started |
| FR-23..25 Feedback | `1:811`, `2:457`, `4:711`, `4:1178` | Widget/modal simulation | Not started |
| FR-26..29 Admin/CMS/media | `2:487`..`2:1761`, mobile admin frames | Admin simulation | Not started |
| UX-01 RTL/LTR | All public Arabic/English frames | Language toggle | Not started |
| UX-02 accessibility | Design-system page and component atlas | Partial prototype checks | Formal audit pending |
| UX-03 motion | Interaction intent and component atlas | CSS/IntersectionObserver | GSAP production migration pending |

## Traceability rule

Prototype coverage means the route or interaction exists as an illustrative client-side simulation. It does not mean the requirement is implemented securely or backed by production services. Production acceptance requires the SRS requirement, route, Figma node, application slice, API contract, and test evidence to agree.
