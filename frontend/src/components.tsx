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
    HeartHandshake,
    Menu,
    MessageCircle,
    Search,
    Sparkles,
    X,
} from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import type { Lang, Localized } from "./types";
import { useSiteConfig } from "./config/ConfigProvider";
import { apiServices } from "./services";
import { loadGsap } from "./features/motion/gsapRuntime";

export const pick = (value: Localized, lang: Lang) =>
    value[lang === "ar" ? 0 : 1];
export const isArabic = (lang: Lang) => lang === "ar";

export const mediaSrc = (value: string | undefined, fallback: string) => {
    if (!value) return `/media/${fallback}`;
    return value.startsWith("/") || /^(?:https?:|data:)/i.test(value) ? value : `/media/${value}`;
};

function NavEmoji({ kind, active }: { kind: "language" | "theme"; active: string }) {
    const emoji = kind === "language" ? "🌐" : active === "dark" ? "☀️" : "🌙";
    return <span key={`${kind}-${active}`} aria-hidden="true" className={`nav-emoji nav-emoji-${kind}`}>{emoji}</span>;
}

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
        let disposed = false;
        let context: { revert: () => void } | undefined;
        void loadGsap().then(({ gsap }) => {
            if (disposed || !ref.current) return;
            context = gsap.context(() => {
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
        });
        return () => { disposed = true; context?.revert(); };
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
                    alt={compact ? config.branding.websiteName["en"] : ""}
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
                    src={mediaSrc(image, "guide.webp")}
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
    const panelRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        const previousFocus = document.activeElement as HTMLElement | null;
        document.body.style.overflow = "hidden";
        const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 0);
        return () => {
            window.clearTimeout(focusTimer);
            document.body.style.overflow = previousOverflow;
            previousFocus?.focus?.();
        };
    }, []);
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
                return;
            }
            if (event.key !== "Tab" || !panelRef.current) return;
            const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")).filter((element) => !element.hasAttribute("disabled"));
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);
    return (
        <div
            className="fs-modal-backdrop fixed inset-0 z-[100] grid min-h-dvh place-items-center overflow-y-auto bg-[var(--brand-navy)]/55 p-4 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="forasak-modal-title"
            onMouseDown={(event) =>
                event.target === event.currentTarget && onClose()
            }
        >
            <div ref={panelRef} className="fs-modal-panel max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-[28px] bg-[var(--theme-surface)] p-6 text-[var(--theme-ink)] shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:p-8">
                <div className="mb-6 flex items-start justify-between gap-4">
                    <h2 id="forasak-modal-title" className="text-2xl font-extrabold text-[var(--brand-navy)]">
                        {title}
                    </h2>
                    <button
                        ref={closeRef}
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
    feedbackEnabled,
}: {
    children: ReactNode;
    lang: Lang;
    onSubscribe: () => void;
    onFeedback: () => void;
    feedbackEnabled: boolean;
}) {
    const [open, setOpen] = useState(false);
    const [communicationOpen, setCommunicationOpen] = useState(false);
    const [cookieChoice, setCookieChoice] = useState<string | null>(null);
    const [themeMode, setThemeMode] = useState<"light" | "dark">("light");
    const [navScrolled, setNavScrolled] = useState(false);
    const footerRef = useRef<HTMLElement>(null);
    const location = useLocation();
    const navigate = useNavigate();
    const { config, apiAvailable } = useSiteConfig();
    const storyHome = location.pathname === "/";
    const nav = config.navigation.items
        .filter((item) => item.visible)
        .sort((a, b) => a.order - b.order)
        .map((item) => [item.label[lang], item.href] as const);
    const displayNav = nav;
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
    useEffect(() => {
        const measurementId = import.meta.env.VITE_GA4_MEASUREMENT_ID as string | undefined;
        if (cookieChoice !== "accepted" || !measurementId || document.querySelector("script[data-forasak-ga4]")) return;
        const script = document.createElement("script");
        script.async = true;
        script.dataset.forasakGa4 = "true";
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
        document.head.appendChild(script);
        const dataLayer = ((window as Window & { dataLayer?: unknown[] }).dataLayer ??= []);
        const gtag = (...args: unknown[]) => dataLayer.push(args);
        gtag("js", new Date());
        gtag("config", measurementId, { anonymize_ip: true });
    }, [cookieChoice]);
    useLayoutEffect(() => {
        const footer = footerRef.current;
        if (!footer || !config.motion.enabled || !config.motion.scrollReveal || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const words = footer.querySelectorAll<HTMLElement>("[data-footer-word]");
        let disposed = false;
        let context: { revert: () => void } | undefined;
        void loadGsap().then(({ gsap }) => {
            if (disposed || !footerRef.current) return;
            context = gsap.context(() => {
                gsap.fromTo(
                    words,
                    { autoAlpha: 0, y: 34, x: (index: number) => index % 3 === 0 ? -58 : index % 3 === 1 ? 48 : 26, rotate: (index: number) => index % 2 ? 2 : -2 },
                    { autoAlpha: 1, y: 0, x: 0, rotate: 0, duration: 0.72, ease: "back.out(1.35)", stagger: 0.055, clearProps: "transform", scrollTrigger: { trigger: footer, start: "top 84%", once: true } },
                );
            }, footer);
        });
        return () => { disposed = true; context?.revert(); };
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
            <header className={`fixed inset-x-0 top-0 z-40 px-3 text-[var(--theme-ink)] transition-[padding] duration-300 sm:px-5 ${navScrolled ? "pt-2" : "pt-4"}`}>
                <div className="glass-nav mx-auto flex h-[68px] max-w-7xl items-center justify-between rounded-[22px] border border-[var(--theme-border)] px-4 sm:px-7">
                    <Logo lang={lang} inverse={themeMode === "dark"} />
                    <nav
                        className="hidden items-center gap-1 lg:flex"
                        aria-label="Primary"
                    >
                        {displayNav.map(([label, href]) => (
                            <NavLink
                                key={href}
                                to={`${href}?lang=${lang}`}
                                className={({ isActive }) =>
                                    `rounded-xl px-3 py-2 text-sm font-bold transition ${isActive ? "bg-[var(--surface-mint)] text-[var(--brand-deep)]" : "text-[var(--theme-ink)] hover:text-[var(--brand-deep)]"}`
                                }
                            >
                                {label}
                            </NavLink>
                        ))}
                    </nav>
                    <div className="hidden items-center gap-2 sm:flex">
                        <Button
                            variant="ghost"
                            className="min-h-10 px-3 text-sm text-[var(--theme-ink)] hover:bg-[var(--surface-mint)]"
                            onClick={switchLanguage}
                        >
                            <NavEmoji kind="language" active={lang} />
                            {lang === "ar" ? "EN" : "عربي"}
                        </Button>
                        <Button
                            variant="ghost"
                            aria-label={lang === "ar" ? "تبديل الثيم" : "Toggle theme"}
                            className="min-h-10 px-3 text-sm text-[var(--theme-ink)] hover:bg-[var(--surface-mint)]"
                            onClick={toggleTheme}
                        >
                            <NavEmoji kind="theme" active={themeMode} />
                        </Button>
                        {community.enabled &&
                            (community.href.startsWith("/") ? (
                                <Link
                                    className="inline-flex min-h-10 items-center justify-center rounded-2xl bg-[var(--brand-turquoise)] px-4 text-sm font-bold text-[var(--brand-navy)] shadow-[0_12px_30px_rgba(50,203,184,.22)] transition duration-300 hover:-translate-y-0.5"
                                    to={`${community.href}${community.href.includes("?") ? "&" : "?"}lang=${lang}`}
                                >
                                    {storyHome ? (lang === "ar" ? "ابدأ الآن" : "START FREE") : community.label[lang]}
                                </Link>
                            ) : (
                                <a
                                    className="inline-flex min-h-10 items-center justify-center rounded-2xl bg-[var(--brand-turquoise)] px-4 text-sm font-bold text-[var(--brand-navy)] shadow-[0_12px_30px_rgba(50,203,184,.22)] transition duration-300 hover:-translate-y-0.5"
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
                        className="rounded-xl p-2 text-[var(--theme-ink)] lg:hidden"
                        aria-label="Open menu"
                        aria-expanded={open}
                        onClick={() => setOpen(!open)}
                    >
                        {open ? <X /> : <Menu />}
                    </button>
                </div>
                {open && (
                    <div className="border-t border-[var(--theme-border)] bg-[var(--theme-surface)]/95 px-5 pb-5 backdrop-blur-2xl lg:hidden">
                        <nav className="grid gap-1 pt-3">
                            {displayNav.map(([label, href]) => (
                                <Link
                                    key={href}
                                    to={`${href}?lang=${lang}`}
                                    onClick={() => setOpen(false)}
                                    className="rounded-xl px-4 py-3 font-bold text-[var(--theme-muted)] hover:bg-[var(--surface-mint)] hover:text-[var(--theme-ink)]"
                                >
                                    {label}
                                </Link>
                            ))}
                            <div className="mt-2 flex gap-2">
                                <Button
                                    variant="outline"
                                    className="min-h-11 flex-1"
                                    onClick={switchLanguage}
                                >
                                    <NavEmoji kind="language" active={lang} />
                                    {lang === "ar" ? "English" : "العربية"}
                                </Button>
                                <Button
                                    variant="outline"
                                    aria-label={lang === "ar" ? "تبديل الثيم" : "Toggle theme"}
                                    className="min-h-11 flex-1"
                                    onClick={toggleTheme}
                                >
                                    <NavEmoji kind="theme" active={themeMode} />
                                    {themeMode === "dark" ? (lang === "ar" ? "نهاري" : "Light") : (lang === "ar" ? "ليلي" : "Dark")}
                                </Button>
                                {community.enabled &&
                                    (community.href.startsWith("/") ? (
                                        <Link
                                            className="flex min-h-11 flex-1 items-center justify-center rounded-2xl bg-[var(--brand-turquoise)] px-3 text-sm font-bold text-[var(--brand-navy)]"
                                            to={`${community.href}?lang=${lang}`}
                                            onClick={() => setOpen(false)}
                                        >
                                            {storyHome ? (lang === "ar" ? "ابدأ الآن" : "START FREE") : community.label[lang]}
                                        </Link>
                                    ) : (
                                        <a
                                            className="flex min-h-11 flex-1 items-center justify-center rounded-2xl bg-[var(--brand-turquoise)] px-3 text-sm font-bold text-[var(--brand-navy)]"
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
                {!apiAvailable && (
                    <div role="status" className="mx-auto mt-3 max-w-7xl rounded-2xl border border-[#f1d48a] bg-[#fff8e7] px-5 py-3 text-sm font-bold text-[#795b13] sm:mx-5 lg:mx-auto">
                        {lang === "ar" ? "الخدمة غير متاحة حاليًا؛ نعرض الإعدادات الافتراضية المعتمدة. بعض البيانات قد لا تكون متاحة." : "The service is currently unavailable; approved defaults are shown. Some data may be unavailable."}
                    </div>
                )}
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
                                {feedbackEnabled && <button className="group flex items-center gap-2 text-start transition hover:text-[var(--brand-turquoise)]" onClick={onFeedback}><span>{lang === "ar" ? "شاركنا رأيك" : "Share feedback"}</span><MessageCircle size={13} className="transition duration-300 group-hover:scale-125" /></button>}
                            </div>
                        </div>
                        <div>
                            <h3 className="fs-kicker mb-5 text-[var(--brand-yellow)]">{lang === "ar" ? "قانوني" : "Legal"}</h3>
                            <div className="grid gap-3 text-sm font-bold text-white/70">
                                <Link className="group flex items-center gap-2 transition hover:text-[var(--brand-turquoise)]" to={`/privacy?lang=${lang}`}><span>{lang === "ar" ? "الخصوصية" : "Privacy"}</span><ArrowUpRight size={13} className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></Link>
                                <a className="group flex items-center gap-2 transition hover:text-[var(--brand-turquoise)]" href="mailto:forasak.eg@gmail.com"><span>forasak.eg@gmail.com</span><ArrowUpRight size={13} className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></a>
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
                            {feedbackEnabled && <button
                                type="button"
                                onClick={onFeedback}
                                className="mt-1 flex w-full items-center rounded-2xl px-3 py-3 text-sm font-bold text-[var(--brand-deep)] transition hover:bg-[var(--surface-mint)]"
                            >
                                {lang === "ar"
                                    ? "شاركنا رأيك"
                                    : "Share feedback"}
                                <MessageCircle className="ms-auto" size={15} />
                            </button>}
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
    const navigate = useNavigate();
    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = isArabic(lang) ? "rtl" : "ltr";
    }, [lang]);
    const items = [
        [lang === "ar" ? "نظرة عامة" : "Overview", "/admin"],
        [lang === "ar" ? "الفريق" : "Team", "/admin/team"],
        [lang === "ar" ? "المحتوى" : "Content", "/admin/content"],
        [lang === "ar" ? "التصنيفات" : "Categories", "/admin/categories"],
        [lang === "ar" ? "الأخبار" : "News", "/admin/news"],
        [lang === "ar" ? "القصص" : "Stories", "/admin/stories"],
        [lang === "ar" ? "الوسائط" : "Media", "/admin/media"],
        [lang === "ar" ? "المشتركون" : "Subscribers", "/admin/subscribers"],
        [lang === "ar" ? "التقييمات" : "Feedback", "/admin/feedback"],
        [lang === "ar" ? "الاستفسارات" : "Inquiries", "/admin/inquiries"],
        [lang === "ar" ? "الإعدادات" : "Settings", "/admin/settings"],
    ];
    const switchLanguage = () => {
        const query = new URLSearchParams(window.location.search);
        query.set("lang", lang === "ar" ? "en" : "ar");
        navigate(`${window.location.pathname}?${query.toString()}`);
        setOpen(false);
    };
    const logout = async () => {
        try { await apiServices.logout(); } finally {
            sessionStorage.removeItem("forasak.admin.authenticated");
            navigate(`/admin/login?lang=${lang}`);
        }
    };
    return (
        <div
            dir={isArabic(lang) ? "rtl" : "ltr"}
            data-admin-shell="true"
            className="admin-shell min-h-screen text-[var(--brand-navy)]"
        >
            <aside
                data-open={open}
                className="admin-sidebar fixed inset-y-0 start-0 z-40 w-[min(86vw,280px)] overflow-y-auto border-e border-slate-200 p-5 shadow-2xl"
            >
                <div className="mb-8 flex items-center gap-3">
                    <Logo compact lang={lang} />
                    <span className="text-sm font-extrabold">{lang === "ar" ? "نظام الإدارة" : "CMS"}</span>
                    <button
                        type="button"
                        className="admin-sidebar-close ms-auto rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-[var(--brand-navy)]"
                        onClick={() => setOpen(false)}
                        aria-label={lang === "ar" ? "إغلاق القائمة" : "Close menu"}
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
                    {lang === "ar" ? "بيانات المحتوى متصلة بقاعدة البيانات" : "Content data is connected to the database"}
                </div>
            </aside>
            {open && <button type="button" className="admin-overlay fixed inset-0 z-30 bg-[var(--brand-navy)]/40" aria-label={lang === "ar" ? "إغلاق القائمة" : "Close navigation"} onClick={() => setOpen(false)} />}
            <div className="admin-main">
                <header className="admin-header sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 px-5 backdrop-blur">
                    <button
                        type="button"
                        className="admin-menu-button rounded-xl p-2 text-[var(--brand-navy)] hover:bg-slate-100"
                        onClick={() => setOpen(true)}
                        aria-label={lang === "ar" ? "فتح قائمة الإدارة" : "Open admin menu"}
                    >
                        <Menu />
                    </button>
                    <div className="ms-auto flex items-center gap-3">
                        <span className="text-sm font-bold text-slate-500">
                            {lang === "ar" ? "لوحة الإدارة" : "Forasak Admin"}
                        </span>
                        <button type="button" onClick={switchLanguage} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50">{lang === "ar" ? "English" : "العربية"}</button>
                        <button type="button" onClick={() => void logout()} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50">{lang === "ar" ? "تسجيل الخروج" : "Sign out"}</button>
                        <span className="grid size-9 place-items-center rounded-full bg-[var(--brand-yellow)] font-extrabold">
                            A
                        </span>
                    </div>
                </header>
                <main className="admin-content mx-auto w-full max-w-[1480px] p-5 sm:p-8">{children}</main>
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
