import { routePath, root, preview } from "./hosting";
import {Discovery} from "./features/Discovery";
import {ScrollPosition} from "./features/motion/ScrollPosition";
import { lazy, Suspense, useEffect, useState } from "react";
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
import { apiServices, localizedApiError } from "./services";
import { ConfigProvider } from "./config/ConfigProvider";
import { ErrorBoundary } from "./app/ErrorBoundary";

const PublicRoutes = lazy(async () => ({ default: (await import("./pages")).PublicRoutes }));
const AdminDashboard = lazy(async () => ({ default: (await import("./pages")).AdminDashboard }));
const AdminSettings = lazy(async () => ({ default: (await import("./pages")).AdminSettings }));
const AdminList = lazy(async () => ({ default: (await import("./pages")).AdminList }));
const AdminEditor = lazy(async () => ({ default: (await import("./pages")).AdminEditor }));
const AdminPreview = lazy(async () => ({ default: (await import("./features/administration/AdminPreviewView")).AdminPreviewView }));
const AdminMedia = lazy(async () => ({ default: (await import("./pages")).AdminMedia }));
const AdminCategories = lazy(async () => ({ default: (await import("./pages")).AdminCategories }));
const AdminGeneric = lazy(async () => ({ default: (await import("./pages")).AdminGeneric }));

