import { root as siteRoot } from "../../hosting";
import {Bridge} from "./Bridge";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
    ArrowLeft,
    ArrowUpRight,
    Check,
    ChevronDown,
    Play,
    Sparkles,
    Compass,
    Map,
    Hourglass,
    Handshake,
} from "lucide-react";
import { Link } from "react-router-dom";
import { categories } from "../../data";
import { apiServices } from "../../services";

import { Button, mediaSrc, pick, useReducedMotion } from "../../components";
import { useSiteConfig } from "../../config/ConfigProvider";
import type { Lang } from "../../types";
import { ScrollWords } from "../motion/ScrollWords";
import { pointerDepth } from "../motion/pointerDepth";
import { RemoteState, useResource } from "../RemoteState";
import { paperStory } from "../motion/paperStory";
import { Paper, PageCover } from "./Paper";
import { catalogue } from "../content/courses";

const choose = (value: readonly [string, string], lang: Lang) =>
    value[lang === "ar" ? 0 : 1];

const loadCatalogue = async () => catalogue(await apiServices.listContent());
const stamps = [Compass, Map, Hourglass, Handshake];
const painCards = [
    {
        title: ["الفرص كثيرة", "OPPORTUNITIES ARE EVERYWHERE"],
        body: [
            "لكن الوصول إلى المناسبة منها يحتاج وضوحًا وترتيبًا.",
            "But finding the right one needs clarity and direction.",
        ],
        rotate: "-rotate-3",
    },
    {
        title: ["الرابط وحده لا يكفي", "A LINK IS ONLY A START"],
        body: [
            "قبل التقديم، اسأل نفسك عن المهارات المطلوبة وما تضيفه الفرصة لهدفك.",
            "Before applying, check the skills you need and how the opportunity serves your goal.",
        ],
        rotate: "rotate-1",
    },
    {
        title: ["المواعيد لا تنتظر", "DEADLINES DON'T WAIT"],
        body: [
            "كل خطوة أوضح اليوم تجعل التقديم غدًا أسهل.",
            "A clearer step today makes tomorrow's application easier.",
        ],
        rotate: "-rotate-1",
    },
    {
        title: ["لا تمشِ الرحلة وحدك", "YOU SHOULD NOT WALK ALONE"],
        body: [
            "فُرصك تقرّب المعرفة، الموارد، والمجتمع من خطوتك القادمة.",
            "Forasak brings knowledge, resources and community closer to your next step.",
        ],
        rotate: "rotate-3",
    },
] as const;

const howSteps = [
    {
        number: "01",
        title: ["اكتب خطوتك", "START WITH YOUR GOAL"],
        body: [
            "ابدأ بسؤال أو هدف واضح، ثم اختر المسار الأقرب لك.",
            "Start with a question or goal, then choose the path closest to you.",
        ],
        image: "/media/session.webp",
    },
    {
        number: "02",
        title: ["اكتشف مواردك", "DISCOVER YOUR RESOURCES"],
        body: [
            "تصفح جلسات وورشًا وأدلة تساعدك على بناء الخطة.",
            "Browse sessions, workshops and guides that help you build the plan.",
        ],
        image: "/media/guide.webp",
    },
    {
        number: "03",
        title: ["تحرك بثقة", "TAKE THE NEXT STEP"],
        body: [
            "حوّل ما تعلّمته إلى تقديم وتجربة وتواصل.",
            "Turn what you learned into an application, experience and connection.",
        ],
        image: "/media/bridge.webp",
    },
] as const;

const categoryImages = [
    "session.webp",
    "guide.webp",
    "bridge.webp",
    "community.webp",
] as const;

const faqs: Array<{ q: [string, string]; a: [string, string] }> = [
    {
        q: [
            "هل أحتاج إلى معرفة من أين أبدأ؟",
            "Do I need to know where to start?",
        ],
        a: [
            "لا. ابدأ من المسار الأقرب لسؤالك الحالي، وستجد موارد مرتبطة به.",
            "No. Start with the path closest to your current question and find related resources.",
        ],
    },
    {
        q: ["ما الذي أجده في فرصك؟", "What can I find on Forasak?"],
        a: [
            "تجد موارد منشورة بين الجلسات والورش والكورسات والمقالات والأدلة.",
            "Find published sessions, workshops, courses, articles and guides.",
        ],
    },
    {
        q: [
            "هل يمكنني استخدام الموقع بالعربية والإنجليزية؟",
            "Can I use the site in Arabic and English?",
        ],
        a: [
            "نعم، اختَر العربية أو الإنجليزية من شريط التنقل.",
            "Yes. Switch language from the control in the navbar.",
        ],
    },
];

