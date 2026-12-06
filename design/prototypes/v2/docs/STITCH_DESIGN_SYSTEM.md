---
name: "Forasak — Building Bridges to Opportunity"
description: "Turquoise-first, Arabic-native editorial and community design system for Forasak (فُرَصَك), bridging ambitious youth to educational and professional opportunities."
---

## Overview

Forasak (فُرَصَك — *بُناة الجسر ورفقاء السير*) is an Arabic-first volunteer youth community platform designed to feel human-centered, optimistic, energetic, and editorially refined. The visual language pairs a **light-first editorial minimalism** with **vivid turquoise storytelling**: crisp whitespace and subtle turquoise-tinted surfaces anchor generous Arabic typography, while Deep Navy provides authoritative contrast and Golden Yellow and Coral bring selective energy to categories and highlights.

Every composition avoids generic SaaS templates, heavy shadows, glassmorphism, or decorative clutter. Instead, layouts rely on deliberate grid asymmetry, bridge-inspired structural motifs, and clear visual hierarchy tailored natively for Arabic RTL reading order and mirrored seamlessly for English LTR.

## Colors

The dominant visual theme is **Turquoise (`#32CBB8`)** — not merely an accent, but the defining character across hero compositions, illustrations, navigation indicators, section transitions, and admin highlights. Because white text on `#32CBB8` does not meet WCAG AA contrast, official Turquoise surfaces always pair with **Deep Navy (`#1B263B`)** text (`on-turquoise`), while text-on-white links and accessible primary interactive fills use **Deep Turquoise (`#006B5F`)** with white text (`on-primary`).

- **Turquoise (`#32CBB8`) & Deep Navy (`#1B263B`):** Core brand identity; used for hero statements, brand graphics, active states, and grounded dark editorial bands.
- **Golden Yellow (`#F4AF42`) & Coral (`#DD6367`):** Selective category accents (e.g., Workshops, Success Stories, Alerts) paired with dark ink (`#1B263B` / `#410008`) for accessible contrast.
- **Light-First Surfaces:** Pure White (`#FFFFFF`) and light turquoise-tinted surfaces (`#F7FEFB`, `#EBF2EF`) ensure calm readability without dark mode.

```yaml
colors:
  turquoise: "#32CBB8"
  on-turquoise: "#1B263B"
  turquoise-tint: "#F2FFFB"
  turquoise-soft: "#E5F4F0"
  turquoise-container: "#B4FFF1"
  on-turquoise-container: "#00201C"
  navy: "#1B263B"
  on-navy: "#FFFFFF"
  navy-soft: "#263046"
  golden-yellow: "#F4AF42"
  on-golden-yellow: "#1B263B"
  golden-container: "#FFEEDC"
  on-golden-container: "#452B00"
  coral: "#DD6367"
  on-coral: "#192337"
  coral-container: "#FFEDEC"
  on-coral-container: "#650716"
  primary: "#006B5F"
  on-primary: "#FFFFFF"
  primary-hover: "#005048"
  primary-container: "#B4FFF1"
  on-primary-container: "#00201C"
  secondary: "#1B263B"
  on-secondary: "#FFFFFF"
  secondary-container: "#D7E2FF"
  on-secondary-container: "#101B30"
  tertiary: "#825500"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#FFEEDC"
  on-tertiary-container: "#291800"
  surface: "#FFFFFF"
  surface-container-low: "#F7FEFB"
  surface-container: "#EBF2EF"
  surface-container-high: "#DDE4E1"
  on-surface: "#1B263B"
  on-surface-variant: "#3C4947"
  outline: "#6C7A77"
  outline-variant: "#BBCAC6"
  success: "#006B5F"
  on-success: "#FFFFFF"
  success-container: "#B4FFF1"
  on-success-container: "#00201C"
  warning: "#825500"
  on-warning: "#FFFFFF"
  warning-container: "#FFEEDC"
  on-warning-container: "#291800"
  error: "#A5393F"
  on-error: "#FFFFFF"
  error-container: "#FFEDEC"
  on-error-container: "#650716"
```

## Typography

