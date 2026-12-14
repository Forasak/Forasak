# Motion Verification Report

## Implemented motion

- GSAP `Reveal` uses `ScrollTrigger` with `once: true`, transform/opacity only, scoped cleanup, and configurable duration/preset.
- Homepage hero has two low-cost floating orbs and image drift animation.
- Route entry, button/card hover, modal, mobile menu, filter, and widget state transitions remain CSS/React interactions.
- `prefers-reduced-motion` disables CSS animation, smooth scroll, and GSAP initialization.
- Admin Appearance Studio can set `off`, `minimal`, `subtle`, `balanced`, or `expressive`.

## Browser evidence

On `http://localhost:5173/?lang=ar`, the browser reported `data-motion-preset="balanced"`; scrolling through the page left reveal elements visible and the hero contained the motion classes. The communication widget toggled from `aria-expanded=false` to `true` and displayed a configured contact action. A production recording was not generated because the available in-app browser supports screenshots/interaction but no exportable video recorder.

## Accessibility

Motion is not required for content visibility. Reduced motion is implemented in CSS and checked before GSAP setup. Focusable controls retain visible focus styles.

## Remaining verification

Representative Lighthouse/INP measurements and low-powered-device performance profiling are pending. No universal 60 FPS claim is made.
