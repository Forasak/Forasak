import { lazy, useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    ArrowUpRight,
    CheckCircle2,
    Download,
    ExternalLink,
    FileText,
    Filter,
    HeartHandshake,
    Mail,
    Play,
    Search,
    Send,
    Users,
    X,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { categories } from "./data";
import { apiServices, localizedApiError } from "./services";
import {
    BackLink,
    AdminHeader,
    Button,
    EmptyState,
    MediaCard,
    mediaSrc,
    pick,
    Reveal,
    SectionHeading,
} from "./components";
import type { ContentItem, Lang, NewsItem, StoryItem, TeamMember } from "./types";
import { useSiteConfig } from "./config/ConfigProvider";
import {
    validateSiteConfiguration,
    type MotionPreset,
    type SiteConfiguration,
} from "./config/siteConfig";
import { ReferenceLanding } from "./features/landing/ReferenceLanding";
import { ScrollWords } from "./features/motion/ScrollWords";
import { isYoutubeVideo, PlyrVideoPlayer } from "./features/content/PlyrVideoPlayer";

// Keep administration-only code out of the public route chunk. These imports
// are requested only after an authenticated administrator opens the relevant
// screen.
const LazyAdminDashboardView = lazy(async () => ({ default: (await import("./features/administration/AdminDashboardView")).AdminDashboardView }));
const LazyAdminListView = lazy(async () => ({ default: (await import("./features/administration/AdminListView")).AdminListView }));
const LazyAdminEditorView = lazy(async () => ({ default: (await import("./features/administration/AdminEditorView")).AdminEditorView }));
const LazyAdminMediaView = lazy(async () => ({ default: (await import("./features/administration/AdminMediaView")).AdminMediaView }));
const LazyAdminCategoriesView = lazy(async () => ({ default: (await import("./features/administration/AdminCategoriesView")).AdminCategoriesView }));
const LazyAdminEngagementView = lazy(async () => ({ default: (await import("./features/administration/AdminEngagementView")).AdminEngagementView }));

const copy = (lang: Lang, ar: string, en: string) => (lang === "ar" ? ar : en);

function PageIntro({
    eyebrow,
    title,
    description,
}: {
    eyebrow: string;
    title: string;
    description: string;
}) {
    return (
        <section className="relative overflow-hidden border-b-2 border-[var(--brand-navy)] bg-[#f0ece8]">
            <div className="pointer-events-none absolute -end-24 -top-28 size-80 rounded-full bg-[var(--brand-turquoise)]/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 start-1/3 size-96 rounded-full bg-[var(--brand-yellow)]/35 blur-3xl" />
            <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-32">
                <p className="fs-kicker mb-5 text-[var(--brand-deep)]">
                    {eyebrow}
                </p>
                <h1 className="fs-display max-w-5xl text-[clamp(4rem,9vw,9rem)] text-[var(--brand-navy)]">
                    <ScrollWords lineByLine scrollLinked={false} text={title} />
                </h1>
                <p className="mt-8 max-w-2xl text-base font-semibold leading-8 text-[var(--ink-muted)] sm:text-lg">
                    <ScrollWords className="block" text={description} />
                </p>
            </div>
        </section>
    );
}

function Home({ lang, onSubscribe }: { lang: Lang; onSubscribe: () => void }) {
    return <ReferenceLanding lang={lang} onSubscribe={onSubscribe} />;
}

function About({ lang }: { lang: Lang }) {
    return (
        <>
            <PageIntro
                eyebrow={copy(lang, "عن فرصك", "About Forasak")}
                title={copy(
                    lang,
                    "نعرفك بنفسك وبالفرص التي تناسبك.",
                    "Understand yourself and the opportunities that fit you.",
                )}
                description={copy(
                    lang,
                    "فُرصك مجتمع شبابي تطوعي يساعد الشباب على فهم أنفسهم، البحث عن الفرص، التقديم لها، والتميّز فيها.",
                    "Forasak is a volunteer youth community helping young people understand themselves, find opportunities, apply well and excel in them.",
                )}
            />
            <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:items-center">
                <Reveal>
                    <img
                        src="/media/community.webp"
                        alt=""
                        className="aspect-[4/3] w-full rounded-[32px] object-cover shadow-xl"
                    />
                </Reveal>
                <Reveal delay={100}>
                    <SectionHeading
                        eyebrow={copy(lang, "فلسفتنا", "Our approach")}
                        title={copy(lang, "أربع محطات في رحلة الفرصة.", "Four stages in an opportunity journey.")}
                        description={copy(
                            lang,
                            "من فهم الذات إلى بناء شبكة قوية، نقدّم إرشادًا عمليًا يناسب الرحلة كاملة.",
                            "From self-understanding to building a strong network, we provide practical guidance for the whole journey.",
                        )}
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="contrast-surface rounded-2xl bg-[var(--surface-mint)] p-5">
                            <p className="text-3xl font-extrabold text-[var(--brand-deep)]">
                                01
                            </p>
                            <p className="mt-2 font-bold">
                                {copy(lang, "افهم نفسك", "Understand yourself")}
                            </p>
                        </div>
                        <div className="contrast-surface rounded-2xl bg-[#fff5df] p-5">
                            <p className="text-3xl font-extrabold text-[#9a650b]">
                                02
                            </p>
                            <p className="mt-2 font-bold">
                                {copy(lang, "ابحث عن الفرص", "Search for opportunities")}
                            </p>
                        </div>
                        <div className="contrast-surface rounded-2xl bg-[#ffeded] p-5">
                            <p className="text-3xl font-extrabold text-[#ad4044]">03</p>
                            <p className="mt-2 font-bold">{copy(lang, "قدّم نفسك", "Apply well")}</p>
                        </div>
                        <div className="contrast-surface rounded-2xl bg-[#e8edf6] p-5">
                            <p className="text-3xl font-extrabold text-[var(--brand-navy)]">04</p>
                            <p className="mt-2 font-bold">{copy(lang, "تميّز وتواصل", "Excel and connect")}</p>
                        </div>
                    </div>
                </Reveal>
            </section>
        </>
    );
}

function Team({ lang }: { lang: Lang }) {
    const [members, setMembers] = useState<TeamMember[]>([]);
    useEffect(() => { void apiServices.listTeam().then(setMembers); }, []);
    return (
        <>
            <PageIntro
                eyebrow={copy(lang, "الفريق", "The team")}
                title={copy(
                    lang,
                    "أشخاص يبنون المساحة معك.",
                    "People building the space with you.",
                )}
                description={copy(
                    lang,
                    "تعرّف على أعضاء الفريق المنشورين.",
                    "Meet the published Forasak team members.",
                )}
            />
            <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
                <div className="grid gap-5 md:grid-cols-3">
                    {members.map((member, index) => (
                        <Reveal key={member.id} delay={index * 80}>
                            <Link
                                to={`/team/${member.id}?lang=${lang}`}
                                className="group block rounded-[28px] bg-white p-5 shadow-[0_10px_35px_rgba(27,38,59,.06)] transition hover:-translate-y-1 hover:shadow-xl"
                            >
                                {member.image ? <img src={mediaSrc(member.image, "bridge.webp")} alt={pick(member.title, lang)} className="aspect-square w-full rounded-3xl object-cover" /> : <div
                                    className={`grid aspect-square place-items-center rounded-3xl text-7xl font-extrabold ${member.tone === "teal" ? "bg-[var(--surface-mint)] text-[var(--brand-deep)]" : member.tone === "yellow" ? "bg-[#fff5df] text-[#9a650b]" : "bg-[#ffeded] text-[#ad4044]"}`}
                                >
                                    {member.initial}
                                </div>}
                                <p className="mt-5 text-sm font-bold text-[var(--brand-deep)]">
                                    {pick(member.role, lang)}
                                </p>
                                <h2 className="mt-1 text-xl font-extrabold">
                                    {pick(member.title, lang)}
                                </h2>
                                <p className="mt-3 text-sm leading-7 text-[var(--ink-muted)]">
                                    {pick(member.summary, lang)}
                                </p>
                                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-deep)]">
                                    {copy(lang, "عرض الملف", "View profile")}{" "}
                                    <ArrowLeft size={16} />
                                </span>
                            </Link>
                        </Reveal>
                    ))}
                </div>
            </section>
        </>
    );
}

