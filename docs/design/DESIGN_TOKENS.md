# Forasak Design Tokens

Tokens are extracted from Figma `0:1` / `1:25` and reconciled with the approved accessibility guidance in `docs/design/DESIGN_SYSTEM.md`.

## Color

| Token | Value | Use |
|---|---|---|
| `brand.turquoise` | `#32CBB8` | Brand surfaces and accents; use navy ink on top |
| `brand.navy` | `#1B263B` | Primary text, dark sections, admin context |
| `brand.yellow` | `#F4AF42` | Workshops and highlight accent |
| `brand.coral` | `#DD6367` | Articles, stories, alert accent |
| `brand.white` | `#FFFFFF` | Canvas and inverse content |
| `semantic.deepTurquoise` | `#006B5F` | Accessible white-text action/link color |
| `semantic.border` | `#DBE8E5` | Dividers and input borders |
| `semantic.mint` | `#E9F9F5` | Low-emphasis surfaces |

## Typography

| Token | Value |
|---|---|
| `font.family.arabic` | `Cairo, Noto Sans Arabic, system-ui, sans-serif` |
| `font.family.arabicDisplay` | `Almarai, Cairo, system-ui, sans-serif` |
| `font.family.english` | `Manrope, Inter, system-ui, sans-serif` |
| `font.family.mono` | `IBM Plex Mono, monospace` |
| Figma primary face | Cairo Arabic |

## Layout and motion

| Token | Value |
|---|---:|
| `radius.card` | `16px` |
| `radius.control` | `12px` |
| `control.minHeight` | `48px` |
| `breakpoint.mobile` | `390px` |
| `breakpoint.tablet` | `768px` |
| `breakpoint.laptop` | `1024px` |
| `breakpoint.desktop` | `1440px` |
| `motion.micro` | `120–220ms` |
| `motion.reveal` | `300–600ms` |

The existing W3C-style token file remains the machine-readable source. Production CSS should expose semantic custom properties and logical spacing utilities rather than page-specific literals.
