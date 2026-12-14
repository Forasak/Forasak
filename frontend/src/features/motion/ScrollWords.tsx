import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSiteConfig } from "../../config/ConfigProvider";
import { useReducedMotion } from "../../components";

gsap.registerPlugin(ScrollTrigger);

/** Scroll-linked word reveal used for editorial headings and supporting copy. */
export function ScrollWords({
    text,
    className = "",
    lineByLine = false,
}: {
    text: string;
    className?: string;
    lineByLine?: boolean;
}) {
    const ref = useRef<HTMLSpanElement>(null);
    const reducedMotion = useReducedMotion();
    const { config } = useSiteConfig();

    useLayoutEffect(() => {
        const root = ref.current;
        if (!root || reducedMotion || !config.motion.enabled) return;
        const words = root.querySelectorAll<HTMLElement>("[data-scroll-word]");
        const context = gsap.context(() => {
            gsap.fromTo(
                words,
                { autoAlpha: 0.12, y: 18 },
                {
                    autoAlpha: 1,
                    y: 0,
                    ease: "none",
                    stagger: 0.06,
                    scrollTrigger: {
                        trigger: root,
                        start: "top 86%",
                        end: "bottom 42%",
                        scrub: 0.45,
                        invalidateOnRefresh: true,
                    },
                },
            );
        }, root);
        return () => context.revert();
    }, [config.motion.enabled, reducedMotion, text]);

    return (
        <span ref={ref} className={className} aria-label={text}>
            {text.split(/\s+/).map((word, index) => (
                <span key={`${word}-${index}`} data-scroll-word aria-hidden="true" className={lineByLine ? "block" : "inline-block"}>
                    {word}
                    {!lineByLine && index < text.split(/\s+/).length - 1 ? "\u00a0" : ""}
                </span>
            ))}
        </span>
    );
}
