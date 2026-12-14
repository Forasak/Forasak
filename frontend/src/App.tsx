import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import {
    BrowserRouter,
    Link,
    Route,
    Navigate,
    Routes,
    useLocation,
    useNavigate,
} from "react-router-dom";
import { ArrowLeft, CheckCircle2, Mail, Send, Star } from "lucide-react";
import { AdminShell, Button, Modal, PublicShell, useLang } from "./components";
import { apiServices } from "./services";
import { ConfigProvider } from "./config/ConfigProvider";
import { ErrorBoundary } from "./app/ErrorBoundary";

const PublicRoutes = lazy(async () => ({ default: (await import("./pages")).PublicRoutes }));
const AdminDashboard = lazy(async () => ({ default: (await import("./pages")).AdminDashboard }));
const AdminSettings = lazy(async () => ({ default: (await import("./pages")).AdminSettings }));
const AdminList = lazy(async () => ({ default: (await import("./pages")).AdminList }));
const AdminGeneric = lazy(async () => ({ default: (await import("./pages")).AdminGeneric }));

function AdminLogin() {
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    return (
        <div className="grid min-h-screen place-items-center bg-[var(--surface-mint)] p-5">
            <form
                onSubmit={async (event) => {
                    event.preventDefault();
                    const form = new FormData(event.currentTarget);
                    setBusy(true); setError("");
                    try { await apiServices.login(String(form.get("email")), String(form.get("password"))); sessionStorage.setItem("forasak.admin.authenticated", "1"); navigate("/admin"); }
                    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to sign in."); }
                    finally { setBusy(false); }
                }}
                className="w-full max-w-md rounded-[32px] bg-white p-7 shadow-xl sm:p-10"
            >
                <p className="text-sm font-extrabold uppercase tracking-[.18em] text-[var(--brand-deep)]">
                    Forasak administration
                </p>
                <h1 className="mt-4 text-3xl font-extrabold">Welcome back</h1>
                <p className="mt-3 leading-7 text-slate-500">
                    Sign in with the administrator account configured on the server.
                </p>
                <label className="mt-7 grid gap-2 text-sm font-bold">
                    Administrator email
                    <input
                        name="email"
                        type="email"
                        required
                        className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none focus:border-[var(--brand-turquoise)]"
                    />
                </label>
                <label className="mt-4 grid gap-2 text-sm font-bold">Password<input name="password" type="password" required className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none focus:border-[var(--brand-turquoise)]" /></label>
                {error && <p role="alert" className="mt-3 text-sm font-bold text-[#ad4044]">{error}</p>}
                <Button type="submit" className="mt-6 w-full">
                    {busy ? "Signing in…" : "Sign in"} <ArrowLeft size={17} />
                </Button>
            </form>
        </div>
    );
}

function SubscribeModal({
    onClose,
    lang,
}: {
    onClose: () => void;
    lang: "ar" | "en";
}) {
    const [sent, setSent] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    return (
        <Modal
            title={
                lang === "ar"
                    ? "ابق قريبًا من الفرص"
                    : "Stay close to opportunity"
            }
            onClose={onClose}
        >
            {sent ? (
                <div className="py-8 text-center">
                    <CheckCircle2
                        className="mx-auto text-[var(--brand-deep)]"
                        size={44}
                    />
                    <p className="mt-4 text-xl font-extrabold">
                        {lang === "ar"
                            ? "تم الاشتراك بنجاح."
                            : "You are on the list."}
                    </p>
                </div>
            ) : (
                <form
                    onSubmit={async (event) => {
                        event.preventDefault();
                        setBusy(true);
                        setError("");
                        const form = new FormData(event.currentTarget);
                        try {
                            await apiServices.subscribe(String(form.get("email")), form.get("consent") === "on");
                            setSent(true);
                        } catch (submissionError) {
                            setError(submissionError instanceof Error ? submissionError.message : "Unable to subscribe.");
                        } finally {
                            setBusy(false);
                        }
                    }}
                >
                    <p className="leading-8 text-[var(--ink-muted)]">
                        {lang === "ar"
                            ? "موارد جديدة، بإيقاع هادئ."
                            : "New resources, at a calm pace."}
                    </p>
                    <label className="mt-6 grid gap-2 text-sm font-bold">
                        {lang === "ar" ? "البريد الإلكتروني" : "Email"}
                        <input
                            name="email"
                            required
                            type="email"
                            className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none focus:border-[var(--brand-turquoise)]"
                            placeholder="you@example.com"
                        />
                    </label>
                    <label className="mt-4 flex items-start gap-3 text-sm leading-6 text-[var(--ink-muted)]">
                        <input name="consent" type="checkbox" required className="mt-1 size-4 accent-[var(--brand-deep)]" />
                        {lang === "ar" ? "أوافق على استلام رسائل فرصك ويمكنني إلغاء الاشتراك لاحقًا." : "I consent to Forasak mailing updates and can opt out later."}
                    </label>
                    {error && <p role="alert" className="mt-3 text-sm font-bold text-[#ad4044]">{error}</p>}
                    <Button disabled={busy} className="mt-5 w-full">
                        {busy ? "..." : lang === "ar" ? "اشترك" : "Subscribe"}{" "}
                        <Send size={16} />
                    </Button>
                </form>
            )}
        </Modal>
    );
}