function ContentHub({ lang }: { lang: Lang }) {
    const [searchParams, setSearchParams] = useSearchParams();
    const selected = searchParams.get("filter") ?? "all";
    const query = searchParams.get("q") ?? "";
    const [value, setValue] = useState(query);
    const [items, setItems] = useState<ContentItem[]>([]);
    useEffect(() => { void apiServices.listContent(selected, query).then(setItems); }, [selected, query]);
    return (
        <>
            <PageIntro
                eyebrow={copy(lang, "مكتبة فرصك", "Forasak hub")}
                title={copy(
                    lang,
                    "تعلم شيئًا يقربك من هدفك.",
                    "Learn something that moves you closer.",
                )}
                description={copy(
                    lang,
                    "جلسات، ورش، كورسات، ومقالات مصممة لتصبح خطوتك التالية أسهل.",
                    "Sessions, workshops, courses, and articles designed to make your next step easier.",
                )}
            />
            <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
                <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() =>
                                setSearchParams({ lang, filter: "all" })
                            }
                            className={`rounded-full px-4 py-2 text-sm font-bold transition ${selected === "all" ? "bg-[var(--brand-navy)] text-white" : "bg-white text-[var(--ink-muted)] hover:bg-[var(--surface-mint)]"}`}
                        >
                            <Filter size={14} className="me-1 inline" />
                            {copy(lang, "الكل", "All")}
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                onClick={() =>
                                    setSearchParams({
                                        lang,
                                        filter: category.id,
                                    })
                                }
                                className={`rounded-full px-4 py-2 text-sm font-bold transition ${selected === category.id ? "bg-[var(--brand-turquoise)] text-[var(--brand-navy)]" : "bg-white text-[var(--ink-muted)] hover:bg-[var(--surface-mint)]"}`}
                            >
                                {lang === "ar" ? category.ar : category.en}
                            </button>
                        ))}
                    </div>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            setSearchParams({
                                lang,
                                filter: selected,
                                q: value,
                            });
                        }}
                        className="flex max-w-sm rounded-2xl border border-[var(--brand-navy)]/10 bg-white p-1"
                    >
                        <input
                            value={value}
                            onChange={(event) => setValue(event.target.value)}
                            className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
                            placeholder={copy(
                                lang,
                                "ابحث في المحتوى",
                                "Search the hub",
                            )}
                            aria-label="Search"
                        />
                        <button
                            className="grid size-10 place-items-center rounded-xl bg-[var(--brand-navy)] text-white"
                            aria-label="Search"
                        >
                            <Search size={17} />
                        </button>
                    </form>
                </div>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {items.map((item, index) => (
                        <Reveal key={item.id} delay={index * 50}>
                            <MediaCard
                                title={pick(item.title, lang)}
                                summary={pick(item.summary, lang)}
                                image={item.image}
                                href={`/content/${item.id}?lang=${lang}`}
                            />
                        </Reveal>
                    ))}
                </div>
                {!items.length && (
                    <EmptyState
                        title={copy(
                            lang,
                            "لا توجد نتائج بعد",
                            "No results yet",
                        )}
                        description={copy(
                            lang,
                            "جرّب تصنيفًا أو كلمة بحث مختلفة.",
                            "Try another category or search term.",
                        )}
                    />
                )}
            </section>
        </>
    );
}

