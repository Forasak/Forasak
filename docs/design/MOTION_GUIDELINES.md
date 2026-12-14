# Forasak Motion Guidelines

Motion should clarify hierarchy and feedback while keeping native scrolling and content access intact.

## Tokens

- Micro-interactions: 120–220ms.
- Section reveals: 300–600ms.
- Use opacity and transform first; avoid animating layout dimensions.
- Use one-time viewport reveals for content sections.
- Provide `prefers-reduced-motion: reduce` behavior that removes non-essential movement.

## Required behaviors

- Page entry may fade and translate a small distance.
- Cards may gain a restrained elevation on hover/focus.
- Mobile navigation, dialogs, and feedback controls need visible state transitions.
- Focus must never be hidden by motion.
- Motion must not delay navigation or make content unavailable to keyboard or screen-reader users.

## Implementation boundary

The current V2 prototype uses CSS transitions and `IntersectionObserver`. The production baseline calls for GSAP `ScrollTrigger` wrapped in `gsap.matchMedia()`; that migration is Phase 06 work after D-10 approval. No performance claim is made until rendered browser evidence exists.