function AdminLogin({ lang, onAuthenticated }: { lang: "ar" | "en"; onAuthenticated: () => void }) {
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    return (
        <div dir={lang === "ar" ? "rtl" : "ltr"} className="studio-login grid min-h-screen place-items-center bg-[var(--surface-mint)] p-5">
            <form
                onSubmit={async (event) => {
                    event.preventDefault();
                    if (preview) return;
                    const form = new FormData(event.currentTarget);
                    setBusy(true); setError("");
                    try { await apiServices.login(String(form.get("email")), String(form.get("password"))); sessionStorage.setItem("forasak.admin.authenticated", "1"); onAuthenticated(); navigate(`/admin?lang=${lang}`); }
                    catch (reason) { setError(localizedApiError(reason, lang)); }
                    finally { setBusy(false); }
                }}
                className="w-full max-w-md rounded-[32px] bg-white p-7 shadow-xl sm:p-10"
            >
                <img src={root+"/media/logo.webp"} width="68" height="68" className="mb-6 rounded-2xl" alt="Forasak"/>
                <p className="text-sm font-extrabold uppercase tracking-[.18em] text-[var(--brand-deep)]">
                    {lang === "ar" ? "إدارة فرصك" : "Forasak administration"}
                </p>
                <h1 className="mt-4 text-3xl font-extrabold">{lang === "ar" ? "مرحبًا بعودتك" : "Welcome back"}</h1>
                {preview ? <p role="status" className="mt-4 leading-7 text-slate-700">
                    {lang === "ar" ? "هذه نسخة للعرض فقط. تسجيل دخول الإدارة متاح عند ربط الموقع بالخادم." : "This is a read-only preview. Admin sign-in requires a connected server."}
                </p> : <>
                <p className="mt-3 leading-7 text-slate-500">
                    {lang === "ar" ? "سجّل الدخول باستخدام حساب الإدارة المهيأ على الخادم." : "Sign in with the administrator account configured on the server."}
                </p>
                <label className="mt-7 grid gap-2 text-sm font-bold">
                    {lang === "ar" ? "البريد الإلكتروني للمدير" : "Administrator email"}
                    <input
                        name="email"
                        type="email"
                        required
                        className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none focus:border-[var(--brand-turquoise)]"
                    />
                </label>
                <label className="mt-4 grid gap-2 text-sm font-bold">{lang === "ar" ? "كلمة المرور" : "Password"}<input name="password" type="password" required className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none focus:border-[var(--brand-turquoise)]" /></label>
                {error && <p role="alert" className="mt-3 text-sm font-bold text-[#ad4044]">{error}</p>}
                <Button type="submit" disabled={busy} className="mt-6 w-full">
                    {busy ? (lang === "ar" ? "جار تسجيل الدخول…" : "Signing in…") : (lang === "ar" ? "تسجيل الدخول" : "Sign in")} <ArrowLeft size={17} />
                </Button>
                </>}
                <Link className="mt-5 flex min-h-11 items-center justify-center gap-2 font-bold text-[var(--brand-deep)]" to={`/?lang=${lang}`}>
                    {lang === "ar" ? "العودة للرئيسية" : "Back to home"}
                </Link>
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
                    ? "اشترك في نشرة فرصك"
                    : "Subscribe to Forasak"
            }
            onClose={onClose}
        >
            {preview ? <p role="status">{lang === "ar" ? "الاشتراك غير متاح في نسخة العرض. يمكنك تصفّح المحتوى الآن." : "Subscriptions are unavailable in this preview. You can still explore the content."}
                <Link className="mt-4 block font-bold underline" to={`/content?lang=${lang}`} onClick={onClose}>{lang === "ar" ? "تصفّح المحتوى" : "Browse content"}</Link>
            </p> : sent ? (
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
                            await apiServices.subscribe(String(form.get("email")), form.get("consent") === "on", {
                                ageRange: String(form.get("ageRange") ?? "") || undefined,
                                studyStatus: String(form.get("studyStatus") ?? "") || undefined,
                                discoverySource: String(form.get("discoverySource") ?? "") || undefined,
                            });
                            localStorage.setItem("forasak.subscription.subscribed", "1");
                            setSent(true);
                        } catch (submissionError) {
                            setError(localizedApiError(submissionError, lang));
                        } finally {
                            setBusy(false);
                        }
                    }}
                >
                    <div className="postmark" aria-hidden="true"><Mail size={32}/><span>FORASAK ✳</span></div>
                    <p className="leading-8 text-[var(--ink-muted)]">
                        {lang === "ar"
                            ? "تعرّف على أحدث الجلسات والورش والأدلة التي ننشرها، مباشرة في بريدك."
                            : "Get our latest sessions, workshops and practical guides in your inbox."}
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
                    <details className="mt-4"><summary className="cursor-pointer font-bold">{lang==="ar"?"معلومات إضافية (اختياري)":"Optional information"}</summary>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <label className="grid gap-2 text-sm font-bold">{lang === "ar" ? "الفئة العمرية (اختياري)" : "Age range (optional)"}<select name="ageRange" className="h-11 rounded-2xl border border-slate-200 bg-slate-50 px-3"><option value="">—</option><option value="under-18">&lt;18</option><option value="18-24">18–24</option><option value="25-34">25–34</option><option value="35-plus">35+</option></select></label>
                        <label className="grid gap-2 text-sm font-bold">{lang === "ar" ? "الحالة الدراسية/العملية (اختياري)" : "Study/work status (optional)"}<select name="studyStatus" className="h-11 rounded-2xl border border-slate-200 bg-slate-50 px-3"><option value="">—</option><option value="student">{lang === "ar" ? "طالب" : "Student"}</option><option value="graduate">{lang === "ar" ? "خريج" : "Graduate"}</option><option value="working">{lang === "ar" ? "أعمل" : "Working"}</option><option value="other">{lang === "ar" ? "أخرى" : "Other"}</option></select></label>
                    </div>
                    <label className="mt-4 grid gap-2 text-sm font-bold">{lang === "ar" ? "كيف عرفت عنا؟ (اختياري)" : "How did you hear about us? (optional)"}<input name="discoverySource" className="h-11 rounded-2xl border border-slate-200 bg-slate-50 px-4" /></label>
                    </details>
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
                            await apiServices.submitFeedback(rating, String(form.get("message") ?? ""), String(form.get("name") ?? "").trim() || undefined);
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
                    <label className="mt-4 grid gap-2 font-bold">{lang==="ar"?"الاسم (اختياري)":"Name (optional)"}
                        <input name="name" autoComplete="name" maxLength={100} className="rounded-xl border p-3"/>
                    </label>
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
    const [authState, setAuthState] = useState<"checking" | "authenticated" | "anonymous">(() => routePath().startsWith("/admin") && routePath() !== "/admin/login" ? "checking" : "anonymous");
    const isAdmin = location.pathname.startsWith("/admin");
    const protectedPage=isAdmin && location.pathname!=="/admin/login";
    useEffect(() => {
        if (!protectedPage) {
            setAuthState("anonymous");
            return;
        }
        let current=true;
        setAuthState("checking");
        void apiServices.me()
            .then(() => {
                if(!current)return;
                sessionStorage.setItem("forasak.admin.authenticated", "1");
                setAuthState("authenticated");
            })
            .catch(() => {
                if(!current)return;
                sessionStorage.removeItem("forasak.admin.authenticated");
                setAuthState("anonymous");
            });
        const expired=()=>{sessionStorage.removeItem("forasak.admin.authenticated");setAuthState("anonymous")};
        window.addEventListener("forasak:expired",expired);
        return ()=>{current=false;window.removeEventListener("forasak:expired",expired)};
    }, [protectedPage]);
    useEffect(() => {
        if (preview || isAdmin || modal || location.pathname==="/privacy") return;
        const suppression = Number(localStorage.getItem("forasak.subscription.dismissedUntil") ?? 0);
        if (localStorage.getItem("forasak.subscription.subscribed")==="1" || suppression > Date.now() || sessionStorage.getItem("forasak.subscription.prompted") === "1") return;
        const prompt = () => {
            const playing = Array.from(document.querySelectorAll("video")).some(video => !video.paused);
            if (document.hidden || playing || document.querySelector('[role="dialog"],iframe[src*="youtube"]') || document.activeElement?.matches("input,select,textarea,[contenteditable=true]")) {
                timer=window.setTimeout(prompt,2000);
                return;
            }
            sessionStorage.setItem("forasak.subscription.prompted", "1");
            setModal("subscribe");
        };
        let timer=window.setTimeout(prompt,6500);
        return () => window.clearTimeout(timer);
    }, [isAdmin,modal,location.pathname]);
    if (isAdmin)
        return (
            <>
                {location.pathname === "/admin/login" ? (
                    <AdminLogin lang={lang} onAuthenticated={() => setAuthState("authenticated")} />
                ) : authState === "checking" ? (
                    <div dir={lang === "ar" ? "rtl" : "ltr"} className="grid min-h-screen place-items-center bg-[var(--surface-mint)] text-sm font-bold text-slate-600">{lang === "ar" ? "جار التحقق من الجلسة…" : "Checking session…"}</div>
                ) : authState !== "authenticated" ? (
                    <Navigate to={`/admin/login?lang=${lang}`} replace />
                ) : (
                    <AdminShell lang={lang}>
                        <Suspense fallback={<div className="grid min-h-64 place-items-center text-sm font-bold text-slate-500">{lang==="ar"?"جار تحميل لوحة الإدارة…":"Loading administration…"}</div>}>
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
                                path="/admin/:type/:id/preview"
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
            feedbackEnabled={!modal}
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
                    if (localStorage.getItem("forasak.subscription.subscribed") !== "1") localStorage.setItem("forasak.subscription.dismissedUntil", String(Date.now() + 7 * 24 * 60 * 60 * 1000));
                    setModal(null);
                }} />
            )}
            {modal === "feedback" && (
                <FeedbackModal lang={lang} onClose={() => setModal(null)} />
            )}
        </PublicShell>
    );
}

