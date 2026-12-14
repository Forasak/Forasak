import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type ButtonHTMLAttributes,
    type ReactNode,
} from "react";
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    Check,
    ChevronDown,
    FileText,
    Globe2,
    HeartHandshake,
    Menu,
    MessageCircle,
    Moon,
    Search,
    Sparkles,
    Sun,
    X,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import type { Lang, Localized } from "./types";
import { useSiteConfig } from "./config/ConfigProvider";

gsap.registerPlugin(ScrollTrigger);

export const pick = (value: Localized, lang: Lang) =>
    value[lang === "ar" ? 0 : 1];
export const isArabic = (lang: Lang) => lang === "ar";

export function useLang(): Lang {
    const search = new URLSearchParams(useLocation().search);
    return search.get("lang") === "en" ? "en" : "ar";
}

export function useReducedMotion() {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        const query = window.matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => setReduced(query.matches);
        update();
        query.addEventListener("change", update);
        return () => query.removeEventListener("change", update);
    }, []);
    return reduced;
}

export function Reveal({
    children,
    className = "",
    delay = 0,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const { config } = useSiteConfig();
    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const prefersReduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;
        const motionOn =
            config.motion.enabled &&
            config.motion.scrollReveal &&
            config.motion.preset !== "off" &&
            !prefersReduced;
        if (!motionOn) return;
        const multipliers = {
            minimal: 0.65,
            subtle: 0.82,
            balanced: 1,
            expressive: 1.12,
        };
        const multiplier =
            multipliers[config.motion.preset as keyof typeof multipliers] ?? 1;
        const context = gsap.context(() => {
            gsap.fromTo(
                element,
                { autoAlpha: 0, y: 26 },
                {
                    autoAlpha: 1,
                    y: 0,
                    duration:
                        (config.motion.revealDurationMs / 1000) * multiplier,
                    delay: delay / 1000,
                    ease: "power3.out",
                    clearProps: "transform",
                    scrollTrigger: {
                        trigger: element,
                        start: "top 88%",
                        once: true,
                    },
                },
            );
        }, ref);
        return () => context.revert();
    }, [
        config.motion.enabled,
        config.motion.preset,
        config.motion.revealDurationMs,
        config.motion.scrollReveal,
        delay,
    ]);
    return (
        <div
            ref={ref}
            className={`reveal ${className}`}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
}

export function Button({
    children,
    variant = "primary",
    className = "",
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "outline" | "ghost";
    children: ReactNode;
}) {
    const styles = {
        primary:
            "bg-[var(--brand-turquoise)] text-[var(--brand-navy)] shadow-[0_12px_30px_rgba(50,203,184,.22)] hover:-translate-y-0.5 hover:bg-[#48d7c5]",
        outline:
            "border border-[var(--brand-navy)]/15 bg-white text-[var(--brand-navy)] hover:border-[var(--brand-turquoise)] hover:bg-[var(--surface-mint)]",
        ghost: "text-[var(--brand-navy)] hover:bg-[var(--surface-mint)]",
    };
    return (
        <button
            className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 font-bold transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-turquoise)] disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}

export function Logo({
    compact = false,
    inverse = false,
    lang = "ar",
}: {
    compact?: boolean;
    inverse?: boolean;
    lang?: Lang;
}) {
    const { config } = useSiteConfig();
    return (
        <Link
            to={`/?lang=${lang}`}
            aria-label={`${config.branding.websiteName[lang]} home`}
            className="group inline-flex items-center gap-3"
        >
            <span
                className={`grid size-11 place-items-center overflow-hidden rounded-2xl shadow-sm transition duration-300 group-hover:rotate-3 ${inverse ? "bg-[var(--brand-turquoise)]" : "bg-[var(--brand-navy)]"}`}
            >
                <img
                    src={config.branding.logoUrl}
                    alt={config.branding.websiteName["en"]}
                    className="size-full object-cover"
                />
            </span>
            {!compact && (
                <span
                    className={`text-xl font-extrabold tracking-tight ${inverse ? "text-white" : "text-[var(--brand-navy)]"}`}
                >
                    {config.branding.websiteName[lang]}
                </span>
            )}
        </Link>
    );
}

