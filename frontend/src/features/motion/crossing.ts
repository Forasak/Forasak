import type { Gsap } from "./gsapRuntime";

// Keep all four chapters in normal flow if the reading area is too short.
export function crossing(
  root: HTMLElement,
  gsap: Gsap,
  jump: (y: number) => void,
  parallax = true,
) {
  const section = root.querySelector<HTMLElement>(".crossing")!;
  const media = gsap.matchMedia();
  media.add(
    "(min-width: 740px) and (min-height: 365px), (max-width: 739px) and (min-height: 560px)",
    () => {
      const slides = Array.from(
        section.querySelectorAll<HTMLElement>("article"),
      );
      const buttons = Array.from(section.querySelectorAll("button"));
      const counter = section.querySelector<HTMLElement>(".chapter-label span")!;
      const last = slides.length - 1;
      const signal = new AbortController();
      section.classList.add("is-crossing");
      let current = -1;
      const activate = (i: number) => {
        if (current === i) return;
        current = i;
        counter.textContent = `/ 0${i + 1} — 04`;
        slides.forEach((slide, index) => slide.toggleAttribute("data-active", i === index));
        buttons.forEach((button, index) => {
          if (i === index) button.setAttribute("aria-current", "step");
          else button.removeAttribute("aria-current");
        });
      };
      gsap.set(section, {
        scrollTrigger: {
          trigger: section,
          start: "top 58%",
          end: "bottom top",
          toggleClass: "printing",
        },
      });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => activate(Math.round(self.progress * last)),
          onRefresh: (self) => activate(Math.round(self.progress * last)),
        },
      });
      activate(Math.round((tl.scrollTrigger?.progress ?? 0) * last));
      const spans = section.querySelectorAll(".bridge-span");
      if (!spans.length) tl.to({}, {duration:last});
      if (parallax && spans.length) tl.to(".flight-paper", { x: 900, duration: 3 }, 0)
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
        if (i && spans[i]) {
          tl.fromTo(
            spans[i],
            { y: 150, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.7, ease: "power2.out" },
            i - 0.84,
          );
        }
        buttons[i].addEventListener(
          "click",
          () => {
            const st = tl.scrollTrigger!;
            jump(st.start + ((st.end - st.start) * i) / last);
          },
          { signal: signal.signal },
        );
      });
      if (parallax && window.matchMedia("(hover: hover) and (pointer:fine)").matches) {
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
        section.classList.remove("is-crossing", "printing");
        counter.textContent = "/ 01 — 04";
        slides.forEach((slide) => slide.removeAttribute("data-active"));
        buttons.forEach((b) => b.removeAttribute("aria-current"));
      };
    },
    section,
  );
  return () => media.revert();
}
