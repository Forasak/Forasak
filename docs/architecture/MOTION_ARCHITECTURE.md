# Motion Architecture

Motion is implemented in `frontend/src/components.tsx` through GSAP and `ScrollTrigger`, with reusable Motion for React transitions in `frontend/src/features/motion/MotionReveal.tsx`. `Reveal` creates a scoped GSAP context, uses transform/opacity only, and reverts the context on unmount. It is safe under React Strict Mode and does not hide content by CSS before JavaScript starts.

Runtime configuration controls `enabled`, `preset`, `scrollReveal`, `parallax`, `pageTransitions`, `microInteractions`, `decorativeMotion`, reveal duration, and stagger timing. Presets are `off`, `minimal`, `subtle`, `balanced`, and `expressive`. `prefers-reduced-motion: reduce` wins over every administrator setting and disables animation/scroll behavior.

Evidence is recorded in `docs/reports/MOTION_VERIFICATION_REPORT.md`.