function AdminRoute({ lang }: { lang: "ar" | "en" }) {
    const { type, id, segment } = requireParams();
    if (type === "settings") return <AdminSettings lang={lang} />;
    if (type === "media") return <AdminMedia lang={lang} />;
    if (type === "categories") return <AdminCategories lang={lang} />;
    if (segment === "preview" && id && ["content", "team", "news", "stories"].includes(type)) return <AdminPreview type={type as "content" | "team" | "news" | "stories"} id={id} lang={lang} />;
    if (id && ["team","content","news","stories","subscribers","feedback","inquiries"].includes(type)) return <AdminEditor key={type+id} type={type} id={id === "new" ? undefined : id} lang={lang} />;
    if (["team", "content", "news", "stories", "subscribers", "feedback", "inquiries"].includes(type))
        return <AdminList key={type} type={type} lang={lang} />;
    return <AdminGeneric type={type} />;
}
function requireParams() {
    const path = routePath().split("/").filter(Boolean);
    return { type: path[1] ?? "overview", id: path[2], segment: path[3] };
}

export default function App() {
    return (
        <ErrorBoundary>
            <ConfigProvider>
                <BrowserRouter basename={root || "/"}>
                    <ScrollPosition />
                    <Discovery />
                    <AppRouter />
                </BrowserRouter>
            </ConfigProvider>
        </ErrorBoundary>
    );
}