export function SectionHeading({
    eyebrow,
    title,
    description,
}: {
    eyebrow: string;
    title: string;
    description?: string;
}) {
    return (
        <div className="mb-10 max-w-2xl">
            <span className="mb-3 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[.18em] text-[var(--brand-deep)]">
                <Sparkles size={16} />
                {eyebrow}
            </span>
            <h2 className="text-3xl font-extrabold leading-tight text-[var(--brand-navy)] sm:text-4xl">
                {title}
            </h2>
            {description && (
                <p className="mt-4 text-base leading-8 text-[var(--ink-muted)]">
                    {description}
                </p>
            )}
        </div>
    );
}

export function MediaCard({
    title,
    summary,
    image = "guide.webp",
    href = "/content",
}: {
    title: string;
    summary: string;
    image?: string;
    href?: string;
}) {
    return (
        <Link
            to={href}
            className="group block overflow-hidden rounded-[28px] border-2 border-[var(--brand-navy)] bg-[var(--brand-turquoise)] p-0 transition duration-300 hover:-translate-y-2 hover:shadow-[10px_12px_0_var(--brand-deep)]"
        >
            <div className="relative h-52 overflow-hidden bg-[#d4f4ee]">
                <img
                    src={`/media/${image}`}
                    alt={title}
                    className="size-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-3 start-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[var(--brand-deep)]">
                    Forasak
                </span>
            </div>
            <div className="p-5">
            <h3 className="text-lg font-extrabold text-[var(--brand-navy)]">
                {title}
            </h3>
            <p className="mt-2 line-clamp-2 text-sm leading-7 text-[var(--ink-muted)]">
                {summary}
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-extrabold text-[var(--brand-deep)]">
                استكشف <ArrowLeft size={16} />
            </span>
            </div>
        </Link>
    );
}

