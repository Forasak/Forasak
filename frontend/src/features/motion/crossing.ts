import type { Gsap } from "./gsapRuntime";

// Keep all four chapters in normal flow if the reading area is too short.
export function crossing(
  root: HTMLElement,
  gsap: Gsap,
  jump: (y: number) => void,
) {
  const section = root.querySelector<HTMLElement>(".crossing")!;
  const media = gsap.matchMedia();
  media.add(
    "(min-width: 951px) and (min-height: 610px), (max-width:950px) and (min-height:690px)",
    () => {
      const slides = Array.from(
        section.querySelectorAll<HTMLElement>("article"),
      );
      const buttons = Array.from(section.querySelectorAll("button"));
      const signal = new AbortController();
      section.classList.add("is-crossing");
      let current = -1;
      const activate = (i: number) => {
        if (current === i) return;
        current = i;
        buttons.forEach((button, index) => {
          if (i === index) button.setAttribute("aria-current", "step");
          else button.removeAttribute("aria-current");
        });
      };
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => activate(Math.round(self.progress * 3)),
        },
      });
      activate(0);
      gsap.set(slides.slice(1), { autoAlpha: 0, y: 16 });
      const spans = section.querySelectorAll(".bridge-span");
      tl.to(".flight-paper", { x: 900, duration: 3 }, 0)
        .to(
          ".flight-paper",
          { y: -92, duration: 0.5, yoyo: true, repeat: 5, ease: "sine.inOut" },
          0,
        )
        .from(".sunrise", { y: 132, x: -130, duration: 3 }, 0)
        .fromTo(".clouds", { x: 18 }, { x: 119, duration: 3 }, 0)
        .fromTo(".birds", { x: -60 }, { x: 225, y: -22, duration: 3 }, 0)
        .to(".boat", { x: 620, duration: 3 }, 0)
        .from(".city", { y: 72, duration: 1.4 }, 0)
        .fromTo(
          ".paper-landscape",
          { rotation: -4 },
          { rotation: 2, duration: 3 },
          0,
        );
      slides.forEach((slide, i) => {
        if (i) {
          tl.to(slides[i - 1], { y: -16, duration: 0.16 }, i - 0.66)
            .set(slides[i - 1], { autoAlpha: 0 }, i - 0.5)
            .set(slide, { autoAlpha: 1 }, i - 0.5)
            .to(slide, { y: 0, duration: 0.16 }, i - 0.5)
            .from(
              spans[i],
              { y: 175, autoAlpha: 0, duration: 0.62, ease: "power2.out" },
              i - 0.8,
            );
        }
        buttons[i].addEventListener(
          "click",
          () => {
            const st = tl.scrollTrigger!;
            jump(st.start + ((st.end - st.start) * i) / 3);
          },
          { signal: signal.signal },
        );
      });
      if (window.matchMedia("(hover: hover) and (pointer:fine)").matches) {
        const print = section.querySelector<HTMLElement>(".bridge-print")!;
        const tiltX = gsap.quickTo(print, "rotationX", {
          duration: 0.45,
          ease: "power2.out",
        });
        const tiltY = gsap.quickTo(print, "rotationY", {
          duration: 0.45,
          ease: "power2.out",
        });
        const frame = print.parentElement!;
        frame.addEventListener(
          "pointermove",
          (event) => {
            const box = frame.getBoundingClientRect();
            tiltX(8 * (0.5 - (event.clientY - box.top) / box.height));
            tiltY(10 * ((event.clientX - box.left) / box.width - 0.5));
          },
          { signal: signal.signal },
        );
        frame.addEventListener(
          "pointerleave",
          () => {
            tiltX(0);
            tiltY(0);
          },
          { signal: signal.signal },
        );
      }
      return () => {
        signal.abort();
        section.classList.remove("is-crossing");
        buttons.forEach((b) => b.removeAttribute("aria-current"));
      };
    },
    section,
  );
  return () => media.revert();
}
