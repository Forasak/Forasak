import {homeCopy} from "../../config/home";
import { experience } from "../../journey.json";
import { Link } from "react-router-dom";
import type { Lang } from "../../types";
import { Bridge } from "./Bridge";
import { useLayoutEffect, useRef } from "react";
import { useSiteConfig } from "../../config/ConfigProvider";
import { useReducedMotion } from "../../components";
import { loadGsap } from "../motion/gsapRuntime";
import { crossing } from "../motion/crossing";

export function Experience({ lang }: { lang: Lang }) {
    const ar = lang === "ar";
    const ref = useRef<HTMLDivElement>(null);
    const {
        config: { motion,home },
    } = useSiteConfig();
    const reduced = useReducedMotion();
    useLayoutEffect(() => {
        if (
            reduced ||
            !motion.enabled ||
            !motion.parallax ||
            ["off", "minimal"].includes(motion.preset)
        )
            return;
        let dispose: (() => void) | undefined;
        let cancelled = false;
        void loadGsap().then(({ gsap }) => {
            if (cancelled || !ref.current) return;
            dispose = crossing(ref.current, gsap, (y) =>
                window.scrollTo({ top: y, behavior: "smooth" }),
            );
        });
        return () => {
            cancelled = true;
            dispose?.();
        };
    }, [motion.enabled, motion.parallax, motion.preset, reduced]);
    return (
        <div ref={ref} className="experience">
            <header>
                <p>FORASAK / DESIGN</p>
                <h1>
                    {ar
                        ? "كيف بنينا جسر فرصك بالتمرير؟"
                        : "Building the Forasak scroll animation"}
                </h1>
                <p>{experience[0][ar ? 0 : 1]}</p>
            </header>
            <Bridge lang={lang} image={home?.images?.bridge} words={key=>(home?.copy?.[key]??homeCopy[key])[lang]} />
            <section>
                <h2>
                    {ar
                        ? "من الورق إلى الشاشة"
                        : "Paper, depth and scrollytelling"}
                </h2>
                <p>{experience[1][ar ? 0 : 1]}</p>
                <p>{experience[2][ar ? 0 : 1]}</p>
                <a
                    href="https://www.linkedin.com/in/abdo-al-adawy"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Abdo Al Adawy ↗
                </a>
                <Link to={`/?lang=${lang}`}>
                    {ar ? "جرّب الرحلة كاملة" : "Explore the full experience"}
                </Link>
            </section>
        </div>
    );
}
