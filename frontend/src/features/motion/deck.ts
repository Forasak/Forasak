import type { Gsap } from "./gsapRuntime";

// One continuous pass. Each sheet follows the same shallow arc as its centre
// crosses the viewport. No layout reads or per-card stops while scrubbing.
export function animateDeck(
  root: HTMLElement,
  timeline: ReturnType<Gsap["timeline"]>,
  jump: (y: number) => void,
) {
  const track = root.querySelector<HTMLElement>("[data-fs-pain-track]")!;
  const copy = root.querySelector<HTMLElement>("[data-fs-problem-copy]")!;
  const route = root.querySelector<SVGPathElement>(".route")!;
  const plane = root.querySelector<SVGElement>(".plane")!;
  const flight = root.querySelector<HTMLElement>(".flight")!;
  const length = route.getTotalLength();
  const points = Array.from({ length: 401 }, (_, i) =>
    route.getPointAtLength((i * length) / 400),
  );
  const state = { progress: 0 };
  const cards = Array.from(
    track.querySelectorAll<HTMLElement>("[data-fs-pain-card]"),
  );
  let width = 0,
    distance = 0,
    sx = 0,
    sy = 0;
  let centres: number[] = [];
  let active = -1;
  const controls = Array.from(
    root.querySelectorAll<HTMLButtonElement>(".deck-index button"),
  );
  const controller = new AbortController();
  controls.forEach((button, i) =>
    button.addEventListener(
      "click",
      () => {
        const trigger = timeline.scrollTrigger;
        if (!trigger) return;
        const fraction = (width / 2 + 48 + centres[i]) / distance;
        jump(trigger.start + (trigger.end - trigger.start) * fraction);
      },
      { signal: controller.signal },
    ),
  );
  function draw() {
    const p = state.progress;
    const x = width + 48 - distance * p;
    track.style.transform = `translate3d(${x}px,0,0)`;
    let nearest = -1,
      gap = width / 2;
    cards.forEach((card, i) => {
      const delta = Math.abs(x + centres[i] - width / 2);
      if (delta < gap) {
        nearest = i;
        gap = delta;
      }
      const edge = Math.max(
        -1,
        Math.min(1, (x + centres[i] - width / 2) / (width * 0.65)),
      );
      card.style.transform = `translate3d(0,${edge * edge * 21}px,0) rotateY(${-edge * 10}deg) rotateZ(${edge * 3}deg)`;
    });
    if (nearest !== active) {
      controls[active]?.removeAttribute("aria-current");
      controls[nearest]?.setAttribute("aria-current", "step");
      active = nearest;
    }
    if (!sx) return;
    const n = Math.min(399, Math.floor(p * 400));
    const a = points[n],
      b = points[n + 1],
      f = p * 400 - n;
    const dx = (b.x - a.x) * sx,
      dy = (b.y - a.y) * sy;
    plane.style.transform = `translate3d(${a.x * sx + dx * f}px,${a.y * sy + dy * f}px,0) translate(-50%,-50%) rotate(${Math.atan2(-dy, -dx)}rad)`;
    route.style.strokeDashoffset = String(1 - p);
  }
  function measure() {
    width = root.clientWidth;
    distance = width + track.scrollWidth + 96;
    centres = cards.map((card) => card.offsetLeft + card.offsetWidth / 2);
    sx = flight.clientWidth / 1000;
    sy = flight.clientHeight / 100;
    draw();
  }
  measure();
  timeline
    .to(state, { progress: 1, duration: 1, onUpdate: draw }, 0)
    .to(copy, { opacity: 0.09, yPercent: -12, duration: 0.17 }, 0)
    .to(copy, { opacity: 1, yPercent: 0, duration: 0.13 }, 0.87);
  return {
    measure,
    clear() {
      controller.abort();
      controls[active]?.removeAttribute("aria-current");
      [track, plane, ...cards].forEach((el) =>
        el.style.removeProperty("transform"),
      );
      route.style.removeProperty("stroke-dashoffset");
    },
  };
}
