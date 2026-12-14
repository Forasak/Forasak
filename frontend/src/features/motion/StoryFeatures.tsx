import { useState } from "react";
import { ArrowUpRight, BookOpen, ChevronDown, Compass, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import { content, stories, team } from "../../data";
import { pick } from "../../components";
import type { Lang } from "../../types";

type FeatureId = "learn" | "prepare" | "connect";

const features: Array<{
    id: FeatureId;
    icon: typeof BookOpen;
    title: [string, string];
    description: [string, string];
    href: string;
}> = [
    {
        id: "learn",
        icon: BookOpen,
        title: ["تعلّم بطريقة عملية", "Learn in a practical way"],
        description: [
            "جلسات، كورسات، ومقالات تساعدك على فهم خياراتك وتكوين خطوة قابلة للتنفيذ.",
            "Sessions, courses and articles that help you understand your options and form an actionable next step.",
        ],
        href: "/content?filter=sessions",
    },
    {
        id: "prepare",
        icon: Compass,
        title: ["استعد للفرصة", "Prepare for the opportunity"],
        description: [
            "ورش وأدلة مختصرة لتنظيم مستنداتك، مراجعة طلبك، وتقديم نفسك بوضوح.",
            "Workshops and concise guides for organizing documents, reviewing applications and presenting yourself clearly.",
        ],
        href: "/content?filter=workshops",
    },
    {
        id: "connect",
        icon: UsersRound,
        title: ["تواصل مع المجتمع", "Connect with the community"],
        description: [
            "قصص وفريق ومجتمع يقرّبونك من تجارب تساعدك على الاستمرار.",
            "Stories, people and community touchpoints that help you keep moving forward.",
        ],
        href: "/stories",
    },
];

const questions: Array<{ question: [string, string]; answer: [string, string] }> = [
    {
        question: ["من أين أبدأ؟", "Where should I start?"],
        answer: [
            "ابدأ بفهم هدفك، ثم استكشف مكتبة المحتوى واختر جلسة أو دليلًا يناسب خطوتك الحالية.",
            "Start by clarifying your goal, then explore the content hub and choose a session or guide for your current step.",
        ],
    },
    {
        question: ["ما نوع الموارد المتاحة؟", "What resources are available?"],
        answer: [
            `تضم المكتبة ${content.length} موارد منشورة بين الجلسات وورش العمل والكورسات والمقالات والأدلة.`,
            `The hub currently contains ${content.length} published resources across sessions, workshops, courses, articles and guides.`,
        ],
    },
    {
        question: ["هل أستطيع تغيير اللغة؟", "Can I change the language?"],
        answer: [
            "نعم. استخدم زر اللغة في أعلى الموقع للتنقل بين العربية والإنجليزية مع الحفاظ على الصفحة الحالية.",
            "Yes. Use the language control in the header to switch between Arabic and English while keeping the current page.",
        ],
    },
    {
        question: ["كيف أتواصل مع فرصك؟", "How can I contact Forasak?"],
        answer: [
            "يمكنك استخدام صفحة التواصل أو ويدجت التواصل للوصول إلى القنوات الرسمية المتاحة.",
            "Use the contact page or the communication widget to reach the available official channels.",
        ],
    },
];

export function StoryFeatures({ lang }: { lang: Lang }) {
    const [active, setActive] = useState<FeatureId>("learn");
    const [openQuestion, setOpenQuestion] = useState(0);
    const selected = features.find((feature) => feature.id === active) ?? features[0];
    const Icon = selected.icon;
    const supportingContent = selected.id === "connect" ? stories : selected.id === "prepare" ? content.filter((item) => item.type === "workshops" || item.type === "guides") : content.filter((item) => item.type === "sessions" || item.type === "courses");
    const withLang = (href: string) => `${href}${href.includes("?") ? "&" : "?"}lang=${lang}`;

    return (
        <>
            <section id="ways" className="bg-[#f0ece8] px-5 py-20 sm:px-8 sm:py-28" aria-labelledby="ways-title">
                <div className="mx-auto max-w-7xl">
                    <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
                        <div>
                            <p className="mb-4 text-sm font-extrabold uppercase tracking-[.18em] text-[var(--brand-deep)]">
                                {lang === "ar" ? "ما الذي يناسبك؟" : "Find your way"}
                            </p>
                            <h2 id="ways-title" className="max-w-xl text-4xl font-extrabold leading-tight text-[var(--brand-navy)] sm:text-6xl">
                                {lang === "ar" ? "اختر الخطوة التي تحتاجها الآن." : "Choose the step you need now."}
                            </h2>
                        </div>
                        <p className="max-w-xl text-lg leading-8 text-[var(--ink-muted)]">
                            {lang === "ar" ? "تغيّر بين المسارات، وستتغيّر الموارد المقترحة معك." : "Switch between paths and the resources will change with you."}
                        </p>
                    </div>

                    <div className="mt-12 grid gap-8 lg:grid-cols-[.75fr_1.25fr]">
                        <div role="tablist" aria-label={lang === "ar" ? "مسارات فرصك" : "Forasak paths"} className="grid gap-2 self-start">
                            {features.map((feature) => {
                                const FeatureIcon = feature.icon;
                                const isActive = feature.id === active;
                                return (
                                    <button
                                        key={feature.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setActive(feature.id)}
                                        className={`flex items-center gap-4 rounded-2xl p-4 text-start transition duration-300 ${isActive ? "bg-[var(--brand-navy)] text-white shadow-xl" : "bg-white text-[var(--brand-navy)] hover:-translate-y-0.5 hover:shadow-lg"}`}
                                    >
                                        <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${isActive ? "bg-[var(--brand-turquoise)] text-[var(--brand-navy)]" : "bg-[var(--surface-mint)] text-[var(--brand-deep)]"}`}>
                                            <FeatureIcon size={20} />
                                        </span>
                                        <span>
                                            <span className="block font-extrabold">{pick(feature.title, lang)}</span>
                                            <span className={`mt-1 block text-xs ${isActive ? "text-white/60" : "text-[var(--ink-muted)]"}`}>
                                                {supportingContent.length} {lang === "ar" ? "موارد مرتبطة" : "related resources"}
                                            </span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_20px_60px_rgba(27,38,59,.08)]">
                            <div className="grid gap-8 p-6 sm:p-9 md:grid-cols-[.85fr_1.15fr] md:items-center">
                                <div>
                                    <div className="mb-5 grid size-14 place-items-center rounded-2xl bg-[var(--surface-mint)] text-[var(--brand-deep)]"><Icon size={26} /></div>
                                    <h3 className="text-3xl font-extrabold text-[var(--brand-navy)]">{pick(selected.title, lang)}</h3>
                                    <p className="mt-4 leading-8 text-[var(--ink-muted)]">{pick(selected.description, lang)}</p>
                                    <Link to={withLang(selected.href)} className="mt-6 inline-flex items-center gap-2 font-bold text-[var(--brand-deep)] transition hover:gap-3">
                                        {lang === "ar" ? "استكشف الموارد" : "Explore resources"}<ArrowUpRight size={17} />
                                    </Link>
                                </div>
                                <div className="grid gap-3">
                                    {supportingContent.slice(0, 3).map((item) => (
                                        <Link key={item.id} to={`${selected.id === "connect" ? "/stories" : "/content"}/${item.id}?lang=${lang}`} className="group flex items-center gap-4 rounded-2xl bg-[var(--surface-page)] p-3 transition hover:bg-[var(--surface-mint)]">
                                            <img src={`/media/${item.image}`} alt="" loading="lazy" className="size-16 rounded-xl object-cover" />
                                            <span className="min-w-0">
                                                <span className="block truncate font-extrabold text-[var(--brand-navy)]">{pick(item.title, lang)}</span>
                                                <span className="mt-1 block text-xs text-[var(--ink-muted)]">{pick(item.summary, lang)}</span>
                                            </span>
                                            <ArrowUpRight className="ms-auto shrink-0 text-[var(--brand-deep)] transition group-hover:translate-x-0.5" size={17} />
                                        </Link>
                                    ))}
                                    {selected.id === "connect" && team.slice(0, 1).map((member) => (
                                        <Link key={member.id} to={`/team/${member.id}?lang=${lang}`} className="flex items-center gap-4 rounded-2xl bg-[var(--surface-page)] p-3 transition hover:bg-[var(--surface-mint)]">
                                            <span className="grid size-16 place-items-center rounded-xl bg-[#fff5df] text-2xl font-extrabold text-[#9a650b]">{member.initial}</span>
                                            <span className="min-w-0"><span className="block font-extrabold text-[var(--brand-navy)]">{pick(member.title, lang)}</span><span className="mt-1 block text-xs text-[var(--ink-muted)]">{pick(member.role, lang)}</span></span>
                                            <ArrowUpRight className="ms-auto shrink-0 text-[var(--brand-deep)]" size={17} />
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="faq" className="bg-[var(--brand-navy)] px-5 py-20 text-white sm:px-8 sm:py-28" aria-labelledby="faq-title">
                <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.8fr_1.2fr]">
                    <div>
                        <p className="mb-4 text-sm font-extrabold uppercase tracking-[.18em] text-[var(--brand-turquoise)]">{lang === "ar" ? "أسئلة شائعة" : "Frequently asked"}</p>
                        <h2 id="faq-title" className="max-w-xl text-4xl font-extrabold leading-tight sm:text-6xl">{lang === "ar" ? "كل ما تحتاجه لتبدأ." : "Everything you need to begin."}</h2>
                        <p className="mt-5 max-w-md leading-8 text-white/60">{lang === "ar" ? "معلومات واضحة، ثم خطوة عملية تناسبك." : "Clear information, followed by a practical next step."}</p>
                    </div>
                    <div className="divide-y divide-white/15 border-y border-white/15">
                        {questions.map((item, index) => {
                            const isOpen = openQuestion === index;
                            return (
                                <div key={item.question[0]}>
                                    <button type="button" aria-expanded={isOpen} onClick={() => setOpenQuestion(isOpen ? -1 : index)} className="flex w-full items-center justify-between gap-5 py-5 text-start font-extrabold">
                                        <span>{pick(item.question, lang)}</span>
                                        <ChevronDown className={`shrink-0 text-[var(--brand-turquoise)] transition ${isOpen ? "rotate-180" : ""}`} size={20} />
                                    </button>
                                    {isOpen && <p className="max-w-2xl pb-6 leading-8 text-white/65">{pick(item.answer, lang)}</p>}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
        </>
    );
}
