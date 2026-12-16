import { useLayoutEffect, useRef } from "react";
import { useSiteConfig } from "../../config/ConfigProvider";
import { useReducedMotion } from "../../components";
import { loadGsap } from "./gsapRuntime";

/** Scroll-linked word reveal used for editorial headings and supporting copy. */
export function ScrollWords({
    text,
    className = "",
    lineByLine = false,
    animateOnScroll = true,
    scrollLinked = true,
}: {
    text: string;
    className?: string;
    lineByLine?: boolean;
    animateOnScroll?: boolean;
    scrollLinked?: boolean;
}) {
    const ref = useRef<HTMLSpanElement>(null);
    const reducedMotion = useReducedMotion();
    const { config } = useSiteConfig();
    const words = text.trim().split(/\s+/);

    useLayoutEffect(() => {
        const root = ref.current;
        if (!root || !animateOnScroll || reducedMotion || !config.motion.enabled || !config.motion.scrollReveal) return;
        const wordNodes = root.querySelectorAll<HTMLElement>("[data-scroll-word]");
        let disposed = false;
        let context: { revert: () => void } | undefined;
        void loadGsap().then(({ gsap }) => {
            if (disposed || !ref.current) return;
            context = gsap.context(() => {
                const fromVars = {
                    // Keep text readable immediately. Motion should enhance
                    // the page, never make the first render look incomplete.
                    autoAlpha: 0.45,
                    y: lineByLine ? 34 : 24,
                    x: lineByLine ? (index: number) => (index % 2 === 0 ? 72 : -72) : 0,
                    clipPath: lineByLine
                        ? (index: number) => index % 3 === 2 ? "inset(0 100% 0 0)" : index % 2 === 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)"
                        : "inset(0 0 0 0)",
                };
                const toVars = {
                    autoAlpha: 1,
                    y: 0,
                    x: 0,
                    clipPath: "inset(0 0 0 0)",
                    ease: lineByLine && !scrollLinked ? "power3.out" : "none",
                    duration: lineByLine && !scrollLinked ? 0.62 : undefined,
                    stagger: lineByLine ? (scrollLinked ? 0.14 : 0.08) : 0.08,
                    scrollTrigger: lineByLine && !scrollLinked
                        ? { trigger: root, start: "top 84%", once: true }
                        : { trigger: root, start: lineByLine ? "top 88%" : "top 92%", end: lineByLine ? "bottom 36%" : "bottom 52%", scrub: lineByLine ? 0.72 : 0.55, invalidateOnRefresh: true },
                };
                gsap.fromTo(wordNodes, fromVars, toVars);
            }, root);
        });
        return () => { disposed = true; context?.revert(); };
    }, [animateOnScroll, config.motion.enabled, config.motion.scrollReveal, lineByLine, reducedMotion, scrollLinked, text]);

    return (
        <span ref={ref} className={className}>
            <span className="sr-only">{text}</span>
            {words.map((word, index) => (
                <span key={`${word}-${index}`} data-scroll-word aria-hidden="true" className={lineByLine ? "block" : "inline-block"}>
                    {word}
                    {!lineByLine && index < words.length - 1 ? "\u00a0" : ""}
                </span>
            ))}
        </span>
    );
}