function FeedbackModal({
    onClose,
    lang,
}: {
    onClose: () => void;
    lang: "ar" | "en";
}) {
    const [sent, setSent] = useState(false);
    const [busy, setBusy] = useState(false);
    const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
    const [error, setError] = useState("");
    return (
        <Modal
            title={lang === "ar" ? "شاركنا رأيك" : "Share feedback"}
            onClose={onClose}
        >
            {sent ? (
                <div className="py-8 text-center">
                    <CheckCircle2
                        className="mx-auto text-[var(--brand-deep)]"
                        size={44}
                    />
                    <p className="mt-4 text-xl font-extrabold">
                        {lang === "ar"
                            ? "شكرًا على وقتك."
                            : "Thanks for your time."}
                    </p>
                </div>
            ) : (
                <form
                    onSubmit={async (event) => {
                        event.preventDefault();
                        setBusy(true);
                        setError("");
                        const form = new FormData(event.currentTarget);
                        try {
                            await apiServices.submitFeedback(rating, String(form.get("message") ?? ""));
                            setSent(true);
                        } catch (submissionError) {
                            setError(submissionError instanceof Error ? submissionError.message : "Unable to send feedback.");
                        } finally {
                            setBusy(false);
                        }
                    }}
                >
                    <p className="leading-8 text-[var(--ink-muted)]">
                        {lang === "ar"
                            ? "ما الشيء الذي يمكن أن يكون أوضح؟"
                            : "What could be clearer?"}{" "}
                    </p>
                    <div className="mt-5 flex gap-1" role="radiogroup" aria-label={lang === "ar" ? "التقييم" : "Rating"}>
                        {[1, 2, 3, 4, 5].map((value) => (
                            <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} / 5`} onClick={() => setRating(value as 1 | 2 | 3 | 4 | 5)} className="rounded-lg p-1 focus-visible:outline-2 focus-visible:outline-[var(--brand-deep)]">
                                <Star size={26} fill={value <= rating ? "#F4AF42" : "transparent"} className={value <= rating ? "text-[#F4AF42]" : "text-slate-300"} />
                            </button>
                        ))}
                    </div>
                    <label className="mt-4 grid gap-2 text-sm font-bold">
                        <span>{lang === "ar" ? "تعليق اختياري" : "Optional comment"}</span>
                        <textarea
                            name="message"
                            rows={5}
                            className="rounded-2xl border border-slate-200 bg-slate-50 p-4 outline-none focus:border-[var(--brand-turquoise)]"
                            placeholder={
                                lang === "ar"
                                    ? "اكتب ملاحظتك هنا..."
                                    : "Write your note here..."
                            }
                        />
                    </label>
                    {error && <p role="alert" className="mt-3 text-sm font-bold text-[#ad4044]">{error}</p>}
                    <Button disabled={busy} className="mt-5 w-full">
                        {busy
                            ? "..."
                            : lang === "ar"
                              ? "إرسال الملاحظة"
                              : "Send feedback"}{" "}
                        <Send size={16} />
                    </Button>
                </form>
            )}
        </Modal>
    );
}

function AppRouter() {
    const location = useLocation();
    const lang = useLang();
    const [modal, setModal] = useState<"subscribe" | "feedback" | null>(null);
    useEffect(() => {
        if (location.pathname.startsWith("/admin")) return;
        const suppression = Number(localStorage.getItem("forasak.subscription.dismissedUntil") ?? 0);
        if (suppression > Date.now() || sessionStorage.getItem("forasak.subscription.prompted") === "1") return;
        let prompted = false;
        const prompt = () => {
            if (prompted) return;
            prompted = true;
            sessionStorage.setItem("forasak.subscription.prompted", "1");
            setModal("subscribe");
            window.removeEventListener("scroll", onScroll);
            document.removeEventListener("mouseout", onExitIntent);
        };
        const onScroll = () => {
            const denominator = document.documentElement.scrollHeight - window.innerHeight;
            if (denominator > 0 && window.scrollY / denominator >= 0.35) prompt();
        };
        const onExitIntent = (event: MouseEvent) => {
            if (window.innerWidth > 768 && event.clientY <= 0) prompt();
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        document.addEventListener("mouseout", onExitIntent);
        return () => {
            window.removeEventListener("scroll", onScroll);
            document.removeEventListener("mouseout", onExitIntent);
        };
    }, [location.pathname]);
    const isAdmin = location.pathname.startsWith("/admin");
    if (isAdmin)
        return (
            <>
                {location.pathname === "/admin/login" ? (
                    <AdminLogin />
                ) : !sessionStorage.getItem("forasak.admin.authenticated") ? (
                    <Navigate to={`/admin/login?lang=${lang}`} replace />
                ) : (
                    <AdminShell lang={lang}>
                        <Suspense fallback={<div className="grid min-h-64 place-items-center text-sm font-bold text-slate-500">Loading administration…</div>}>
                          <Routes>
                            <Route
                                path="/admin"
                                element={<AdminDashboard lang={lang} />}
                            />
                            <Route
                                path="/admin/:type"
                                element={<AdminRoute lang={lang} />}
                            />
                            <Route
                                path="/admin/:type/:id"
                                element={<AdminRoute lang={lang} />}
                            />
                          </Routes>
                        </Suspense>
                    </AdminShell>
                )}
            </>
        );
    return (
        <PublicShell
            lang={lang}
            onSubscribe={() => setModal("subscribe")}
            onFeedback={() => setModal("feedback")}
        >
            <Suspense fallback={<div className="grid min-h-[50vh] place-items-center text-sm font-bold text-slate-500">Loading…</div>}>
            <Routes>
                <Route
                    path="*"
                    element={
                        <PublicRoutes
                            lang={lang}
                            onSubscribe={() => setModal("subscribe")}
                        />
                    }
                />
            </Routes>
            </Suspense>
            {modal === "subscribe" && (
                <SubscribeModal lang={lang} onClose={() => {
                    localStorage.setItem("forasak.subscription.dismissedUntil", String(Date.now() + 7 * 24 * 60 * 60 * 1000));
                    setModal(null);
                }} />
            )}
            {modal === "feedback" && (
                <FeedbackModal lang={lang} onClose={() => setModal(null)} />
            )}
        </PublicShell>
    );
}

function ScrollToTop() {
    const location = useLocation();
    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }, [location.pathname, location.search]);
    return null;
}

function AdminRoute({ lang }: { lang: "ar" | "en" }) {
    const { type, id } = requireParams();
    if (id) return <AdminGeneric type={`${type} editor`} />;
    if (type === "settings") return <AdminSettings lang={lang} />;
    if (["team", "content", "news", "stories", "subscribers", "feedback", "inquiries"].includes(type))
        return <AdminList type={type} lang={lang} />;
    return <AdminGeneric type={type} />;
}
function requireParams() {
    const path = window.location.pathname.split("/").filter(Boolean);
    return { type: path[1] ?? "overview", id: path[2] };
}

export default function App() {
    return (
        <ErrorBoundary>
            <ConfigProvider>
                <BrowserRouter>
                    <ScrollToTop />
                    <AppRouter />
                </BrowserRouter>
            </ConfigProvider>
        </ErrorBoundary>
    );
}
