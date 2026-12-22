// Drive a single continuous rotation. Both directions of travel add speed,
// and a short decay eases the rays back to their idle pace without reversing.
export function journeyWheel(root: HTMLElement) {
  const spokes = root.querySelector<SVGGElement>('.journey-mark[data-loop="true"] .sun-spokes');
  if (!spokes) return;
  const animation = spokes.animate(
    [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
    { duration: 36000, iterations: Infinity },
  );
  let speed = 1;
  let y = window.scrollY;
  let frame = 0;
  let lastTime = performance.now();
  const tick = (time: number) => {
    const dt = Math.max(1, time - lastTime);
    const distance = Math.abs(window.scrollY - y);
    y = window.scrollY;
    lastTime = time;
    const target = 1 + Math.min(13, distance * 6 / Math.min(dt, 32));
    speed += (target - speed) * (1 - Math.exp(-dt / (target > speed ? 65 : 260)));
    if (speed < 1.015 && !distance) speed = 1;
    animation.updatePlaybackRate(speed);
    frame = speed > 1 ? requestAnimationFrame(tick) : 0;
  };
  const start = () => {
    if (frame) return;
    lastTime = performance.now() - 16;
    frame = requestAnimationFrame(tick);
  };
  window.addEventListener("scroll", start, {passive: true});
  return () => {
    window.removeEventListener("scroll", start);
    cancelAnimationFrame(frame);
    animation.cancel();
  };
}
