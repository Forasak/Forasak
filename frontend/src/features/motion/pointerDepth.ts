// CSS translate is independent of GSAP's scroll-driven scale and rotation.
export function pointerDepth(root: HTMLElement) {
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  const targets = root.querySelectorAll<HTMLElement>("[data-fs-hero], .fan a");
  for (const area of targets) {
    const image = area.querySelector("img");
    if (!image) continue;
    let frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      image?.style.removeProperty("translate");
    }
    area.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse") return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const rect = area.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width;
          const y = (event.clientY - rect.top) / rect.height;
          image.style.translate = `${(0.5 - x) * 2.6}% ${(0.5 - y) * 2.6}%`;
        });
      },
      options,
    );
    area.addEventListener("pointerleave", reset, options);
    controller.signal.addEventListener("abort", reset);
  }
  return () => controller.abort();
}
