import { useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { pick, useReducedMotion } from "../../components";
import { useSiteConfig } from "../../config/ConfigProvider";
import type { Lang, Localized } from "../../types";
import { loadGsap } from "./gsapRuntime";

type JourneyChapter = {
    id: string;
    number: string;
    title: Localized;
    body: Localized;
    image: string;
    tone: string;
    accent: string;
};

const chapters: JourneyChapter[] = [
    {
        id: "understand",
        number: "01",
        title: ["افهم نفسك", "Understand yourself"],
        body: [
            "ابدأ من اهتماماتك ونقاط قوتك، ثم حوّلها إلى اتجاه يمكن استكشافه.",
            "Start with your interests and strengths, then turn them into a direction you can explore.",
        ],
        image: "/media/community.webp",
        tone: "bg-[var(--surface-mint)]",
        accent: "text-[var(--brand-deep)]",
    },
    {
        id: "search",
        number: "02",
        title: ["ابحث عن الفرص", "Search for opportunities"],
        body: [
            "قارن بين فرص التعلّم والتجارب العملية واختَر ما يناسب هدفك الحالي.",
            "Compare learning opportunities and practical experiences to find what fits your current goal.",
        ],
        image: "/media/bridge.webp",
        tone: "bg-[#fff5df]",
        accent: "text-[#9a650b]",
    },
    {
        id: "apply",
        number: "03",
        title: ["قدّم نفسك", "Apply well"],
        body: [
            "نظّم خبراتك، راجع متطلبات الفرصة، وقدّم قصتك بوضوح وثقة.",
            "Organize your experience, review the requirements, and present your story clearly and confidently.",
        ],
        image: "/media/session.webp",
        tone: "bg-[#ffeded]",
        accent: "text-[#ad4044]",
    },
    {
        id: "connect",
        number: "04",
        title: ["تميّز وتواصل", "Excel and connect"],
        body: [
            "تعلّم من التجربة وابنِ شبكة تساعدك على الاستمرار بعد أول خطوة.",
            "Learn from the experience and build a network that helps you keep moving after the first step.",
        ],
        image: "/media/guide.webp",
        tone: "bg-[#e8edf6]",
        accent: "text-[var(--brand-navy)]",
    },
];

export function ScrollJourney({ lang }: { lang: Lang }) {
    const rootRef = useRef<HTMLElement>(null);
    const progressRef = useRef<HTMLSpanElement>(null);
    const [activeId, setActiveId] = useState(chapters[0].id);
    const { config } = useSiteConfig();
    const reducedMotion = useReducedMotion();

    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!root) return;

        let disposed = false;
        let context: { revert: () => void } | undefined;
        void loadGsap().then(({ gsap, ScrollTrigger }) => {
            if (disposed || !rootRef.current) return;
            context = gsap.context(() => {
                const panels = gsap.utils.toArray<HTMLElement>("[data-scroll-panel]", root);

            panels.forEach((panel, index) => {
                ScrollTrigger.create({
                    trigger: panel,
                    start: "top 56%",
                    end: "bottom 44%",
                    onEnter: () => setActiveId(chapters[index].id),
                    onEnterBack: () => setActiveId(chapters[index].id),
                });

                if (reducedMotion || !config.motion.enabled) return;

                if (config.motion.scrollReveal) {
                    gsap.fromTo(
                        panel,
                        { autoAlpha: 0.45, y: 34 },
                        {
                            autoAlpha: 1,
                            y: 0,
                            ease: "power3.out",
                            scrollTrigger: {
                                trigger: panel,
                                start: "top 86%",
                                end: "top 52%",
                                scrub: 0.7,
                            },
                        },
                    );
                }

                if (config.motion.parallax) {
                    const media = panel.querySelector<HTMLElement>("[data-scroll-media]");
                    if (media) {
                        gsap.fromTo(
                            media,
                            { yPercent: 8, scale: 1.04 },
                            {
                                yPercent: -8,
                                scale: 1,
                                ease: "none",
                                scrollTrigger: {
                                    trigger: panel,
                                    start: "top bottom",
                                    end: "bottom top",
                                    scrub: 1,
                                },
                            },
                        );
                    }
                }
            });

            if (!reducedMotion && config.motion.enabled && progressRef.current) {
                gsap.fromTo(
                    progressRef.current,
                    { scaleY: 0 },
                    {
                        scaleY: 1,
                        ease: "none",
                        scrollTrigger: {
                            trigger: root,
                            start: "top 35%",
                            end: "bottom 65%",
                            scrub: true,
                        },
                    },
                );
            }
            }, rootRef);
        });

        return () => { disposed = true; context?.revert(); };
    }, [config.motion.enabled, config.motion.parallax, config.motion.scrollReveal, reducedMotion]);

    const goToChapter = (id: string) => {
        rootRef.current
            ?.querySelector<HTMLElement>(`[data-scroll-panel="${id}"]`)
            ?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    };

    return (
        <section
            ref={rootRef}
            id="journey"
            data-scroll-story
            className="overflow-hidden bg-[var(--brand-navy)] text-white"
            aria-labelledby="journey-title"
        >
            <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
                <div className="grid gap-14 lg:grid-cols-[.72fr_1.28fr] lg:gap-20">
                    <div className="lg:sticky lg:top-28 lg:h-fit">
                        <p className="mb-4 text-sm font-extrabold uppercase tracking-[.18em] text-[var(--brand-turquoise)]">
                            {lang === "ar" ? "رحلة الفرصة" : "The opportunity journey"}
                        </p>
                        <h2 id="journey-title" className="max-w-xl text-3xl font-extrabold leading-tight sm:text-5xl">
                            {lang === "ar"
                                ? "أربع محطات، وخطوة أوضح في كل مرة."
                                : "Four chapters. A clearer step each time."}
                        </h2>
                        <p className="mt-5 max-w-md leading-8 text-white/65">
                            {lang === "ar"
                                ? "تحرّك بين المحطات بالتمرير، أو اختر المرحلة التي تريد البدء منها."
                                : "Move through the chapters as you scroll, or choose the stage where you want to begin."}
                        </p>

                        <div className="mt-9 flex gap-5">
                            <div className="relative hidden w-1 overflow-hidden rounded-full bg-white/15 sm:block">
                                <span
                                    ref={progressRef}
                                    className="absolute inset-x-0 top-0 block h-full origin-top scale-y-0 rounded-full bg-[var(--brand-turquoise)]"
                                />
                            </div>
                            <nav className="grid gap-2" aria-label={lang === "ar" ? "محطات الرحلة" : "Journey chapters"}>
                                {chapters.map((chapter) => {
                                    const active = activeId === chapter.id;
                                    return (
                                        <button
                                            key={chapter.id}
                                            type="button"
                                            aria-current={active ? "step" : undefined}
                                            onClick={() => goToChapter(chapter.id)}
                                            className={`group flex items-center gap-3 rounded-xl px-3 py-2 text-start transition duration-300 ${active ? "bg-white/10 text-white" : "text-white/45 hover:bg-white/5 hover:text-white/80"}`}
                                        >
                                            <span className={`font-mono text-xs ${active ? "text-[var(--brand-turquoise)]" : "text-white/35"}`}>
                                                {chapter.number}
                                            </span>
                                            <span className="text-sm font-bold">{pick(chapter.title, lang)}</span>
                                        </button>
                                    );
                                })}
                            </nav>
                        </div>

                        <Link
                            to={`/about?lang=${lang}`}
                            className="mt-10 inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-turquoise)] transition hover:gap-3"
                        >
                            {lang === "ar" ? "اعرف أكثر عن منهجنا" : "Learn more about our approach"}
                            <ArrowUpRight size={16} />
                        </Link>
                    </div>

                    <div className="grid gap-6">
                        {chapters.map((chapter) => (
                            <article
                                key={chapter.id}
                                data-scroll-panel={chapter.id}
                                className="scroll-mt-28 overflow-hidden rounded-[30px] border border-white/10 bg-white/[.06] p-3 sm:p-5"
                            >
                                <div className="grid gap-6 md:grid-cols-[.92fr_1.08fr] md:items-stretch">
                                    <div className={`contrast-surface flex min-h-[320px] flex-col justify-between rounded-[22px] p-6 sm:p-8 ${chapter.tone}`}>
                                        <div className="flex items-center justify-between">
                                            <span className={`font-mono text-sm font-bold ${chapter.accent}`}>{chapter.number}</span>
                                            <ArrowDown className={`rotate-[-45deg] ${chapter.accent}`} size={20} />
                                        </div>
                                        <div>
                                            <h3 className="max-w-xs text-3xl font-extrabold leading-tight text-[var(--brand-navy)] sm:text-4xl">
                                                {pick(chapter.title, lang)}
                                            </h3>
                                            <p className="mt-4 max-w-sm leading-8 text-[var(--brand-navy)]/70">
                                                {pick(chapter.body, lang)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="relative min-h-[280px] overflow-hidden rounded-[22px] bg-white/10">
                                        <img
                                            data-scroll-media
                                            src={chapter.image}
                                            alt=""
                                            loading="lazy"
                                            className="absolute inset-[-8%] size-[116%] object-cover"
                                        />
                                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--brand-navy)]/40 to-transparent" />
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