export function Modal({
    title,
    onClose,
    children,
}: {
    title: string;
    onClose: () => void;
    children: ReactNode;
}) {
    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);
    return (
        <div
            className="fs-modal-backdrop fixed inset-0 z-[100] grid min-h-dvh place-items-center overflow-y-auto bg-[var(--brand-navy)]/55 p-4 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onMouseDown={(event) =>
                event.target === event.currentTarget && onClose()
            }
        >
            <div className="fs-modal-panel max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-[28px] bg-[var(--theme-surface)] p-6 text-[var(--theme-ink)] shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:p-8">
                <div className="mb-6 flex items-start justify-between gap-4">
                    <h2 className="text-2xl font-extrabold text-[var(--brand-navy)]">
                        {title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="rounded-xl p-2 text-[var(--ink-muted)] transition hover:bg-[var(--surface-mint)]"
                    >
                        <X size={20} />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

export function PublicShell({
    children,
    lang,
    onSubscribe,
    onFeedback,
}: {
    children: ReactNode;
    lang: Lang;
    onSubscribe: () => void;
    onFeedback: () => void;
}) {
    const [open, setOpen] = useState(false);
    const [communicationOpen, setCommunicationOpen] = useState(false);
    const [cookieChoice, setCookieChoice] = useState<string | null>(null);
    const [themeMode, setThemeMode] = useState<"light" | "dark">("light");
    const [navScrolled, setNavScrolled] = useState(false);
    const footerRef = useRef<HTMLElement>(null);
    const location = useLocation();
    const navigate = useNavigate();
    const { config } = useSiteConfig();
    const storyHome = location.pathname === "/";
    const nav = config.navigation.items
        .filter((item) => item.visible)
        .sort((a, b) => a.order - b.order)
        .map((item) => [item.label[lang], item.href] as const);
    const displayNav = storyHome
        ? nav.filter(([, href]) => href !== "/" && !href.includes("/news")).slice(0, 5)
        : nav;
    const community = config.navigation.community;
    const channels = config.communication.channels.filter(
        (channel) => channel.enabled && channel.href.trim(),
    );
    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = isArabic(lang) ? "rtl" : "ltr";
        document.title = config.seo.title[lang];
    }, [config.seo.title, lang]);
    useEffect(() => {
        setCookieChoice(localStorage.getItem("forasak.cookie-consent"));
        const savedTheme = localStorage.getItem("forasak.theme");
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        setThemeMode(savedTheme === "dark" || (!savedTheme && prefersDark) ? "dark" : "light");
    }, []);
    useLayoutEffect(() => {
        const footer = footerRef.current;
        if (!footer || !config.motion.enabled || !config.motion.scrollReveal || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const words = footer.querySelectorAll<HTMLElement>("[data-footer-word]");
        const context = gsap.context(() => {
            gsap.fromTo(
                words,
                { autoAlpha: 0, y: 34, x: (index: number) => index % 3 === 0 ? -58 : index % 3 === 1 ? 48 : 26, rotate: (index: number) => index % 2 ? 2 : -2 },
                { autoAlpha: 1, y: 0, x: 0, rotate: 0, duration: 0.72, ease: "back.out(1.35)", stagger: 0.055, clearProps: "transform", scrollTrigger: { trigger: footer, start: "top 84%", once: true } },
            );
        }, footer);
        return () => context.revert();
    }, [config.motion.enabled, config.motion.scrollReveal, lang]);
    useEffect(() => {
        document.documentElement.dataset.theme = themeMode;
        localStorage.setItem("forasak.theme", themeMode);
    }, [themeMode]);
    useEffect(() => {
        const onScroll = () => setNavScrolled(window.scrollY > 18);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    const switchLanguage = () => {
        const next = lang === "ar" ? "en" : "ar";
        const query = new URLSearchParams(location.search);
        query.set("lang", next);
        navigate(`${location.pathname}?${query.toString()}`);
        setOpen(false);
    };
    const toggleTheme = () => setThemeMode((current) => current === "dark" ? "light" : "dark");
    return (
        <div
            dir={isArabic(lang) ? "rtl" : "ltr"}
            className="theme-page min-h-screen bg-[var(--theme-page)] text-[var(--theme-ink)]"
        >
            <header className={`fixed inset-x-0 top-0 z-40 px-3 text-white transition-[padding] duration-300 sm:px-5 ${navScrolled ? "pt-2" : "pt-4"}`}>
                <div className={`glass-nav mx-auto flex h-[68px] max-w-7xl items-center justify-between rounded-[22px] border px-4 sm:px-7 ${storyHome ? "glass-nav-home max-w-[1120px] shadow-[0_18px_35px_rgba(0,0,0,.24)]" : "border-[var(--theme-border)]"}`}>
                    <Logo lang={lang} inverse={storyHome || themeMode === "dark"} />
                    <nav
                        className="hidden items-center gap-1 lg:flex"
                        aria-label="Primary"
                    >
                        {displayNav.map(([label, href]) => (
                            <NavLink
                                key={href}
                                to={`${href}?lang=${lang}`}
                                className={({ isActive }) =>
                                    `rounded-xl px-3 py-2 text-sm font-bold transition ${isActive ? (storyHome ? "bg-white/10 text-[var(--brand-turquoise)]" : "bg-[var(--surface-mint)] text-[var(--brand-deep)]") : storyHome ? "text-white/70 hover:bg-white/5 hover:text-white" : "text-[var(--ink-muted)] hover:text-[var(--brand-navy)]"}`
                                }
                            >
                                {label}
                            </NavLink>
                        ))}
                    </nav>
                    <div className="hidden items-center gap-2 sm:flex">
                        <Button
                            variant="ghost"
                            className={`min-h-10 px-3 text-sm ${storyHome || themeMode === "dark" ? "text-white hover:bg-white/10 hover:text-white" : "text-[var(--theme-ink)] hover:bg-[var(--surface-mint)]"}`}
                            onClick={switchLanguage}
                        >
                            <Globe2 size={16} />
                            {lang === "ar" ? "EN" : "عربي"}
                        </Button>
                        <Button
                            variant="ghost"
                            aria-label={lang === "ar" ? "تبديل الثيم" : "Toggle theme"}
                            className={`min-h-10 px-3 text-sm ${storyHome || themeMode === "dark" ? "text-white hover:bg-white/10 hover:text-white" : "text-[var(--theme-ink)] hover:bg-[var(--surface-mint)]"}`}
                            onClick={toggleTheme}
                        >
                            {themeMode === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                        </Button>
                        <Link
                            to={`/contact?lang=${lang}`}
                            className={`inline-flex min-h-10 items-center justify-center rounded-2xl px-4 text-sm font-extrabold transition hover:-translate-y-0.5 ${storyHome ? "bg-white text-[var(--brand-navy)] hover:bg-[#f0ece8]" : "bg-[var(--theme-ink)] text-[var(--theme-page)]"}`}
                        >
                            {lang === "ar" ? "انضم إلينا" : "JOIN US"}
                        </Link>
                        {community.enabled &&
                            (community.href.startsWith("/") ? (
                                <Link
                                    className={`inline-flex min-h-10 items-center justify-center rounded-2xl px-4 text-sm font-bold shadow-[0_12px_30px_rgba(50,203,184,.22)] transition duration-300 hover:-translate-y-0.5 ${storyHome ? "bg-[var(--brand-yellow)] text-[var(--brand-navy)] hover:bg-[#ffc264]" : "bg-[var(--brand-turquoise)] text-[var(--brand-navy)]"}`}
                                    to={`${community.href}${community.href.includes("?") ? "&" : "?"}lang=${lang}`}
                                >
                                    {storyHome ? (lang === "ar" ? "ابدأ الآن" : "START FREE") : community.label[lang]}
                                </Link>
                            ) : (
                                <a
                                    className={`inline-flex min-h-10 items-center justify-center rounded-2xl px-4 text-sm font-bold shadow-[0_12px_30px_rgba(50,203,184,.22)] transition duration-300 hover:-translate-y-0.5 ${storyHome ? "bg-[var(--brand-yellow)] text-[var(--brand-navy)] hover:bg-[#ffc264]" : "bg-[var(--brand-turquoise)] text-[var(--brand-navy)]"}`}
                                    href={community.href}
                                    target={community.target}
                                    rel={
                                        community.target === "_blank"
                                            ? "noreferrer"
                                            : undefined
                                    }
                                >
                                    {storyHome ? (lang === "ar" ? "ابدأ الآن" : "START FREE") : community.label[lang]}
                                </a>
                            ))}
                    </div>
                    <button
                        className={`rounded-xl p-2 lg:hidden ${storyHome || themeMode === "dark" ? "text-white" : "text-[var(--theme-ink)]"}`}
                        aria-label="Open menu"
                        aria-expanded={open}
                        onClick={() => setOpen(!open)}
                    >
                        {open ? <X /> : <Menu />}
                    </button>
                </div>
                {open && (
                    <div className={`border-t px-5 pb-5 lg:hidden ${storyHome ? "mx-auto max-w-[1120px] rounded-b-[22px] border-white/10 bg-black/75 backdrop-blur-2xl" : "border-[var(--theme-border)] bg-[var(--theme-surface)]/90 backdrop-blur-2xl"}`}>
                        <nav className="grid gap-1 pt-3">
                            {displayNav.map(([label, href]) => (
                                <Link
                                    key={href}
                                    to={`${href}?lang=${lang}`}
                                    onClick={() => setOpen(false)}
                                    className={`rounded-xl px-4 py-3 font-bold ${storyHome ? "text-white/70 hover:bg-white/10 hover:text-white" : "text-[var(--ink-muted)] hover:bg-[var(--surface-mint)]"}`}
                                >
                                    {label}
                                </Link>
                            ))}
                            <div className="mt-2 flex gap-2">
                                <Button
                                    variant="outline"
                                    className={`flex-1 min-h-11 ${storyHome ? "border-white/20 bg-white/10 text-white hover:bg-white/15" : ""}`}
                                    onClick={switchLanguage}
                                >
                                    <Globe2 size={16} />
                                    {lang === "ar" ? "English" : "العربية"}
                                </Button>
                                <Button
                                    variant="outline"
                                    aria-label={lang === "ar" ? "تبديل الثيم" : "Toggle theme"}
                                    className={`flex min-h-11 flex-1 ${storyHome ? "border-white/20 bg-white/10 text-white hover:bg-white/15" : ""}`}
                                    onClick={toggleTheme}
                                >
                                    {themeMode === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                                    {themeMode === "dark" ? (lang === "ar" ? "نهاري" : "Light") : (lang === "ar" ? "ليلي" : "Dark")}
                                </Button>
                                <Link
                                    to={`/contact?lang=${lang}`}
                                    onClick={() => setOpen(false)}
                                    className={`flex min-h-11 flex-1 items-center justify-center rounded-2xl px-3 text-sm font-extrabold ${storyHome ? "bg-white text-[var(--brand-navy)]" : "bg-[var(--theme-ink)] text-[var(--theme-page)]"}`}
                                >
                                    {lang === "ar" ? "انضم إلينا" : "JOIN US"}
                                </Link>
                                {community.enabled &&
                                    (community.href.startsWith("/") ? (
                                        <Link
                                            className={`flex min-h-11 flex-1 items-center justify-center rounded-2xl px-3 text-sm font-bold text-[var(--brand-navy)] ${storyHome ? "bg-[var(--brand-yellow)]" : "bg-[var(--brand-turquoise)]"}`}
                                            to={`${community.href}?lang=${lang}`}
                                            onClick={() => setOpen(false)}
                                        >
                                            {storyHome ? (lang === "ar" ? "ابدأ الآن" : "START FREE") : community.label[lang]}
                                        </Link>
                                    ) : (
                                        <a
                                            className={`flex min-h-11 flex-1 items-center justify-center rounded-2xl px-3 text-sm font-bold text-[var(--brand-navy)] ${storyHome ? "bg-[var(--brand-yellow)]" : "bg-[var(--brand-turquoise)]"}`}
                                            href={community.href}
                                            target={community.target}
                                            rel={
                                                community.target === "_blank"
                                                    ? "noreferrer"
                                                    : undefined
                                            }
                                        >
                                            {storyHome ? (lang === "ar" ? "ابدأ الآن" : "START FREE") : community.label[lang]}
                                        </a>
                                    ))}
                            </div>
                        </nav>
                    </div>
                )}
            </header>
            <main
                className={`${config.motion.enabled && config.motion.pageTransitions && !storyHome ? "page-transition " : ""}${storyHome ? "" : "pt-[88px]"}`}
            >
                {children}
            </main>
            <footer ref={footerRef} className="mt-20 overflow-hidden border-t-4 border-black bg-black text-white">
                <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-24">
                    <div className="grid gap-14 lg:grid-cols-[1.45fr_1fr_1fr_1fr]">
                        <div>
                            <Logo inverse lang={lang} />
                            <h2 className="fs-display mt-8 max-w-xl text-[clamp(3.5rem,7vw,7rem)] text-white">
                                {(lang === "ar" ? "خطوتك القادمة تستحق أن تُروى." : "YOUR NEXT STEP IS WORTH THE SCROLL.").split(" ").map((word, index, words) => <span key={`${word}-${index}`} data-footer-word className="fs-footer-word">{word}{index < words.length - 1 ? "\u00a0" : ""}</span>)}
                            </h2>
                            <p className="mt-7 max-w-sm text-base leading-8 text-white/65">
                                {lang === "ar" ? "معرفة عملية، استعداد أوضح، ومجتمع يقرّبك من الفرصة." : "Practical knowledge, clearer preparation and a community that brings opportunity closer."}
                            </p>
                        </div>
                        <div>
                            <h3 className="fs-kicker mb-5 text-[var(--brand-yellow)]">{lang === "ar" ? "استكشف" : "Explore"}</h3>
                            <div className="grid gap-3 text-sm font-bold text-white/70">
                                <Link className="group flex items-center gap-2 transition hover:text-[var(--brand-turquoise)]" to={`/about?lang=${lang}`}><span>{lang === "ar" ? "عن فرصك" : "About"}</span><ArrowUpRight size={13} className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></Link>
                                <Link className="group flex items-center gap-2 transition hover:text-[var(--brand-turquoise)]" to={`/content?lang=${lang}`}><span>{lang === "ar" ? "مكتبة المحتوى" : "Content hub"}</span><ArrowUpRight size={13} className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></Link>
                                <Link className="group flex items-center gap-2 transition hover:text-[var(--brand-turquoise)]" to={`/stories?lang=${lang}`}><span>{lang === "ar" ? "القصص" : "Stories"}</span><ArrowUpRight size={13} className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></Link>
                                <Link className="group flex items-center gap-2 transition hover:text-[var(--brand-turquoise)]" to={`/team?lang=${lang}`}><span>{lang === "ar" ? "الفريق" : "Team"}</span><ArrowUpRight size={13} className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></Link>
                            </div>
                        </div>
                        <div>
                            <h3 className="fs-kicker mb-5 text-[var(--brand-yellow)]">{lang === "ar" ? "ابدأ" : "Start"}</h3>
                            <div className="grid gap-3 text-sm font-bold text-white/70">
                                <Link className="group flex items-center gap-2 transition hover:text-[var(--brand-turquoise)]" to={`/contact?lang=${lang}`}><span>{lang === "ar" ? "تواصل معنا" : "Contact us"}</span><ArrowUpRight size={13} className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></Link>
                                <Link className="group flex items-center gap-2 transition hover:text-[var(--brand-turquoise)]" to={`/support?lang=${lang}`}><span>{lang === "ar" ? "الدعم" : "Support"}</span><ArrowUpRight size={13} className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></Link>
                                <Link className="group flex items-center gap-2 transition hover:text-[var(--brand-turquoise)]" to={`/admin/login?lang=${lang}`}><span>{lang === "ar" ? "دخول الإدارة" : "Admin login"}</span><ArrowUpRight size={13} className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></Link>
                                <button className="group flex items-center gap-2 text-start transition hover:text-[var(--brand-turquoise)]" onClick={onFeedback}><span>{lang === "ar" ? "شاركنا رأيك" : "Share feedback"}</span><MessageCircle size={13} className="transition duration-300 group-hover:scale-125" /></button>
                            </div>
                        </div>
                        <div>
                            <h3 className="fs-kicker mb-5 text-[var(--brand-yellow)]">{lang === "ar" ? "قانوني" : "Legal"}</h3>
                            <div className="grid gap-3 text-sm font-bold text-white/70">
                                <Link className="group flex items-center gap-2 transition hover:text-[var(--brand-turquoise)]" to={`/privacy?lang=${lang}`}><span>{lang === "ar" ? "الخصوصية" : "Privacy"}</span><ArrowUpRight size={13} className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></Link>
                                <a className="group flex items-center gap-2 transition hover:text-[var(--brand-turquoise)]" href="mailto:hello@forasak.org"><span>hello@forasak.org</span><ArrowUpRight size={13} className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></a>
                            </div>
                            <div className="mt-8 inline-flex rounded-full border border-[var(--brand-turquoise)] px-4 py-2 text-xs font-extrabold text-[var(--brand-turquoise)]">{lang === "ar" ? "مرّر. تعلّم. تحرّك." : "SCROLL. LEARN. MOVE."}</div>
                        </div>
                    </div>
                </div>
                <div className="border-t border-white/15 px-5 py-5 text-center text-xs text-white/50">© {new Date().getFullYear()} Forasak · {lang === "ar" ? "كل خطوة تفتح احتمالًا." : "Every step opens a possibility."}</div>
            </footer>
            {config.communication.widgetEnabled && (
                <div className="fixed bottom-5 end-5 z-30 flex flex-col items-end gap-3">
                    {communicationOpen && (
                        <div
                            className="w-64 rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3 shadow-2xl"
                            role="menu"
                            aria-label={config.communication.widgetLabel[lang]}
                        >
                            <p className="px-3 pb-2 text-sm font-extrabold text-[var(--theme-ink)]">
                                {config.communication.widgetLabel[lang]}
                            </p>
                            {channels.map((channel) =>
                                channel.href.startsWith("/") ? (
                                    <Link
                                        key={channel.id}
                                        to={`${channel.href}${channel.href.includes("?") ? "&" : "?"}lang=${lang}`}
                                        onClick={() =>
                                            setCommunicationOpen(false)
                                        }
                                        className="flex items-center rounded-2xl px-3 py-3 text-sm font-bold text-[var(--ink-muted)] transition hover:bg-[var(--surface-mint)] hover:text-[var(--brand-deep)]"
                                    >
                                        {channel.label[lang]}
                                        <ArrowRight
                                            className="ms-auto"
                                            size={15}
                                        />
                                    </Link>
                                ) : (
                                    <a
                                        key={channel.id}
                                        href={channel.href}
                                        target={channel.target}
                                        rel={
                                            channel.target === "_blank"
                                                ? "noreferrer"
                                                : undefined
                                        }
                                        className="flex items-center rounded-2xl px-3 py-3 text-sm font-bold text-[var(--ink-muted)] transition hover:bg-[var(--surface-mint)] hover:text-[var(--brand-deep)]"
                                    >
                                        {channel.label[lang]}
                                        <ArrowUpRight
                                            className="ms-auto"
                                            size={15}
                                        />
                                    </a>
                                ),
                            )}
                            <button
                                type="button"
                                onClick={onFeedback}
                                className="mt-1 flex w-full items-center rounded-2xl px-3 py-3 text-sm font-bold text-[var(--brand-deep)] transition hover:bg-[var(--surface-mint)]"
                            >
                                {lang === "ar"
                                    ? "شاركنا رأيك"
                                    : "Share feedback"}
                                <MessageCircle className="ms-auto" size={15} />
                            </button>
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={() => setCommunicationOpen((value) => !value)}
                        aria-label={config.communication.widgetLabel[lang]}
                        aria-expanded={communicationOpen}
                        className="grid size-14 place-items-center rounded-full bg-[var(--brand-yellow)] text-[var(--brand-navy)] shadow-xl transition duration-300 hover:-translate-y-1 hover:rotate-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-deep)]"
                    >
                        {communicationOpen ? (
                            <X size={22} />
                        ) : (
                            <MessageCircle size={22} />
                        )}
                    </button>
                </div>
            )}
            {cookieChoice === null && (
                <div className="fixed bottom-5 start-5 z-40 max-w-sm rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 text-[var(--theme-ink)] shadow-2xl" role="region" aria-label={lang === "ar" ? "إعدادات ملفات الارتباط" : "Cookie settings"}>
                    <p className="text-sm leading-6 text-[var(--ink-muted)]">{lang === "ar" ? "نستخدم ملفات الارتباط لتذكر اختيارك. لن تُحمّل تحليلات الزيارة قبل موافقتك." : "We use cookies to remember your choice. Visit analytics will not load before consent."}</p>
                    <div className="mt-4 flex gap-2">
                        <button type="button" onClick={() => { localStorage.setItem("forasak.cookie-consent", "accepted"); setCookieChoice("accepted"); }} className="min-h-10 rounded-xl bg-[var(--brand-navy)] px-4 text-sm font-bold text-white">{lang === "ar" ? "موافقة" : "Accept"}</button>
                        <button type="button" onClick={() => { localStorage.setItem("forasak.cookie-consent", "rejected"); setCookieChoice("rejected"); }} className="min-h-10 rounded-xl border border-slate-200 px-4 text-sm font-bold">{lang === "ar" ? "رفض" : "Reject"}</button>
                        <Link to={`/privacy?lang=${lang}`} className="inline-flex items-center px-2 text-sm font-bold text-[var(--brand-deep)]">{lang === "ar" ? "الخصوصية" : "Privacy"}</Link>
                    </div>
                </div>
            )}
        </div>
    );
}

export function AdminShell({
    children,
    lang,
}: {
    children: ReactNode;
    lang: Lang;
}) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        document.documentElement.lang = "en";
        document.documentElement.dir = "ltr";
    }, []);
    const items = [
        ["Overview", "/admin"],
        ["Team", "/admin/team"],
        ["Content", "/admin/content"],
        ["Categories", "/admin/categories"],
        ["News", "/admin/news"],
        ["Stories", "/admin/stories"],
        ["Media", "/admin/media"],
        ["Preview", "/admin/preview"],
        ["Publishing", "/admin/publishing"],
        ["Subscribers", "/admin/subscribers"],
        ["Audience", "/admin/audience"],
        ["Feedback", "/admin/feedback"],
        ["Inquiries", "/admin/inquiries"],
        ["Settings", "/admin/settings"],
        ["Confirmation", "/admin/confirm"],
    ];
    return (
        <div
            dir="ltr"
            className="min-h-screen bg-[#f5f8f8] text-[var(--brand-navy)]"
        >
            <aside
                className={`fixed inset-y-0 start-0 z-40 w-64 border-e border-slate-200 bg-white p-5 transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
            >
                <div className="mb-8 flex items-center justify-between">
                    <Logo compact lang={lang} />
                    <span className="text-sm font-extrabold">CMS</span>
                    <button
                        className="lg:hidden"
                        onClick={() => setOpen(false)}
                        aria-label="Close menu"
                    >
                        <X size={18} />
                    </button>
                </div>
                <nav className="grid gap-1">
                    {items.map(([label, href]) => (
                        <NavLink
                            key={href}
                            end={href === "/admin"}
                            to={`${href}?lang=${lang}`}
                            className={({ isActive }) =>
                                `rounded-xl px-3 py-3 text-sm font-bold transition ${isActive ? "bg-[var(--brand-navy)] text-white" : "text-slate-500 hover:bg-[var(--surface-mint)] hover:text-[var(--brand-navy)]"}`
                            }
                        >
                            {label}
                        </NavLink>
                    ))}
                </nav>
                <div className="mt-8 rounded-2xl bg-[var(--surface-mint)] p-4 text-xs leading-6 text-slate-600">
                    Runtime configuration API enabled
                    <br />
                    Development data adapter for content modules
                </div>
            </aside>
            <div className="lg:ps-64">
                <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur">
                    <button
                        className="rounded-xl p-2 lg:hidden"
                        onClick={() => setOpen(true)}
                        aria-label="Open admin menu"
                    >
                        <Menu />
                    </button>
                    <div className="ms-auto flex items-center gap-3">
                        <span className="text-sm font-bold text-slate-500">
                            {lang === "ar" ? "لوحة الإدارة" : "Forasak Admin"}
                        </span>
                        <span className="grid size-9 place-items-center rounded-full bg-[var(--brand-yellow)] font-extrabold">
                            A
                        </span>
                    </div>
                </header>
                <main className="p-5 sm:p-8">{children}</main>
            </div>
        </div>
    );
}

export function AdminHeader({
    title,
    action,
}: {
    title: string;
    action?: ReactNode;
}) {
    return (
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-[.2em] text-[var(--brand-deep)]">
                    Forasak administration
                </p>
                <h1 className="text-3xl font-extrabold">{title}</h1>
            </div>
            {action}
        </div>
    );
}

export function StatCard({
    label,
    value,
    tone = "teal",
}: {
    label: string;
    value: string | number;
    tone?: "teal" | "yellow" | "coral" | "navy";
}) {
    const colors = {
        teal: "bg-[#e4faf5] text-[var(--brand-deep)]",
        yellow: "bg-[#fff5df] text-[#9a650b]",
        coral: "bg-[#ffeded] text-[#ad4044]",
        navy: "bg-[#e8edf6] text-[var(--brand-navy)]",
    };
    return (
        <div className={`rounded-3xl p-5 ${colors[tone]}`}>
            <p className="text-sm font-bold opacity-70">{label}</p>
            <p className="mt-4 text-4xl font-extrabold">{value}</p>
        </div>
    );
}

export function EmptyState({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div className="grid min-h-48 place-items-center rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <FileText className="mb-3 text-[var(--brand-turquoise)]" />
            <h3 className="font-extrabold">{title}</h3>
            <p className="mt-2 text-sm text-slate-500">{description}</p>
        </div>
    );
}

export function BackLink({
    children,
    to = "/",
}: {
    children: ReactNode;
    to?: string;
}) {
    return (
        <Link
            to={to}
            className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-deep)] hover:underline"
        >
            <ArrowRight size={16} />
            {children}
        </Link>
    );
}