export function ReferenceLanding({
    lang,
    onSubscribe,
}: {
    lang: Lang;
    onSubscribe: () => void;
}) {
    const rootRef = useRef<HTMLDivElement>(null);
    const reducedMotion = useReducedMotion();
    const { config } = useSiteConfig();
    const [activeFaq, setActiveFaq] = useState(0);
    const [activeMode, setActiveMode] = useState("learn");
    const resources = useResource(loadCatalogue);
    const community = useResource(apiServices.listStories);
    const content = resources.value ?? [];
    const stories = community.value ?? [];
    const current = activeMode === "connect" ? community : resources;
    useEffect(() => {
        if (
            !rootRef.current ||
            reducedMotion ||
            !config.motion.enabled ||
            config.motion.preset === "off" ||
            !config.motion.microInteractions
        )
            return;
        return pointerDepth(rootRef.current);
    }, [
        reducedMotion,
        config.motion.enabled,
        config.motion.preset,
        config.motion.microInteractions,
    ]);

    useLayoutEffect(() => {
        const root = rootRef.current;
        if (
            !root ||
            reducedMotion ||
            !config.motion.enabled ||
            config.motion.preset === "off"
        )
            return;
        return paperStory(
            root,
            config.motion.scrollReveal,
            config.motion.parallax && config.motion.preset !== "minimal",
        );
    }, [
        config.motion.enabled,
        config.motion.preset,
        config.motion.parallax,
        config.motion.scrollReveal,
        lang,
        reducedMotion,
    ]);

    const modeContent =
        activeMode === "prepare"
            ? content.filter(
                  (item) => item.type === "workshops" || item.type === "guides",
              )
            : activeMode === "connect"
              ? stories
              : content.filter(
                    (item) =>
                        item.type === "sessions" || item.type === "courses",
                );

    return (
        <div
            ref={rootRef}
            data-interactive={config.motion.microInteractions}
            className="fs-landing overflow-x-clip bg-[#f0ece8] text-[#242222]"
        >
            <section
                data-fs-hero
                className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-[#101b2d] text-white"
            >
                <img
                    data-fs-hero-image
                    src={siteRoot+"/media/community.webp"}
                    alt=""
                    fetchPriority="high"
                    decoding="async"
                    className="absolute inset-0 -z-20 size-full object-cover"
                />
                <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(8,15,26,.93)_0%,rgba(8,15,26,.7)_40%,rgba(8,15,26,.18)_100%)]" />
                <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_35%,rgba(50,203,184,.36),transparent_32%),linear-gradient(0deg,rgba(8,15,26,.75),transparent_50%)]" />
                <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-6 pb-16 pt-32 sm:px-10 sm:pb-20 lg:grid-cols-[1.05fr_.95fr] lg:items-end">
                    <div data-fs-hero-copy>
                        <p className="fs-kicker text-[var(--brand-turquoise)]">
                            {lang === "ar"
                                ? "منصة فرصك للفرص والتعلّم"
                                : "FORASAK OPPORTUNITIES PLATFORM"}
                        </p>
                        <h1 className="fs-display mt-5 max-w-3xl text-[clamp(4.8rem,10vw,9.8rem)] text-white">
                            {lang === "ar" ? (
                                <>
                                    اكتشف فرصك
                                    <br />
                                    <span>خطوة بخطوة.</span>
                                </>
                            ) : (
                                <>
                                    SCROLL INTO
                                    <br />
                                    <span className="text-[var(--brand-turquoise)]">
                                        OPPORTUNITIES.
                                    </span>
                                </>
                            )}
                        </h1>
                        <div className="mt-8 grid gap-3 text-base font-bold sm:grid-cols-3 sm:text-lg">
                            {[
                                lang === "ar"
                                    ? "محتوى عملي"
                                    : "Practical content",
                                lang === "ar" ? "خطوات أوضح" : "Clearer steps",
                                lang === "ar"
                                    ? "مجتمع داعم"
                                    : "A supportive community",
                            ].map((item) => (
                                <span
                                    key={item}
                                    className="flex items-center gap-2"
                                >
                                    <Check
                                        size={18}
                                        className="text-[var(--brand-turquoise)]"
                                    />
                                    {item}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div
                        data-fs-hero-copy
                        className="max-w-lg lg:justify-self-end"
                    >
                        <p className="text-lg leading-8 text-white/80 sm:text-xl">
                            <ScrollWords
                                animateOnScroll={false}
                                text={
                                    lang === "ar"
                                        ? "فُرصك تحوّل البحث عن الفرص إلى رحلة واضحة تتحرك فيها بالمعرفة، الاستعداد، والتواصل."
                                        : "Forasak turns the search for opportunities into a clear journey powered by knowledge, preparation and connection."
                                }
                            />
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <Button
                                className="bg-[var(--brand-yellow)] !text-[var(--brand-navy)] font-extrabold hover:bg-[#ffc264]"
                                onClick={() => {
                                    const target =
                                        document.getElementById("fs-problem");
                                    if (!target) return;
                                    window.scrollTo({
                                        top:
                                            target.getBoundingClientRect().top +
                                            window.scrollY,
                                        behavior: reducedMotion
                                            ? "auto"
                                            : "smooth",
                                    });
                                }}
                            >
                                {lang === "ar"
                                    ? "ابدأ رحلتك"
                                    : "START YOUR JOURNEY"}{" "}
                                <ArrowLeft size={18} />
                            </Button>
                            <Link
                                to={`/content?lang=${lang}`}
                                className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-white px-5 font-extrabold text-[var(--brand-navy)] transition hover:-translate-y-1"
                            >
                                {lang === "ar"
                                    ? "استكشف المحتوى"
                                    : "EXPLORE CONTENT"}{" "}
                                <ArrowUpRight size={18} />
                            </Link>
                        </div>
                        <div className="motto" dir="rtl">
                            بناة الجسر ورفقاء السير
                        </div>
                    </div>
                </div>
            </section>

            <section
                id="fs-problem"
                data-fs-problem
                className="problem bg-black text-white"
            >
                <div dir="ltr" className="stage">
                    <div
                        data-fs-problem-copy
                        dir={lang === "ar" ? "rtl" : "ltr"}
                    >
                        <p className="fs-kicker text-[var(--brand-yellow)]">
                            {lang === "ar"
                                ? "من أين تبدأ؟"
                                : "WHY A JOURNEY MATTERS"}
                        </p>
                        <h2 className="fs-display mt-4 max-w-4xl text-[clamp(3.8rem,8vw,8rem)]">
                            {lang === "ar" ? (
                                "لا تجعل الفرصة تبدو أبعد مما هي."
                            ) : (
                                <>
                                    DON'T LET THE{" "}
                                    <span className="text-[var(--brand-yellow)]">
                                        OPPORTUNITY
                                    </span>{" "}
                                    FEEL FAR AWAY.
                                </>
                            )}
                        </h2>
                        <p className="mt-8 max-w-md text-base font-bold leading-8 text-white/55">
                            {lang === "ar"
                                ? "مرّر لترى كيف تتحول الحيرة إلى خطوة واحدة واضحة في كل مرة."
                                : "Scroll through the friction, one clear step at a time."}
                        </p>
                    </div>
                    <div
                        className="deck-index"
                        role="group"
                        aria-label={
                            lang === "ar" ? "انتقل إلى بطاقة" : "Jump to a card"
                        }
                    >
                        {painCards.map((card, i) => (
                            <button
                                type="button"
                                key={card.title[0]}
                                aria-label={`0${i+1} · ${choose(card.title, lang)}`}
                            >
                                0{i + 1}
                            </button>
                        ))}
                    </div>
                    <div className="flight" aria-hidden="true">
                        <svg viewBox="0 0 1000 100" preserveAspectRatio="none">
                            <path
                                className="route"
                                pathLength="1"
                                d="M980 70 C800 74 802 8 685 30 S535 100 455 60 S391 4 408 18 S419 73 295 63 S130 12 20 35"
                            />
                        </svg>
                        <svg className="plane" viewBox="0 0 64 52">
                            <path fill="#fff3d4" d="M0 23 63 0 50 24Z" />
                            <path fill="#b77521" d="M0 23 50 24 49 50Z" />
                            <path fill="#ffba44" d="M0 23 64 35 49 50Z" />
                        </svg>
                    </div>
                    <div data-fs-pain-viewport>
                        <div data-fs-pain-track className="flex w-max gap-5">
                            {painCards.map((card, index) => {
                                const Stamp = stamps[index];
                                return (
                                    <article
                                        key={card.title[0]}
                                        dir={lang === "ar" ? "rtl" : "ltr"}
                                        data-fs-pain-card
                                        className={`fs-pain-card ${card.rotate}`}
                                    >
                                        <div>
                                            <p className="font-mono text-sm text-black/70">
                                                <Stamp
                                                    className="deck-stamp"
                                                    aria-hidden="true"
                                                />{" "}
                                                FORASAK / 0{index + 1}
                                            </p>
                                            <h3 className="fs-display mt-5 text-4xl text-black sm:text-5xl">
                                                {choose(card.title, lang)}
                                            </h3>
                                        </div>
                                        <p className="max-w-sm text-lg font-bold leading-8 text-black/75">
                                            {choose(card.body, lang)}
                                        </p>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            <section className="fs-paper-cut relative bg-[#f0ece8] px-6 pt-32 pb-20 sm:px-10 sm:pt-44 sm:pb-28">
                <Paper />
                <div className="mx-auto max-w-[1120px] text-center">
                    <p className="fs-kicker text-[var(--brand-deep)]">
                        {lang === "ar"
                            ? "رحلة تستحق أن تبدأ"
                            : "A JOURNEY WORTH STARTING"}
                    </p>
                    <h2
                        data-fs-big-title
                        className="fs-display mt-7 text-[clamp(4.3rem,11vw,11.5rem)] leading-[.8]"
                    >
                        <ScrollWords
                            text={
                                lang === "ar"
                                    ? "خطوات توصلك للفرصة"
                                    : "STEPS THAT KEEP YOU MOVING"
                            }
                        />
                    </h2>
                    <div className="mx-auto mt-12 flex max-w-xl items-center justify-center gap-3 text-[var(--brand-deep)]">
                        <Sparkles size={26} />
                        <ScrollWords
                            className="font-bold"
                            text={
                                lang === "ar"
                                    ? "مرّر لتكتشف الطريق"
                                    : "SCROLL TO DISCOVER THE WAY"
                            }
                        />
                        <Sparkles size={26} />
                    </div>
                </div>
            </section>

            <Bridge lang={lang}/>
            <section className="bg-[#f0ece8] px-6 pt-28 pb-28 sm:px-10">
                <div className="mx-auto max-w-[1240px]">
                    <p className="fs-kicker text-[var(--brand-deep)]">
                        {lang === "ar"
                            ? "مسارات تبدأ منها"
                            : "PATHS TO START WITH"}
                    </p>
                    <div className="fan mt-8 grid gap-4 md:grid-cols-4">
                        {categories.slice(0, 4).map((category, index) => (
                            <Link
                                key={category.id}
                                to={`/content?filter=${category.id}&lang=${lang}`}
                                className={`fs-tilt-card ${index % 2 ? "fs-tilt-card-reverse" : ""}`}
                            >
                                <img
                                    loading="lazy"
                                    decoding="async"
                                    src={mediaSrc(
                                        content.find(
                                            (item) => item.type === category.id,
                                        )?.image,
                                        categoryImages[index],
                                    )}
                                    alt=""
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                                <h3 className="fs-display absolute bottom-5 start-5 text-3xl text-white">
                                    {pick([category.ar, category.en], lang)}
                                </h3>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <section
                data-fs-how
                className="relative bg-[var(--brand-yellow)] px-6 py-28 text-[var(--brand-navy)] sm:px-10 sm:py-40"
            >
                <div className="mx-auto max-w-[1240px]">
                    <p className="fs-kicker text-[var(--brand-deep)]">
                        {lang === "ar" ? "كيف تعمل فرصك" : "HOW FORASAK WORKS"}
                    </p>
                    <h2 className="fs-display mt-5 max-w-6xl text-[clamp(4rem,9vw,9rem)]">
                        <ScrollWords
                            text={
                                lang === "ar"
                                    ? "من سؤال إلى خطوة حقيقية"
                                    : "FROM A QUESTION TO A REAL NEXT STEP"
                            }
                        />
                    </h2>
                    <div className="notebook mt-16 grid gap-5">
                        {howSteps.map((step) => (
                            <article
                                key={step.number}
                                data-fs-how-card
                                className="fs-how-card"
                            >
                                <div className="page-stack">
                                    <div className="overflow-hidden rounded-[26px] bg-black">
                                        <img
                                            loading="lazy"
                                            decoding="async"
                                            src={mediaSrc(step.image,"guide.webp")}
                                            alt=""
                                            className="aspect-[1.25] w-full object-cover transition duration-700 hover:scale-105"
                                        />
                                    </div>
                                    <PageCover />
                                </div>
                                <p className="mt-5 font-mono text-sm text-[var(--brand-navy)]/60">
                                    {step.number}
                                </p>
                                <h3 className="fs-display mt-2 text-4xl">
                                    <ScrollWords
                                        text={choose(step.title, lang)}
                                    />
                                </h3>
                                <p className="mt-3 max-w-sm text-lg leading-8 text-[var(--brand-navy)]/75">
                                    <ScrollWords
                                        text={choose(step.body, lang)}
                                    />
                                </p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <div data-loop={config.motion.enabled && config.motion.decorativeMotion && config.motion.preset !== "off"} className="verb-strip" aria-hidden="true"><div dir="ltr">{[0,1,2,3,4,5].map(i=><span key={i}>{lang==="ar"?"افهم نفسك ✳ ابحث ✳ قدّم ✳ تميّز ✳":"DISCOVER ✳ SEARCH ✳ APPLY ✳ GROW ✳"}</span>)}</div></div>
            <section className="bg-black px-6 py-28 text-white sm:px-10 sm:py-40">
                <div className="mx-auto max-w-[1240px]">
                    <div className="flex flex-wrap gap-3">
                        {[
                            ["learn", lang === "ar" ? "تعلّم" : "LEARN"],
                            ["prepare", lang === "ar" ? "استعد" : "PREPARE"],
                            ["connect", lang === "ar" ? "تواصل" : "CONNECT"],
                        ].map(([id, label]) => (
                            <button
                                key={id}
                                type="button"
                                aria-pressed={activeMode === id}
                                onClick={() => setActiveMode(id)}
                                className={`rounded-full border px-5 py-3 font-extrabold transition ${activeMode === id ? "border-[var(--brand-yellow)] bg-[var(--brand-yellow)] text-black" : "border-white/30 text-white hover:border-white"}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <div className="mt-12 grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
                        <h2 className="fs-display text-[clamp(4rem,8vw,8rem)]">
                            {lang === "ar" ? (
                                "اختر ما يناسب خطوتك"
                            ) : (
                                <>
                                    CHOOSE YOUR
                                    <br />
                                    <span className="text-[var(--brand-turquoise)]">
                                        NEXT STEP
                                    </span>
                                </>
                            )}
                        </h2>
                        <div
                            key={activeMode}
                            aria-live="polite"
                            className="mode-results grid min-w-0 gap-3"
                        >
                            <RemoteState lang={lang} request={current} />
                            {current.value && !modeContent.length && (
                                <p role="status">
                                    {lang === "ar"
                                        ? "لا توجد مواد منشورة في هذا المسار حاليًا."
                                        : "No published resources in this path yet."}
                                </p>
                            )}
                            {modeContent.slice(0, 3).map((item) => (
                                <Link
                                    key={item.id}
                                    to={`${activeMode === "connect" ? "/stories" : "/content"}/${item.id}?lang=${lang}`}
                                    className="group flex items-center gap-4 rounded-2xl border border-white/15 p-3 transition hover:bg-white/10"
                                >
                                    <img
                                        loading="lazy"
                                        decoding="async"
                                        src={mediaSrc(
                                            item.image,
                                            "bridge.webp",
                                        )}
                                        alt=""
                                        className="size-20 rounded-xl object-cover"
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="block font-extrabold">
                                            {pick(item.title, lang)}
                                        </span>
                                        <span className="mt-1 block text-sm text-white/55">
                                            {pick(item.summary, lang)}
                                        </span>
                                    </span>
                                    <ArrowUpRight
                                        size={18}
                                        className="text-[var(--brand-turquoise)] transition group-hover:translate-x-1"
                                    />
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="questions-section relative bg-[#f0ece8] px-6 py-28 sm:px-10 sm:py-36">
                <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[.8fr_1.2fr]">
                    <div>
                        <p className="fs-kicker text-[var(--brand-deep)]">
                            {lang === "ar" ? "أسئلة شائعة" : "FREQUENTLY ASKED"}
                        </p>
                        <h2 className="fs-display mt-5 text-[clamp(4rem,8vw,8rem)]">
                            <ScrollWords
                                text={
                                    lang === "ar"
                                        ? "كل ما تحتاجه لتبدأ"
                                        : "EVERYTHING YOU NEED TO BEGIN"
                                }
                            />
                        </h2>
                    </div>
                    <div className="questions">
                        {faqs.map((faq, index) => (
                            <div key={faq.q[0]} className="answer">
                                <button
                                    type="button"
                                    aria-expanded={activeFaq === index}
                                    onClick={() =>
                                        setActiveFaq(
                                            activeFaq === index ? -1 : index,
                                        )
                                    }
                                    className="flex w-full items-center justify-between gap-4 py-6 text-start text-xl font-extrabold"
                                >
                                    <span>{choose(faq.q, lang)}</span>
                                    <ChevronDown
                                        className={`shrink-0 text-[var(--brand-deep)] transition ${activeFaq === index ? "rotate-180" : ""}`}
                                    />
                                </button>
                                {activeFaq === index && (
                                    <p className="max-w-2xl pb-6 text-lg leading-8 text-[#242222]/70">
                                        {choose(faq.a, lang)}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section
                data-fs-cta
                className="relative bg-[var(--brand-turquoise)] px-6 py-28 text-[var(--brand-navy)] sm:px-10 sm:py-36"
            >
                <svg
                    aria-hidden="true"
                    viewBox="0 0 240 240"
                    data-loop={config.motion.enabled && config.motion.decorativeMotion && config.motion.preset !== "off"} className="journey-mark"
                >
                    <g className="sun-spokes">{Array.from({ length: 16 }, (_, i) => (
                        <path
                            key={i}
                            transform={`rotate(${i * 22.5} 120 120)`}
                            d="M114 7h12l-3 78h-6Z"
                            fill="currentColor"
                        />
                    ))}</g>
                </svg>
                <div className="mx-auto max-w-[1120px] text-center">
                    <p className="fs-kicker text-[var(--brand-deep)]">
                        {lang === "ar" ? "ابدأ الآن" : "START TODAY"}
                    </p>
                    <h2 className="fs-display relative mt-5 text-[clamp(4rem,9vw,9rem)]">
                        <ScrollWords
                            text={
                                lang === "ar"
                                    ? "فرصتك تبدأ هنا"
                                    : "YOUR NEXT OPPORTUNITY STARTS HERE"
                            }
                        />
                    </h2>
                    <Button
                        className="relative mt-10 !bg-[var(--brand-navy)] !text-white hover:!bg-[#273650]"
                        onClick={onSubscribe}
                    >
                        {lang === "ar"
                            ? "اشترك في النشرة البريدية"
                            : "SUBSCRIBE TO THE NEWSLETTER"}{" "}
                        <ArrowLeft size={18} />
                    </Button>
                    <div className="relative mt-8 flex items-center justify-center gap-2 text-sm font-bold">
                        <Play size={15} fill="currentColor" />
                        {lang === "ar"
                            ? "مرّر، تعلّم، وتحرّك"
                            : "SCROLL, LEARN, MOVE"}
                    </div>
                </div>
            </section>
        </div>
    );
}
