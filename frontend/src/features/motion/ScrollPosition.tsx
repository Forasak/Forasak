import { routePath } from "../../hosting";
import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

const initialUrl = routePath() + location.search;
const reload =
    (
        performance.getEntriesByType(
            "navigation",
        )[0] as PerformanceNavigationTiming
    )?.type === "reload";
let navigated = false;

export function ScrollPosition() {
    const { pathname, search } = useLocation();
    useLayoutEffect(() => {
        const url = pathname + search;
        if (url !== initialUrl) navigated = true;
        const key = "forasak.position:" + url;
        let target = 0;
        try { if (!navigated && reload) target = Number(sessionStorage.getItem(key)); } catch { /* Storage unavailable */ }
        let active = target > 0;
        const restore = () => {
            if (active) window.scrollTo({ top: target, behavior: "instant" });
        };
        const observer = new ResizeObserver(restore);
        const stop = () => {
            active = false;
            observer.disconnect();
        };
        const save = () => { try { sessionStorage.setItem(key, String(window.scrollY)); } catch { /* Storage unavailable */ } };
        const events = ["wheel", "touchstart", "keydown", "pointerdown"];
        if (active) {
            observer.observe(document.body);
            restore();
            void document.fonts.ready.then(restore);
        } else if (!location.hash) window.scrollTo(0, 0);
        events.forEach((e) =>
            window.addEventListener(e, stop, { passive: true }),
        );
        window.addEventListener("pagehide", save);
        const timer = setTimeout(stop, 4000);
        return () => {
            clearTimeout(timer);
            stop();
            events.forEach((e) => window.removeEventListener(e, stop));
            window.removeEventListener("pagehide", save);
        };
    }, [pathname, search]);
    return null;
}
