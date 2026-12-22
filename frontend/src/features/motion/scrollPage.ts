import type Lenis from "lenis";

// The landing page owns inertia. Other routes scroll natively.
let active: Lenis | undefined;

export function registerScrollEngine(engine: Lenis) {
  active = engine;
  return () => {
    if (active === engine) active = undefined;
  };
}

export function scrollPage(top: number, reduce = false) {
  const engine = active;
  const immediate = reduce || window.matchMedia("(prefers-reduced-motion: reduce)").matches
    || document.documentElement.dataset.motionPreset === "off";
  if (!engine) {
    window.scrollTo({ top, behavior: immediate ? "instant" : "smooth" });
    return;
  }
  // Cancel any unfinished wheel or chapter tween before measuring distance.
  engine.reset();
  engine.scrollTo(top, {
    immediate,
    lerp: 0,
    duration: Math.min(1.2, 0.45 + Math.abs(window.scrollY - top) / 9000),
    easing: t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
  });
}