function Detail({ lang, item }: { lang: Lang; item: ContentItem }) {
    const [courseLessons, setCourseLessons] = useState<ContentItem[]>([]);
    useEffect(() => { if (item.type === "courses") void apiServices.listContent("courses").then(setCourseLessons); else setCourseLessons([]); }, [item.type]);
    return (
        <>
            <SeoMeta title={pick(item.title, lang)} description={pick(item.summary, lang)} image={item.image} />
            <section className="bg-white">
                <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
                    <BackLink to={`/content?lang=${lang}`}>
                        {copy(lang, "العودة للمحتوى", "Back to hub")}
                    </BackLink>
                    <div className="grid gap-10 lg:grid-cols-[1fr_.75fr] lg:items-center">
                        <Reveal>
                            <p className="mb-4 text-sm font-extrabold uppercase tracking-[.18em] text-[var(--brand-deep)]">
                                {item.type}
                            </p>
                            <h1 className="text-4xl font-extrabold leading-tight sm:text-6xl">
                                {pick(item.title, lang)}
                            </h1>
                            <p className="mt-5 max-w-2xl text-lg leading-9 text-[var(--ink-muted)]">
                                {pick(item.summary, lang)}
                            </p>
                            <div className="mt-7 flex flex-wrap gap-3">
                                <Button>
                                    {copy(lang, "ابدأ الآن", "Start now")}{" "}
                                    <ArrowLeft size={18} />
                                </Button>
                                <span className="inline-flex items-center rounded-2xl bg-[var(--surface-mint)] px-4 text-sm font-bold text-[var(--brand-deep)]">
                                    {item.duration}
                                </span>
                            </div>
                        </Reveal>
                        <Reveal delay={100}>
                            {item.url && isYoutubeVideo(item.url) ? <PlyrVideoPlayer url={item.url} title={pick(item.title, lang)} lang={lang} /> : <img src={mediaSrc(item.image, "guide.webp")} alt={pick(item.title, lang)} className="aspect-[4/3] w-full rounded-[32px] object-cover shadow-xl" />}
                        </Reveal>
                    </div>
                </div>
            </section>
            {item.type === "courses" && <section className="mx-auto max-w-7xl px-5 pb-4 sm:px-8"><div className="rounded-[2rem] border border-[var(--brand-navy)]/10 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-extrabold uppercase tracking-[.16em] text-[var(--brand-deep)]">{copy(lang, "مسار الكورس", "Course curriculum")}</p><h2 className="mt-2 text-2xl font-extrabold">{copy(lang, "شاهد الدروس بالترتيب", "Follow the lessons in order")}</h2></div><span className="rounded-full bg-[var(--surface-mint)] px-3 py-2 text-xs font-bold">{courseLessons.length} {copy(lang, "دروس", "lessons")}</span></div><div className="mt-5 grid gap-3 md:grid-cols-2">{courseLessons.sort((a, b) => a.id.localeCompare(b.id)).map((lesson, index) => <Link key={lesson.id} to={`/content/${lesson.id}?lang=${lang}`} className={`flex items-center gap-3 rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md ${lesson.id === item.id ? "border-[var(--brand-turquoise)] bg-[var(--surface-mint)]" : "border-slate-100 bg-slate-50"}`}><span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--brand-navy)] text-sm font-extrabold text-white">{index + 1}</span><span className="min-w-0 flex-1"><strong className="block truncate">{pick(lesson.title, lang)}</strong><small className="mt-1 block text-slate-500">{lesson.duration || copy(lang, "فيديو", "Video")}</small></span><Play size={16} className="shrink-0 text-[var(--brand-deep)]" /></Link>)}</div></div></section>}
            <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.15fr_.85fr]">
                <Reveal>
                    <h2 className="text-2xl font-extrabold">
                        {copy(lang, "عن هذه الفرصة", "About this opportunity")}
                    </h2>
                    <p className="mt-5 text-lg leading-9 text-[var(--ink-muted)]">
                        {pick(item.body, lang)}
                    </p>
                    {item.url && !isYoutubeVideo(item.url) && (
                        <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-7 inline-flex items-center gap-2 font-bold text-[var(--brand-deep)] hover:underline"
                        >
                            {copy(lang, "شاهد الجلسة", "Watch session")}{" "}
                            <ExternalLink size={16} />
                        </a>
                    )}
                </Reveal>
                <Reveal delay={100}>
                    <div className="rounded-[28px] bg-[var(--surface-mint)] p-6">
                        <h2 className="text-xl font-extrabold">
                            {copy(
                                lang,
                                "ماذا ستخرج به؟",
                                "What you will leave with",
                            )}
                        </h2>
                        <ul className="mt-5 grid gap-4">
                            {item.outcomes.map((outcome) => (
                                <li
                                    key={outcome[0]}
                                    className="flex items-start gap-3"
                                >
                                    <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-[var(--brand-turquoise)] text-[var(--brand-navy)]">
                                        <CheckCircle2 size={15} />
                                    </span>
                                    <span className="font-bold">
                                        {pick(outcome, lang)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </Reveal>
            </section>
        </>
    );
}

function News({ lang }: { lang: Lang }) {
    const [items, setItems] = useState<NewsItem[]>([]);
    useEffect(() => { void apiServices.listNews().then(setItems); }, []);
    return (
        <>
            <PageIntro
                eyebrow={copy(lang, "آخر الأخبار", "News")}
                title={copy(
                    lang,
                    "ما يحدث حول فرصك.",
                    "What is happening around Forasak.",
                )}
                description={copy(
                    lang,
                    "إعلانات المجتمع، تحديثات المكتبة، واللحظات التي تستحق أن نشاركها.",
                    "Community announcements, library updates, and moments worth sharing.",
                )}
            />
            <ListingGrid lang={lang} items={items} kind="news" />
        </>
    );
}
function Stories({ lang }: { lang: Lang }) {
    const [items, setItems] = useState<StoryItem[]>([]);
    useEffect(() => { void apiServices.listStories().then(setItems); }, []);
    return (
        <>
            <PageIntro
                eyebrow={copy(lang, "قصصنا", "Stories")}
                title={copy(
                    lang,
                    "كل خطوة لها قصة.",
                    "Every step has a story.",
                )}
                description={copy(
                    lang,
                    "قصص توضيحية عن التعلم، التجربة، وتحويل الفكرة إلى خطوة.",
                    "Illustrative stories about learning, trying, and turning ideas into steps.",
                )}
            />
            <ListingGrid lang={lang} items={items} kind="stories" />
        </>
    );
}
function ListingGrid({
    lang,
    items,
    kind,
}: {
    lang: Lang;
    items: (NewsItem | StoryItem)[];
    kind: "news" | "stories";
}) {
    return (
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item, index) => (
                    <Reveal key={item.id} delay={index * 80}>
                        <MediaCard
                            title={pick(item.title, lang)}
                            summary={pick(item.summary, lang)}
                            image={item.image}
                            href={`/${kind}/${item.id}?lang=${lang}`}
                        />
                    </Reveal>
                ))}
            </div>
        </section>
    );
}

function ShareActions({ lang, label }: { lang: Lang; label: string }) {
    const [copied, setCopied] = useState(false);
    const share = async () => {
        const url = window.location.href.split("?")[0];
        if (navigator.share) {
            await navigator.share({ title: label, text: label, url });
        } else {
            await navigator.clipboard?.writeText(url);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        }
    };
    return (
        <div className="mt-6 flex flex-wrap gap-3">
            <Button type="button" variant="outline" onClick={share}>
                {lang === "ar" ? "مشاركة" : "Share"} <ArrowUpRight size={16} />
            </Button>
            <Button type="button" variant="ghost" onClick={async () => {
                await navigator.clipboard?.writeText(window.location.href.split("?")[0]);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
            }}>
                {copied ? (lang === "ar" ? "تم النسخ" : "Copied") : (lang === "ar" ? "نسخ الرابط" : "Copy link")}
            </Button>
        </div>
    );
}

function SeoMeta({ title, description, image }: { title: string; description: string; image?: string }) {
    useEffect(() => {
        const absoluteImage = new URL(mediaSrc(image, "bridge.webp"), window.location.origin).href;
        const canonicalHref = `${window.location.origin}${window.location.pathname}`;
        const values: Record<string, string> = { description, "og:title": title, "og:description": description, "og:type": "article", "og:url": canonicalHref, "og:image": absoluteImage, "twitter:card": "summary_large_image", "twitter:title": title, "twitter:description": description, "twitter:image": absoluteImage };
        const previousTitle = document.title;
        const previous = new Map<string, string | null>();
        for (const [key, value] of Object.entries(values)) {
            const selector = key.startsWith("og:") ? `meta[property="${key}"]` : `meta[name="${key}"]`;
            let element = document.head.querySelector<HTMLMetaElement>(selector);
            previous.set(selector, element?.content ?? null);
            if (!element) {
                element = document.createElement("meta");
                if (key.startsWith("og:")) element.setAttribute("property", key); else element.setAttribute("name", key);
                document.head.appendChild(element);
            }
            element.content = value;
        }
        const canonicalSelector = 'link[rel="canonical"]';
        const previousCanonical = document.head.querySelector<HTMLLinkElement>(canonicalSelector);
        const previousCanonicalHref = previousCanonical?.getAttribute("href");
        const canonical = previousCanonical ?? document.createElement("link");
        if (!previousCanonical) {
            canonical.rel = "canonical";
            document.head.appendChild(canonical);
        }
        canonical.href = canonicalHref;
        document.title = title;
        return () => {
            document.title = previousTitle;
            for (const [selector, content] of previous) {
                const element = document.head.querySelector<HTMLMetaElement>(selector);
                if (!element) continue;
                if (content === null) element.remove(); else element.content = content;
            }
            if (previousCanonical) {
                if (previousCanonicalHref === null || previousCanonicalHref === undefined) previousCanonical.removeAttribute("href");
                else previousCanonical.setAttribute("href", previousCanonicalHref);
            }
            else canonical.remove();
        };
    }, [description, image, title]);
    return null;
}

function ArticleDetail({
    lang,
    item,
    kind,
}: {
    lang: Lang;
    item: NewsItem | StoryItem | (TeamMember & { type: string; date: string });
    kind: "team" | "news" | "stories";
}) {
    const teamItem = "initial" in item ? item : undefined;
    const socialImage = kind === "team"
        ? `/api/v1/og/team/${item.id}.png`
        : kind === "stories"
            ? `/api/v1/og/story/${item.id}.png`
            : item.image;
    return (
        <>
            <SeoMeta title={pick(item.title, lang)} description={pick(item.summary, lang)} image={socialImage} />
            <section className="bg-white">
                <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
                    <BackLink to={`/${kind}?lang=${lang}`}>
                        {copy(lang, "العودة", "Back")}
                    </BackLink>
                    <p className="mb-4 text-sm font-extrabold uppercase tracking-[.18em] text-[var(--brand-deep)]">
                        {item.type}
                    </p>
                    <h1 className="max-w-4xl text-4xl font-extrabold leading-tight sm:text-6xl">
                        {pick(item.title, lang)}
                    </h1>
                    <p className="mt-5 text-lg leading-9 text-[var(--ink-muted)]">
                        {pick(item.summary, lang)}
                    </p>
                    <ShareActions lang={lang} label={pick(item.title, lang)} />
                    <img
                        src={mediaSrc(item.image, "bridge.webp")}
                        alt={pick(item.title, lang)}
                        className="mt-10 aspect-[2/1] w-full rounded-[32px] object-cover"
                    />
                </div>
            </section>
            <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
                <p className="text-xl leading-[2] text-[var(--ink-muted)]">
                    {pick(item.body, lang)}
                </p>
                {kind === "team" && teamItem?.quote && (
                    <blockquote className="mt-8 rounded-3xl border-s-4 border-[var(--brand-turquoise)] bg-[var(--surface-mint)] p-6 text-lg font-bold leading-8 text-[var(--brand-deep)]">“{pick(teamItem.quote, lang)}”</blockquote>
                )}
                {kind === "team" && teamItem?.professionalLinks?.length ? <div className="mt-8 flex flex-wrap gap-3">{teamItem.professionalLinks.map((url) => <a key={url} href={url} target="_blank" rel="noreferrer" className="font-bold text-[var(--brand-deep)] hover:underline">{copy(lang, "الرابط المهني", "Professional link")} <ExternalLink size={14} className="inline" /></a>)}</div> : null}
                {kind !== "team" && "url" in item && item.url && <a href={item.url} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 font-bold text-[var(--brand-deep)] hover:underline">{copy(lang, "رابط خارجي", "External link")} <ExternalLink size={16} /></a>}
            </section>
        </>
    );
}

function Contact({ lang }: { lang: Lang }) {
    const [sent, setSent] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const submit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setBusy(true);
        setError("");
        const form = new FormData(event.currentTarget);
        try {
            await apiServices.submitInquiry("contact", String(form.get("message") ?? ""), String(form.get("name") ?? ""), String(form.get("email") ?? ""), String(form.get("subject") ?? ""));
            setSent(true);
        } catch (submissionError) {
            setError(localizedApiError(submissionError, lang));
        } finally {
            setBusy(false);
        }
    };
    return (
        <>
            <PageIntro
                eyebrow={copy(lang, "تواصل معنا", "Contact")}
                title={copy(lang, "نحن نسمعك.", "We are listening.")}
                description={copy(
                    lang,
                    "سؤال، فكرة، أو ملاحظة؟ اترك رسالة وسنعود إليك عبر القنوات المناسبة.",
                    "A question, idea, or note? Leave a message and we will follow up through the right channel.",
                )}
            />
            <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[.7fr_1.3fr]">
                <Reveal>
                    <div className="rounded-[28px] bg-[var(--brand-navy)] p-7 text-white sm:p-9">
                        <Mail className="text-[var(--brand-turquoise)]" />
                        <h2 className="mt-6 text-2xl font-extrabold">
                            {copy(
                                lang,
                                "خلّينا نبدأ حوارًا.",
                                "Let’s start a conversation.",
                            )}
                        </h2>
                        <p className="mt-4 leading-8 text-white/70">
                            forasak.eg@gmail.com
                        </p>
                        <p className="mt-2 leading-8 text-white/70">
                            {copy(
                                lang,
                                "نرد خلال أيام العمل.",
                                "We reply during working days.",
                            )}
                        </p>
                    </div>
                </Reveal>
                <Reveal delay={100}>
                    <form
                        onSubmit={submit}
                        className="rounded-[28px] bg-white p-6 shadow-[0_10px_35px_rgba(27,38,59,.06)] sm:p-9"
                    >
                        {sent ? (
                            <div className="grid min-h-64 place-items-center text-center">
                                <CheckCircle2
                                    className="text-[var(--brand-deep)]"
                                    size={44}
                                />
                                <h2 className="mt-4 text-2xl font-extrabold">
                                    {copy(
                                        lang,
                                        "وصلت رسالتك.",
                                        "Your message is in.",
                                    )}
                                </h2>
                                <p className="mt-2 text-[var(--ink-muted)]">
                                    {copy(
                                        lang,
                                        "شكرًا لمشاركتك.",
                                        "Thanks for reaching out.",
                                    )}
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <label className="grid gap-2 text-sm font-bold">
                                        {copy(lang, "الاسم", "Name")}
                                        <input
                                            name="name"
                                            required
                                            className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none focus:border-[var(--brand-turquoise)]"
                                        />
                                    </label>
                                    <label className="grid gap-2 text-sm font-bold">
                                        {copy(
                                            lang,
                                            "البريد الإلكتروني",
                                            "Email",
                                        )}
                                        <input
                                            name="email"
                                            required
                                            type="email"
                                            className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none focus:border-[var(--brand-turquoise)]"
                                        />
                                    </label>
                                </div>
                                <label className="mt-5 grid gap-2 text-sm font-bold">
                                    {copy(lang, "الموضوع", "Subject")}
                                    <input
                                        name="subject"
                                        required
                                        className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none focus:border-[var(--brand-turquoise)]"
                                    />
                                </label>
                                <label className="mt-5 grid gap-2 text-sm font-bold">
                                    {copy(lang, "رسالتك", "Message")}
                                    <textarea
                                        name="message"
                                        required
                                        rows={6}
                                        className="rounded-2xl border border-slate-200 bg-slate-50 p-4 outline-none focus:border-[var(--brand-turquoise)]"
                                    />
                                </label>
                                {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
                                <Button
                                    type="submit"
                                    disabled={busy}
                                    className="mt-6"
                                >
                                    {busy
                                        ? "..."
                                        : copy(
                                              lang,
                                              "إرسال الرسالة",
                                              "Send message",
                                          )}{" "}
                                    <Send size={17} />
                                </Button>
                            </>
                        )}
                    </form>
                </Reveal>
            </section>
        </>
    );
}

function Support({ lang }: { lang: Lang }) {
    const { config } = useSiteConfig();
    const [open, setOpen] = useState<number | null>(null);
    const [sent, setSent] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const faqs =
        lang === "ar"
            ? [
                  "كيف أجد المورد المناسب؟",
                  "هل المحتوى مجاني؟",
                  "كيف أشارك اقتراحًا؟",
              ]
            : [
                  "How do I find the right resource?",
                  "Is the content free?",
                  "How do I share a suggestion?",
              ];
    return (
        <>
            <PageIntro
                eyebrow={copy(lang, "الدعم", "Support")}
                title={copy(
                    lang,
                    "خطوة واحدة تفصلك عن المساعدة.",
                    "One step away from support.",
                )}
                description={copy(
                    lang,
                    "إجابات سريعة ومساحة واضحة للأسئلة الشائعة.",
                    "Quick answers and a clear place for common questions.",
                )}
            />
            <section className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-28">
                <div className="grid gap-3">
                    {faqs.map((question, index) => (
                        <div
                            key={question}
                            className="overflow-hidden rounded-2xl bg-white"
                        >
                            <button
                                className="flex w-full items-center justify-between p-5 text-start font-extrabold"
                                onClick={() =>
                                    setOpen(open === index ? null : index)
                                }
                            >
                                {question}
                                <span
                                    className={`transition ${open === index ? "rotate-180" : ""}`}
                                >
                                    ⌄
                                </span>
                            </button>
                            {open === index && (
                                <p className="border-t border-slate-100 px-5 pb-5 pt-4 leading-8 text-[var(--ink-muted)]">
                                    {copy(
                                        lang,
                                        "نحن نبني هذه الإجابة لتكون قصيرة، عملية، وقابلة للتطبيق فورًا.",
                                        "We keep this answer short, practical, and easy to act on immediately.",
                                    )}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
                <Link
                    to={`/contact?lang=${lang}`}
                    className="mt-8 inline-flex items-center gap-2 font-bold text-[var(--brand-deep)]"
                >
                    {copy(
                        lang,
                        "لم تجد إجابتك؟ تواصل معنا",
                        "Still need help? Contact us",
                    )}{" "}
                    <ArrowLeft size={17} />
                </Link>
                <div className="mt-12 rounded-[28px] bg-white p-6 shadow-[0_10px_35px_rgba(27,38,59,.06)] sm:p-8">
                    <h2 className="text-2xl font-extrabold">{copy(lang, "طرق الدعم والتعاون", "Support and collaboration")}</h2>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2" aria-label={copy(lang, "تفاصيل الدعم المالي", "Financial support details")}>
                        {(["bankDetails", "walletDetails"] as const).map((key) => {
                            const value = config.support[key][lang];
                            return <div key={key} className="rounded-2xl bg-[var(--surface-mint)] p-4">
                                <p className="text-sm font-extrabold text-[var(--brand-deep)]">{key === "bankDetails" ? copy(lang, "التحويل البنكي", "Bank transfer") : copy(lang, "المحفظة الإلكترونية", "Mobile wallet")}</p>
                                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[var(--ink-muted)]">{value || copy(lang, "سيتم نشر التفاصيل المعتمدة هنا بعد اعتمادها.", "Approved details will appear here once they are provided.")}</p>
                            </div>;
                        })}
                    </div>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {[copy(lang, "النصيحة والخبرة", "Advice and expertise"), copy(lang, "التطوع", "Volunteering"), copy(lang, "الرعاية", "Sponsorship"), copy(lang, "الشراكات", "Partnerships")].map((option) => <Link key={option} to={`/contact?lang=${lang}`} className="rounded-2xl bg-[var(--surface-mint)] p-4 font-bold text-[var(--brand-deep)] transition hover:-translate-y-0.5">{option}</Link>)}
                    </div>
                    {sent ? <p className="mt-6 font-bold text-[var(--brand-deep)]">{copy(lang, "تم تسجيل طلبك بنجاح.", "Your request was recorded successfully.")}</p> : <form className="mt-6 grid gap-4" onSubmit={async (event) => { event.preventDefault(); setBusy(true); setError(""); const form = new FormData(event.currentTarget); try { await apiServices.submitInquiry("support", String(form.get("message") ?? ""), String(form.get("name") ?? ""), String(form.get("email") ?? ""), String(form.get("category") ?? "")); setSent(true); } catch (submissionError) { setError(localizedApiError(submissionError, lang)); } finally { setBusy(false); } }}>
                        {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
                        <div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm font-bold">{copy(lang, "الاسم", "Name")}<input name="name" required className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4" /></label><label className="grid gap-2 text-sm font-bold">{copy(lang, "البريد الإلكتروني", "Email")}<input name="email" required type="email" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4" /></label></div>
                        <label className="grid gap-2 text-sm font-bold">{copy(lang, "نوع الدعم", "Support category")}<select name="category" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4"><option>{copy(lang, "النصيحة والخبرة", "Advice and expertise")}</option><option>{copy(lang, "التطوع", "Volunteering")}</option><option>{copy(lang, "الرعاية", "Sponsorship")}</option><option>{copy(lang, "الشراكات", "Partnerships")}</option></select></label>
                        <label className="grid gap-2 text-sm font-bold">{copy(lang, "رسالتك", "Message")}<textarea name="message" required rows={4} className="rounded-2xl border border-slate-200 bg-slate-50 p-4" /></label>
                        <Button disabled={busy} type="submit" className="justify-self-start">{busy ? "…" : copy(lang, "إرسال الطلب", "Send request")} <Send size={16} /></Button>
                    </form>}
                </div>
            </section>
        </>
    );
}

function Privacy({ lang }: { lang: Lang }) {
    const [unsubscribeEmail, setUnsubscribeEmail] = useState("");
    const [unsubscribeMessage, setUnsubscribeMessage] = useState("");
    const [unsubscribeBusy, setUnsubscribeBusy] = useState(false);
    return (
        <>
            <PageIntro
                eyebrow={copy(lang, "الخصوصية", "Privacy")}
                title={copy(
                    lang,
                    "بياناتك في مكانها الصحيح.",
                    "Your data, treated with care.",
                )}
                description={copy(
                    lang,
                    "نوضح هنا كيف نتعامل مع بيانات التواصل والاشتراك والتعليقات.",
                    "Here is how Forasak handles contact, subscription and feedback data.",
                )}
            />
            <section className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-28">
                <div className="prose prose-slate max-w-none">
                    <h2>{copy(lang, "البيانات والخصوصية", "Data and privacy")}</h2>
                    <p>
                        {copy(
                            lang,
                            "تُرسل نماذج التواصل والاشتراك والتعليقات إلى واجهات فرصك للتحقق والحفظ عند توفر قاعدة البيانات. لا نطلب حسابًا عامًا، ويمكن طلب إلغاء الاشتراك أو حذف البيانات.",
                            "Contact, subscription and feedback forms are validated by the Forasak API and persisted when the database is configured. No public account is required, and unsubscribe or deletion requests are supported.",
                        )}
                    </p>
                    <form className="not-prose mt-8 rounded-3xl bg-white p-5" onSubmit={async (event) => {
                        event.preventDefault();
                        setUnsubscribeBusy(true);
                        setUnsubscribeMessage("");
                        try {
                            await apiServices.unsubscribe(unsubscribeEmail);
                            setUnsubscribeEmail("");
                            setUnsubscribeMessage(copy(lang, "تم تسجيل طلب إلغاء الاشتراك.", "Your unsubscribe request was recorded."));
                        } catch (error) {
                            setUnsubscribeMessage(localizedApiError(error, lang));
                        } finally {
                            setUnsubscribeBusy(false);
                        }
                    }}>
                        <label className="grid gap-2 text-sm font-bold">{copy(lang, "إلغاء الاشتراك", "Unsubscribe")}
                            <input type="email" required value={unsubscribeEmail} onChange={(event) => setUnsubscribeEmail(event.target.value)} placeholder="you@example.com" className="h-11 rounded-2xl border border-slate-200 bg-slate-50 px-4" />
                        </label>
                        <Button type="submit" disabled={unsubscribeBusy} className="mt-4">{unsubscribeBusy ? "…" : copy(lang, "إلغاء الاشتراك", "Unsubscribe")}</Button>
                        {unsubscribeMessage && <p role="status" className="mt-3 text-sm font-bold text-[var(--brand-deep)]">{unsubscribeMessage}</p>}
                    </form>
                    <h2>
                        {copy(lang, "التصميم المسؤول", "Responsible design")}
                    </h2>
                    <p>
                        {copy(
                            lang,
                            "نحترم الحركة المخفّضة، ونستخدم تسميات واضحة، ونحصر الوصول إلى السجلات الخاصة في دور المدير المحمي.",
                            "We respect reduced motion, use clear labels, and restrict private records to the protected administrator role.",
                        )}
                    </p>
                </div>
            </section>
        </>
    );
}
function Guide({ lang }: { lang: Lang }) {
    return (
        <>
            <PageIntro
                eyebrow={copy(lang, "دليل PDF", "PDF guide")}
                title={copy(
                    lang,
                    "الدليل العملي للتقديم على الفرص.",
                    "A practical guide to applications.",
                )}
                description={copy(
                    lang,
                    "مرجع قصير يمكنك فتحه، تنزيله، ومراجعته قبل الموعد النهائي.",
                    "A short reference to open, download, and review before the deadline.",
                )}
            />
            <section className="mx-auto grid max-w-5xl gap-8 px-5 py-20 sm:px-8 sm:py-28 md:grid-cols-[.8fr_1.2fr] md:items-center">
                <Reveal>
                    <div className="rounded-[32px] bg-[var(--brand-navy)] p-8 text-white">
                        <FileText
                            size={42}
                            className="text-[var(--brand-turquoise)]"
                        />
                        <p className="mt-16 text-sm font-bold text-white/60">
                            Forasak / PDF
                        </p>
                        <h2 className="mt-2 text-3xl font-extrabold">
                            {copy(lang, "دليل التقديم", "Application guide")}
                        </h2>
                    </div>
                </Reveal>
                <Reveal delay={100}>
                    <h2 className="text-2xl font-extrabold">
                        {copy(
                            lang,
                            "كل ما تحتاجه في خطوة واضحة.",
                            "Everything you need in one clear step.",
                        )}
                    </h2>
                    <p className="mt-4 leading-8 text-[var(--ink-muted)]">
                        {copy(
                            lang,
                            "راجع الشروط، جهّز المستندات، وحدد موعدًا لمراجعة طلبك.",
                            "Review requirements, prepare documents, and set a time to review your application.",
                        )}
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                        <a
                            href="/media/sample-guide-ar.pdf"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[var(--brand-turquoise)] px-5 font-bold text-[var(--brand-navy)]"
                        >
                            <Play size={17} />
                            {copy(lang, "فتح الدليل", "Open guide")}
                        </a>
                        <a
                            href="/media/sample-guide-ar.pdf"
                            download
                            className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-[var(--brand-navy)]/15 px-5 font-bold"
                        >
                            <Download size={17} />
                            {copy(lang, "تنزيل PDF", "Download PDF")}
                        </a>
                    </div>
                </Reveal>
            </section>
        </>
    );
}

function RemoteContentDetail({ lang, id }: { lang: Lang; id: string }) {
    const [item, setItem] = useState<ContentItem>();
    useEffect(() => { void apiServices.getContent(id).then(setItem); }, [id]);
    return item ? <Detail lang={lang} item={item} /> : <EmptyState title={copy(lang, "جار التحميل", "Loading") } description={copy(lang, "يتم تحميل المحتوى المنشور.", "Loading published content.")} />;
}
function RemoteTeamDetail({ lang, id }: { lang: Lang; id: string }) {
    const [item, setItem] = useState<TeamMember>();
    useEffect(() => { void apiServices.getTeam(id).then(setItem); }, [id]);
    return item ? <ArticleDetail lang={lang} item={{ ...item, type: "team", date: "" }} kind="team" /> : <EmptyState title={copy(lang, "الملف غير موجود", "Profile not found")} description={copy(lang, "هذا الملف غير متاح.", "This profile is not available.")} />;
}
function RemoteNewsDetail({ lang, id, kind }: { lang: Lang; id: string; kind: "news" | "stories" }) {
    const [item, setItem] = useState<NewsItem | StoryItem>();
    useEffect(() => { void (kind === "news" ? apiServices.getNews(id) : apiServices.getStory(id)).then(setItem as any); }, [id, kind]);
    return item ? <ArticleDetail lang={lang} item={item} kind={kind} /> : <EmptyState title={copy(lang, "العنصر غير موجود", "Item not found")} description={copy(lang, "هذا العنصر غير متاح.", "This item is not available.")} />;
}

export function PublicRoutes({
    lang,
    onSubscribe,
}: {
    lang: Lang;
    onSubscribe: () => void;
}) {
    const location = window.location.pathname;
    const segments = location.split("/").filter(Boolean);
    const id = segments[1] ?? "";
    if (location === "/" || location === "")
        return <Home lang={lang} onSubscribe={onSubscribe} />;
    if (location === "/about") return <About lang={lang} />;
    if (location === "/team") return <Team lang={lang} />;
    if (location.startsWith("/team/")) {
        return <RemoteTeamDetail lang={lang} id={id} />;
    }
    if (location === "/content") return <ContentHub lang={lang} />;
    if (location === "/guide" || location === "/content/application/guide")
        return <Guide lang={lang} />;
    if (location.startsWith("/content/")) {
        return <RemoteContentDetail lang={lang} id={id} />;
    }
    if (location === "/news") return <News lang={lang} />;
    if (location.startsWith("/news/")) {
        return <RemoteNewsDetail lang={lang} id={id} kind="news" />;
    }
    if (location === "/stories") return <Stories lang={lang} />;
    if (location.startsWith("/stories/")) {
        return <RemoteNewsDetail lang={lang} id={id} kind="stories" />;
    }
    if (location === "/contact") return <Contact lang={lang} />;
    if (location === "/support") return <Support lang={lang} />;
    if (location === "/privacy") return <Privacy lang={lang} />;
    return (
        <section className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
            <EmptyState
                title={copy(lang, "الصفحة غير موجودة", "Page not found")}
                description={copy(lang, "يمكنك العودة للرئيسية أو استكشاف مكتبة المحتوى.", "Return home or explore the content hub.")}
            />
            <div className="mt-5 flex justify-center gap-3">
                <Link to={`/?lang=${lang}`} className="inline-flex min-h-11 items-center rounded-2xl bg-[var(--brand-navy)] px-5 font-bold text-white">{copy(lang, "الرئيسية", "Home")}</Link>
                <Link to={`/content?lang=${lang}`} className="inline-flex min-h-11 items-center rounded-2xl bg-[var(--brand-turquoise)] px-5 font-bold text-[var(--brand-navy)]">{copy(lang, "المحتوى", "Content")}</Link>
            </div>
        </section>
    );
}

export function AdminDashboard({ lang }: { lang: Lang }) {
    return <LazyAdminDashboardView lang={lang} />;
}

export function AdminSettings({ lang }: { lang: Lang }) {
    const { config, apiAvailable, lastSyncedAt, saveDraft, publish, refresh } =
        useSiteConfig();
    const [draft, setDraft] = useState<SiteConfiguration>(config);
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const [history, setHistory] = useState<any[]>([]);
    useEffect(() => { void Promise.all([apiServices.adminConfigHistory(), apiServices.adminConfigDraft()]).then(([versions, savedDraft]) => { setHistory(versions); setDraft(savedDraft as SiteConfiguration); }).catch(() => setHistory([])); }, []);
    useEffect(() => setDraft(config), [config.revision]);
    const update = <K extends keyof SiteConfiguration>(
        key: K,
        value: SiteConfiguration[K],
    ) => setDraft((current) => ({ ...current, [key]: value }));
    const updateTheme = (
        key: keyof SiteConfiguration["theme"],
        value: string,
    ) =>
        setDraft((current) => ({
            ...current,
            theme: { ...current.theme, [key]: value },
        }));
    const updateMotion = (
        key: keyof SiteConfiguration["motion"],
        value: boolean | number | MotionPreset,
    ) =>
        setDraft((current) => ({
            ...current,
            motion: { ...current.motion, [key]: value },
        }));
    const run = async (mode: "draft" | "publish") => {
        const errors = validateSiteConfiguration(draft);
        if (errors.length) {
            setMessage(errors[0]);
            return;
        }
        setBusy(true);
        try {
            const saved = await saveDraft(draft);
            if (mode === "publish") await publish(saved);
            setDraft(mode === "publish" ? saved : saved);
            setMessage(
                mode === "publish"
                    ? "Published centrally. Public sessions will refresh within 30 seconds or on focus."
                    : "Draft saved. It is not published to public visitors.",
            );
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Could not save configuration.",
            );
        } finally {
            setBusy(false);
        }
    };
    const rollback = async (revision: number) => {
        if (!window.confirm(lang === "ar" ? `استعادة النسخة ${revision}؟` : `Restore revision ${revision}?`)) return;
        setBusy(true);
        try {
            const restored = await apiServices.adminConfigRollback(revision, draft);
            setDraft(restored);
            await refresh();
            const nextHistory = await apiServices.adminConfigHistory();
            setHistory(nextHistory);
            setMessage(lang === "ar" ? "تمت استعادة النسخة ونشرها بنجاح." : "The revision was restored and published successfully.");
        } catch (error) { setMessage(error instanceof Error ? error.message : "Could not restore this revision."); } finally { setBusy(false); }
    };
    return (
        <div>
            <AdminHeader
                title={
                    lang === "ar"
                        ? "استوديو المظهر والإعدادات"
                        : "Appearance studio"
                }
                action={
                    <span
                        className={`rounded-full px-3 py-2 text-xs font-bold ${apiAvailable ? "bg-[#e4faf5] text-[var(--brand-deep)]" : "bg-[#fff5df] text-[#9a650b]"}`}
                    >
                        {apiAvailable
                            ? "Central API connected"
                            : "Safe defaults · API unavailable"}
                    </span>
                }
            />
            <div className="mb-6 rounded-3xl border border-[var(--border-color)] bg-white p-5 text-sm leading-7 text-slate-600">
                <p className="font-bold text-[var(--brand-navy)]">
                    Runtime configuration
                </p>
                <p>
                    Changes are validated, saved as a server-side draft, and
                    only become public after explicit publication. No browser
                    storage is used as the authority.
                </p>
                {lastSyncedAt && (
                    <p className="mt-2 font-mono text-xs text-slate-400">
                        Last public sync: {lastSyncedAt}
                    </p>
                )}
            </div>
            <section className="mb-6 rounded-3xl bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold">{lang === "ar" ? "المسودات والنسخ المحفوظة" : "Saved drafts and versions"}</h2><p className="mt-2 text-sm text-slate-500">{lang === "ar" ? "هنا تجد كل نسخة منشورة محفوظة ويمكن استعادتها فعليًا." : "Every published configuration revision is stored here and can be restored."}</p></div><span className="rounded-full bg-[var(--surface-mint)] px-3 py-2 text-xs font-bold">{history.length} {lang === "ar" ? "نسخة" : "revisions"}</span></div>
                <div className="mt-5 grid max-h-80 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-3">{history.slice(0, 12).map((version, index) => { const isCurrentPublished = index === 0; return <div key={version.revision} className="grid gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3"><div><strong>{lang === "ar" ? `النسخة ${version.revision}` : `Revision ${version.revision}`}</strong><p className="mt-1 text-xs text-slate-500">{version.publishedAt ? new Date(version.publishedAt).toLocaleString(lang === "ar" ? "ar-EG" : "en-US") : ""}</p></div><div className="flex flex-wrap gap-2"><Button type="button" disabled={busy || isCurrentPublished || version.revision === draft.revision} onClick={() => void rollback(version.revision)} variant="outline" className="min-h-9 flex-1 px-3 text-xs">{isCurrentPublished ? (lang === "ar" ? "منشورة حاليًا" : "Current") : lang === "ar" ? "استعادة" : "Restore"}</Button><Button type="button" disabled={busy || isCurrentPublished || version.revision === draft.revision} onClick={async () => { if (!window.confirm(lang === "ar" ? `حذف النسخة ${version.revision}؟` : `Delete revision ${version.revision}?`)) return; setBusy(true); try { await apiServices.adminConfigDeleteRevision(version.revision); setHistory((current) => current.filter((item) => item.revision !== version.revision)); setMessage(lang === "ar" ? "تم حذف النسخة المحفوظة." : "Saved revision deleted."); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not delete this revision."); } finally { setBusy(false); } }} variant="outline" className="min-h-9 flex-1 border-[#dd6367]/30 px-3 text-xs text-[#ad4044]">{lang === "ar" ? "حذف" : "Delete"}</Button></div></div>; })}{!history.length && <p className="py-4 text-sm text-slate-500">{lang === "ar" ? "لا توجد نسخ محفوظة بعد." : "No saved revisions yet."}</p>}</div>
            </section>
            <div className="grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
                <div className="grid gap-5">
                    <section className="rounded-3xl bg-white p-6">
                        <h2 className="text-xl font-extrabold">Brand colors</h2>
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            {(
                                [
                                    "primary",
                                    "deep",
                                    "navy",
                                    "accent",
                                    "coral",
                                ] as const
                            ).map((key) => (
                                <label
                                    key={key}
                                    className="grid gap-2 text-sm font-bold capitalize"
                                >
                                    {key}
                                    <span className="flex items-center gap-2 rounded-2xl border border-slate-200 p-2">
                                        <input
                                            type="color"
                                            value={draft.theme[key]}
                                            onChange={(event) =>
                                                updateTheme(
                                                    key,
                                                    event.target.value,
                                                )
                                            }
                                            className="size-10 cursor-pointer rounded-xl border-0 bg-transparent"
                                        />
                                        <input
                                            value={draft.theme[key]}
                                            onChange={(event) =>
                                                updateTheme(
                                                    key,
                                                    event.target.value,
                                                )
                                            }
                                            className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-none"
                                        />
                                    </span>
                                </label>
                            ))}
                        </div>
                    </section>
                    <section className="rounded-3xl bg-white p-6">
                        <h2 className="text-xl font-extrabold">
                            Typography and motion
                        </h2>
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <label className="grid gap-2 text-sm font-bold">
                                Arabic body
                                <select
                                    value={draft.typography.arabic}
                                    onChange={(event) =>
                                        update("typography", {
                                            ...draft.typography,
                                            arabic: event.target.value,
                                        })
                                    }
                                    className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-3"
                                >
                                    <option>Cairo</option>
                                    <option>Almarai</option>
                                </select>
                            </label>
                            <label className="grid gap-2 text-sm font-bold">
                                Arabic display
                                <select
                                    value={draft.typography.arabicDisplay}
                                    onChange={(event) =>
                                        update("typography", {
                                            ...draft.typography,
                                            arabicDisplay: event.target.value,
                                        })
                                    }
                                    className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-3"
                                >
                                    <option>Almarai</option>
                                    <option>Cairo</option>
                                </select>
                            </label>
                            <label className="grid gap-2 text-sm font-bold">
                                English
                                <select
                                    value={draft.typography.english}
                                    onChange={(event) =>
                                        update("typography", {
                                            ...draft.typography,
                                            english: event.target.value,
                                        })
                                    }
                                    className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-3"
                                >
                                    <option>Manrope</option>
                                    <option>Cairo</option>
                                </select>
                            </label>
                            <label className="grid gap-2 text-sm font-bold">
                                Motion preset
                                <select
                                    value={draft.motion.preset}
                                    onChange={(event) =>
                                        updateMotion(
                                            "preset",
                                            event.target.value as MotionPreset,
                                        )
                                    }
                                    className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-3"
                                >
                                    <option value="off">Off</option>
                                    <option value="minimal">Minimal</option>
                                    <option value="subtle">Subtle</option>
                                    <option value="balanced">Balanced</option>
                                    <option value="expressive">
                                        Expressive
                                    </option>
                                </select>
                            </label>
                        </div>
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            {(
                                [
                                    "scrollReveal",
                                    "parallax",
                                    "pageTransitions",
                                    "microInteractions",
                                ] as const
                            ).map((key) => (
                                <label
                                    key={key}
                                    className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 text-sm font-bold"
                                >
                                    <input
                                        type="checkbox"
                                        checked={draft.motion[key]}
                                        onChange={(event) =>
                                            updateMotion(
                                                key,
                                                event.target.checked,
                                            )
                                        }
                                        className="size-4 accent-[var(--brand-deep)]"
                                    />
                                    {key.replace(/([A-Z])/g, " $1")}
                                </label>
                            ))}
                        </div>
                    </section>
                    <section className="rounded-3xl bg-white p-6">
                        <h2 className="text-xl font-extrabold">
                            Community and communication
                        </h2>
                        <div className="mt-5 grid gap-4">
                            <label className="grid gap-2 text-sm font-bold">
                                Community destination
                                <input
                                    value={draft.navigation.community.href}
                                    onChange={(event) =>
                                        update("navigation", {
                                            ...draft.navigation,
                                            community: {
                                                ...draft.navigation.community,
                                                href: event.target.value,
                                            },
                                        })
                                    }
                                    className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 font-mono text-sm"
                                    placeholder="/contact or https://approved-destination"
                                />
                            </label>
                            <label className="flex items-center gap-3 text-sm font-bold">
                                <input
                                    type="checkbox"
                                    checked={draft.communication.widgetEnabled}
                                    onChange={(event) =>
                                        update("communication", {
                                            ...draft.communication,
                                            widgetEnabled: event.target.checked,
                                        })
                                    }
                                    className="size-4 accent-[var(--brand-deep)]"
                                />
                                Enable floating communication widget
                            </label>
                        </div>
                    </section>
                    <section className="rounded-3xl bg-white p-6">
                        <h2 className="text-xl font-extrabold">Support details</h2>
                        <p className="mt-2 text-sm leading-7 text-slate-500">These fields are informational only; no payment processing or card data is handled by Forasak.</p>
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            {(["bankDetails", "walletDetails"] as const).flatMap((key) =>
                                (["ar", "en"] as const).map((language) => (
                                    <label key={`${key}-${language}`} className="grid gap-2 text-sm font-bold">
                                        {`${key === "bankDetails" ? "Bank transfer" : "Mobile wallet"} (${language.toUpperCase()})`}
                                        <textarea
                                            rows={3}
                                            value={draft.support[key][language]}
                                            onChange={(event) =>
                                                update("support", {
                                                    ...draft.support,
                                                    [key]: { ...draft.support[key], [language]: event.target.value },
                                                })
                                            }
                                            className="rounded-2xl border border-slate-200 bg-slate-50 p-3"
                                        />
                                    </label>
                                )),
                            )}
                        </div>
                    </section>
                </div>
                <aside className="h-fit rounded-3xl bg-[var(--brand-navy)] p-6 text-white">
                    <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[var(--brand-turquoise)]">
                        Live preview
                    </p>
                    <div className="mt-6 rounded-[28px] bg-[var(--surface-page)] p-5 text-[var(--brand-navy)]">
                        <div className="flex items-center justify-between">
                            <span className="font-extrabold">
                                {draft.branding.websiteName[lang]}
                            </span>
                            <span
                                className="size-5 rounded-full"
                                style={{ backgroundColor: draft.theme.primary }}
                            />
                        </div>
                        <div
                            className="mt-8 rounded-3xl p-5"
                            style={{ backgroundColor: draft.theme.surface }}
                        >
                            <p
                                className="text-sm font-bold"
                                style={{ color: draft.theme.deep }}
                            >
                                Forasak preview
                            </p>
                            <h3 className="mt-3 text-2xl font-extrabold">
                                A bridge to your next step.
                            </h3>
                            <button
                                type="button"
                                className="mt-5 rounded-2xl px-4 py-3 text-sm font-bold"
                                style={{
                                    backgroundColor: draft.theme.primary,
                                    color: draft.theme.navy,
                                }}
                            >
                                Join community
                            </button>
                        </div>
                    </div>
                    {message && (
                        <p
                            className="mt-5 rounded-2xl bg-white/10 p-4 text-sm leading-6 text-white/80"
                            role="status"
                        >
                            {message}
                        </p>
                    )}
                    <div className="mt-6 grid gap-3">
                        <Button
                            disabled={busy}
                            onClick={() => void run("draft")}
                            variant="outline"
                            className="border-white/20 bg-white/10 text-white hover:bg-white/20"
                        >
                            {busy ? "Saving…" : "Save draft"}
                        </Button>
                        <Button
                            disabled={busy}
                            onClick={() => void run("publish")}
                            className="bg-[var(--brand-turquoise)]"
                        >
                            {busy ? "Publishing…" : "Publish configuration"}
                        </Button>
                    </div>
                </aside>
            </div>
        </div>
    );
}

export function AdminList({ type, lang }: { type: string; lang: Lang }) {
    return <LazyAdminListView type={type} lang={lang} />;
}

export function AdminGeneric({ type }: { type: string }) {
    return (
        <div className="grid min-h-[50vh] place-items-center rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <div>
                <Users
                    className="mx-auto text-[var(--brand-turquoise)]"
                    size={40}
                />
                <h1 className="mt-4 text-2xl font-extrabold">Page not found</h1>
                <p className="mt-2 max-w-md text-sm leading-7 text-slate-500">
                    The requested administration route is not available. Return to the dashboard to continue.
                </p>
                <Link
                    to="/admin?lang=en"
                    className="mt-6 inline-flex min-h-12 items-center justify-center rounded-2xl border border-slate-200 px-5 font-bold transition hover:bg-slate-50"
                >
                    Back to overview
                </Link>
            </div>
        </div>
    );
}

export function AdminEditor({ type, id, lang }: { type: string; id?: string; lang: Lang }) {
    if (id && ["subscribers", "feedback", "inquiries"].includes(type)) {
        return <LazyAdminEngagementView type={type as "subscribers" | "feedback" | "inquiries"} id={id} lang={lang} />;
    }
    if (["content", "team", "news", "stories"].includes(type)) {
        return <LazyAdminEditorView type={type as "content" | "team" | "news" | "stories"} id={id} lang={lang} />;
    }
    return <AdminGeneric type={`${type} editor`} />;
}

export function AdminMedia({ lang }: { lang: Lang }) {
    return <LazyAdminMediaView lang={lang} />;
}

export function AdminCategories({ lang }: { lang: Lang }) {
    return <LazyAdminCategoriesView lang={lang} />;
}