Arabic is the primary design experience, using **Almarai** (expressive, geometric-humanist display headlines compatible with Hacen Tunisia) paired with **Cairo** for crisp, highly legible Arabic and Latin body copy, and **IBM Plex Mono** for administrative IDs, timestamps, and tabular figures. Line heights are tuned for Arabic diacritics and ascenders (1.35–1.45 for display/headlines, 1.65 for body copy).

```yaml
typography:
  display-xl:
    fontFamily: "Almarai"
    fontSize: 56px
    fontWeight: 800
    lineHeight: 72px
    letterSpacing: -0.5px
  display-xl-mobile:
    fontFamily: "Almarai"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 44px
    letterSpacing: -0.25px
  display-lg:
    fontFamily: "Almarai"
    fontSize: 44px
    fontWeight: 800
    lineHeight: 58px
    letterSpacing: -0.25px
  display-lg-mobile:
    fontFamily: "Almarai"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Almarai"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: 0px
  headline-lg-mobile:
    fontFamily: "Almarai"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Almarai"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Almarai"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Cairo"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 0px
  title-md:
    fontFamily: "Cairo"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Cairo"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0px
  body-md:
    fontFamily: "Cairo"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Cairo"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Cairo"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  label-md:
    fontFamily: "Cairo"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Cairo"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "IBM Plex Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Public pages use a **12-column fluid-to-fixed editorial grid** (`max-w-[1280px]` on 1440px desktop, `24px` page margins on tablet/mobile, `80px` section rhythm on desktop, `48px` on mobile). The Admin CMS uses a persistent **260px sidebar + fluid workspace** on desktop (`1440px`/`1024px`) collapsing to a top bar and slide-over drawer on mobile (`390px`). All spacing follows a strict 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-lg: 80px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established primarily through **tonal surface shifts** (`surface` -> `surface-container-low` -> `surface-container`) and crisp `1px` `outline-variant` borders rather than heavy drop shadows. Elevated overlays (modals, popups, dropdowns) use a subtle navy-tinted ambient shadow (`0 12px 32px -8px rgba(27, 38, 59, 0.12)`) without backdrop blur or glassmorphism.

## Shapes

Shapes are clean, architectural, and purposeful — avoiding pill-everything or overly bubbly containers. Cards use `16px` (`lg`) corners, interactive buttons and inputs use `10px`–`12px` (`md`), and pills (`full`) are reserved strictly for category badges and status chips.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion reinforces the "bridge and forward movement" metaphor: crisp, directional, and never obstructive. Interactive hover/focus transitions land within `180ms`, filters and modals settle in `220ms`, and scroll-triggered editorial reveals use `360ms` deceleration curves. All animations respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  filter-modal:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  scroll-reveal:
    duration: 360ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, encouraging, practical, and authentic — never corporate, preachy, or hyperbolic. Speaks directly to ambitious Arabic youth (*"اكتشف فرصتك"*, *"قدّم بثقة"*).
- **Terminology:** Consistent Arabic & English terms across public and admin: *المحتوى / Content Hub* (*جلسات / Sessions*, *ورش عمل / Workshops*, *كورسات / Courses*, *مقالات / Articles*, *أدلة وملفات PDF / Guides & PDFs*), *فريق فرصك / Forasak Team*, *قصص النجاح / Success Stories*, *الأخبار / News*, *ادعمنا / Support Us*.
- **Action labels:** Verb-first, outcome-oriented (*"اكتشف المحتوى"*, *"تعرّف علينا"*, *"تصدير CSV"*, *"حفظ المسودة"*).
- **Do's and Don'ts:**
  - **Do** set `dir="rtl"` and `lang="ar"` on all Arabic screens and `dir="ltr"` and `lang="en"` on all English screens.
  - **Do** pair every category color with a visible text label and icon.
  - **Don't** place white text on `#32CBB8` (`turquoise`); always use `#1B263B` (`on-turquoise`) on `#32CBB8`, or `#006B5F` (`primary`) for white-text buttons.
  - **Don't** invent fake metrics, partner logos, or dark-mode toggles.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
