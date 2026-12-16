export type Gsap = typeof import("gsap")["default"];
type ScrollTrigger = typeof import("gsap/ScrollTrigger")["ScrollTrigger"];

let runtimePromise: Promise<{ gsap: Gsap; ScrollTrigger: ScrollTrigger }> | undefined;

/** Load motion code only when the visitor engages with the page. */
export function loadGsap() {
  runtimePromise ??= new Promise((resolve, reject) => {
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      for (const eventName of ["pointerdown", "keydown", "scroll", "touchstart"]) {
        window.removeEventListener(eventName, start, { capture: true });
      }
      void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([gsapModule, triggerModule]) => {
        const gsap = gsapModule.default;
        const ScrollTrigger = triggerModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);
        resolve({ gsap, ScrollTrigger });
      }).catch(reject);
    };
    for (const eventName of ["pointerdown", "keydown", "scroll", "touchstart"]) {
      window.addEventListener(eventName, start, { capture: true, once: true, passive: true });
    }
  });
  return runtimePromise;
}
