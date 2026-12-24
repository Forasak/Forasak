import { registerScrollEngine, scrollPage } from "./scrollPage";
import { journeyWheel } from "./journeyWheel";
import { crossing } from "./crossing";
import { animateDeck } from "./deck";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { loadGsap } from "./gsapRuntime";

export function paperStory(
  root: HTMLElement,
  reveal: boolean,
  parallax: boolean,
) {
  let disposed = false;
  let release: (() => void) | undefined;
  void loadGsap().then(({ gsap, ScrollTrigger }) => {
    if (disposed) return;
    const lenis = new Lenis({
      lerp: 0.098,
      wheelMultiplier: 1.13,
      syncTouch: false,
      stopInertiaOnNavigate: true,
      anchors: true,
      autoRaf: false,
      prevent: (node) =>
        node === document.body && node.style.overflow === "hidden",
    });
    const unregister = registerScrollEngine(lenis);
    const stopWheel = journeyWheel(root);
    const frame = (t: number) => lenis.raf(t * 1000);
    const lock = new MutationObserver(() => {
      if (document.body.style.overflow === "hidden") lenis.stop();
      else lenis.start();
    });
    lock.observe(document.body, {
      attributes: true,
      attributeFilter: ["style"],
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(frame);
    const ctx = gsap.context(() => {
      const releaseBridge = root.querySelector(".crossing") ? crossing(root, gsap, scrollPage, parallax) : undefined;
      const track = root.querySelector<HTMLElement>("[data-fs-pain-track]")!;
      const story = root.querySelector<HTMLElement>("[data-fs-problem]")!;
      const update = () => {
        story?.style.setProperty(
          "--travel",
          Math.round((track.scrollWidth + root.clientWidth) * 0.7) + "px",
        );
      };
      story?.classList.add("running");
      update();
      ScrollTrigger.addEventListener("refreshInit", update);
      if (parallax && root.querySelector("[data-fs-hero-image]"))
        gsap.to("[data-fs-hero-image]", {
          scale: 1.13,
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-fs-hero]",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      const travel = story && gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: story,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      const deck = travel && animateDeck(root, travel, (y) =>
        lenis.scrollTo(y, {
          duration: 0.5,
          lerp: 0,
          easing: (t) => 1 - (1 - t) ** 3,
        }),
      );
      if(deck) ScrollTrigger.addEventListener("refresh", deck.measure);
      if (parallax) {
        if (root.querySelector(".questions")) gsap.from(".questions .answer", {
          y: 35,
          stagger: 0.13,
          rotationX: -32,
          transformOrigin: "top",
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".questions",
            start: "top 98%",
            toggleActions: "play none none reset",
          },
        });
        if (root.querySelector("[data-fs-cta] button")) gsap.fromTo(
          "[data-fs-cta] button",
          { scale: 0.89 },
          {
            scale: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: "[data-fs-cta]",
              start: "top 94%",
              end: "center 58%",
              scrub: true,
            },
          },
        );
        const sheets = root.querySelectorAll(".notebook .fs-how-card");
        sheets.forEach((sheet, i) => {
          if (!i) return;
          gsap.to(sheets[i - 1], {
            scale: 0.94,
            rotation: i % 2 ? -2 : 2,
            ease: "none",
            scrollTrigger: {
              trigger: sheet,
              start: "top 84%",
              end: "top 25%",
              scrub: true,
            },
          });
        });
        // Animate independent layers, leaving link and hover transforms free.
        if (root.querySelector("[data-fs-hero-copy]")) gsap.to("[data-fs-hero-copy]", {
          yPercent: (i) => (i ? -12 : -25),
          ease: "none",
          scrollTrigger: {
            trigger: "[data-fs-hero]",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        if (root.querySelector(".fan a")) gsap.fromTo(
          ".fan a",
          {
            "--spread": (i: number) =>
              (1.5 - i) * (document.dir === "rtl" ? -17 : 17) + "%",
            "--rise": (i: number) => (i % 2 ? "18%" : "32%"),
          },
          {
            "--spread": "0%",
            "--rise": "0%",
            ease: "power1.out",
            scrollTrigger: {
              trigger: ".fan",
              start: "top bottom",
              end: "center 60%",
              scrub: true,
            },
          },
        );
        if (root.querySelector(".journey-mark")) gsap.fromTo(
          ".journey-mark",
          { scale: 0.88 },
          {
            scale: 1.06,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-fs-cta]",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
        if (root.querySelector("[data-fs-big-title]")) gsap.fromTo(
          "[data-fs-big-title]",
          { scale: 0.84 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".fs-paper-cut",
              start: "top bottom",
              end: "center center",
              scrub: true,
            },
          },
        );
      }
      // Each hinge inherits its parent's transform. The free edge follows
      // the previous panel, with separate highlights for valley folds.
      for (const fold of root.querySelectorAll(".concertina")) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: fold,
            start: "top bottom",
            end: "bottom 60%",
            scrub: 0.18,
          },
        });
        fold.querySelectorAll(".hinge").forEach((leaf, i) => {
          tl.fromTo(
            leaf,
            { rotationX: i % 2 ? -135 : 73 },
            { rotationX: 0, ease: "sine.out", duration: 1 },
            i * 0.08,
          ).fromTo(
            leaf.firstElementChild!,
            { opacity: i % 2 ? 0.58 : 0.24 },
            { opacity: 0, duration: 1 },
            i * 0.08,
          );
        });
      }
      // The six segments share a spine. Curl the free edge ahead of
      // the spine, then settle the reverse face on the opposite side.
      root.querySelectorAll<HTMLElement>(".sheet-cover").forEach((cover) => {
        const strips = cover.querySelectorAll(".sheet-strip");
        gsap.set(cover, { display: "block" });
        const turn = gsap.timeline({
          scrollTrigger: {
            trigger: cover.parentElement!,
            start: "top bottom",
            end: "top 57%",
            scrub: 0.22,
          },
        });
        turn
          .to(
            strips[0],
            { rotationY: -176, duration: 1, ease: "sine.inOut" },
            0,
          )
          .to(
            Array.from(strips).slice(1),
            {
              rotationY: -13,
              stagger: -0.045,
              duration: 0.35,
              yoyo: true,
              repeat: 1,
            },
            0,
          )
          .to(cover, { opacity: 0, duration: 0.35 }, 0.63);
      });
      if (reveal) {
        root
          .querySelectorAll(
            "[data-fs-hero] h1, [data-words], h2:not(:has([data-words])), .fs-kicker",
          )
          .forEach((el) => {
            if (el.closest(".chapters")) return; // The active sheet reveals its own ink.
            const words = el.querySelectorAll("[data-scroll-word]");
            gsap.from(words.length ? words : el, {
              y: 26,
              clipPath: "inset(0 0 78% 0)",
              duration: 1.05,
              stagger: { amount: 0.36 },
              ease: "sine.out",
              clearProps: "transform,opacity,clipPath",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                toggleActions: "play none none reset",
              },
            });
          });
        root.querySelectorAll(".fs-tilt-card img").forEach((img) => {
          gsap.from(img, {
            clipPath: "inset(0 0 100% 0)",
            ease: "power2.out",
            duration: 0.8,
            scrollTrigger: {
              trigger: img,
              start: "top bottom",
              toggleActions: "play none none reset",
            },
          });
        });
      }
      ScrollTrigger.refresh();
      return () => {
        ScrollTrigger.removeEventListener("refreshInit", update);
        if(deck) ScrollTrigger.removeEventListener("refresh", deck.measure);
        releaseBridge?.();
        deck?.clear();
        story?.classList.remove("running");
        story?.style.removeProperty("--travel");
      };
    }, root);
    let pending = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    resize.observe(root);
    release = () => {
      resize.disconnect();
      cancelAnimationFrame(pending);
      ctx.revert();
      gsap.ticker.remove(frame);
      lock.disconnect();
      stopWheel?.();
      unregister();
      lenis.destroy();
    };
  });
  return () => {
    disposed = true;
    release?.();
  };
}
