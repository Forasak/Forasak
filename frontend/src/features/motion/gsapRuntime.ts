export type Gsap = (typeof import("gsap"))["default"];
async function register() {
  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}
let runtime: ReturnType<typeof register> | undefined;
export function loadGsap() {
  return (runtime ??= register());
}
