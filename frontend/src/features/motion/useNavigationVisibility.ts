import { useEffect } from "react";

// Ignore trackpad jitter, overscroll bounce and changes caused by opening a menu.
export function useNavigationVisibility(
  open: boolean,
  path: string,
  setScrolled: (value: boolean) => void,
) {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".theme-page > header");
    if (!header) return;
    let compact = scrollY > 18;
    let last = scrollY,
      accumulated = 0,
      timer = 0;
    const show = () => {
      header.removeAttribute("data-away");
      accumulated = 0;
    };
    const scroll = () => {
      const y = Math.max(
        0,
        Math.min(scrollY, document.documentElement.scrollHeight - innerHeight),
      );
      const delta = y - last;
      last = y;
      if (y > 18 !== compact) {
        compact = y > 18;
        setScrolled(compact);
      }
      if (Math.sign(delta) !== Math.sign(accumulated)) accumulated = 0;
      accumulated += delta;
      if (
        open ||
        y < 105 ||
        accumulated < -7 ||
        document.body.style.overflow === "hidden"
      )
        show();
      else if (accumulated > 48 && !header.hasAttribute("data-away"))
        header.setAttribute("data-away", "true");
      clearTimeout(timer);
      timer = window.setTimeout(show, 480);
    };
    show();
    setScrolled(scrollY > 18);
    window.addEventListener("scroll", scroll, { passive: true });
    header.addEventListener("focusin", show);
    return () => {
      clearTimeout(timer);
      show();
      header.removeEventListener("focusin", show);
      window.removeEventListener("scroll", scroll);
    };
  }, [open, path, setScrolled]);
}
