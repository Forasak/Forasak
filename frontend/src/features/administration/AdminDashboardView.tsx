import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Plus,
    RefreshCw,
    Users,
    Mail,
    LibraryBig,
    Inbox,
    Star,
    ArrowUpRight,
    Database,
    Clock,
} from "lucide-react";
import { apiServices, localizedApiError } from "../../services";
import { AdminHeader, mediaSrc } from "../../components";
import type { Lang } from "../../types";
import { AnalyticsPanels } from "./AnalyticsPanels";
import { label } from "./labels";

export function AdminDashboardView({ lang }: { lang: Lang }) {
    const [data, setData] =
        useState<Awaited<ReturnType<typeof apiServices.adminDashboard>>>();
    const [error, setError] = useState("");
    const [revision, reload] = useState(0);
    const [busy, setBusy] = useState(true);
    const ar = lang === "ar";
    const url = (route: string) => `/admin/${route}?lang=${lang}`;
    useEffect(() => {
        let active = true;
        setBusy(true);
        setError("");
        void apiServices
            .adminDashboard()
            .then((d) => {
                if (active) setData(d);
            })
            .catch((e) => {
                if (active) {
                    setData(undefined);
                    setError(localizedApiError(e, lang));
                }
            })
            .finally(() => {
                if (active) setBusy(false);
            });
        return () => {
            active = false;
        };
    }, [lang, revision]);
    const cards = data
        ? ([
              [
                  LibraryBig,
                  ar ? "سجلات المحتوى" : "Content records",
                  data.summary.content,
                  "content",
              ],
              [
                  Mail,
                  ar ? "المشتركون النشطون" : "Active subscribers",
                  data.summary.subscribers,
                  "subscribers",
              ],
              [
                  Inbox,
                  ar ? "استفسارات مفتوحة" : "Open inquiries",
                  data.openInquiries,
                  "inquiries",
              ],
              [
                  Star,
                  ar ? "التقييمات" : "Feedback",
                  data.summary.feedback,
                  "feedback",
              ],
              [
                  Users,
                  ar ? "أعضاء الفريق" : "Team members",
                  data.summary.team,
                  "team",
              ],
          ] as const)
        : [];
    return (
        <div className="overview" aria-busy={busy}>
            <AdminHeader
                title={ar ? "لوحة الإدارة" : "Administration dashboard"}
                action={
                    <div className="flex gap-2">
                        <button
                            type="button"
                            className="refresh"
                            disabled={busy}
                            onClick={() => reload((r) => r + 1)}
                            aria-label={
                                ar ? "تحديث البيانات" : "Refresh dashboard"
                            }
                        >
                            <RefreshCw size={17} />
                        </button>
                        <Link className="create-item" to={url("content/new")}>
                            <Plus size={18} />
                            {ar ? "إضافة محتوى" : "New content"}
                        </Link>
                    </div>
                }
            />
            {error && <p role="alert">{error}</p>}
            {busy && !data && (
                <p role="status">
                    {ar ? "جار تحميل البيانات…" : "Loading dashboard…"}
                </p>
            )}
            {data && (
                <>
                    <div className="metrics">
                        {cards.map(([Icon, title, value, route]) => (
                            <Link key={route} to={url(route)}>
                                <Icon size={19} />
                                <span>{title}</span>
                                <strong>{value}</strong>
                                <ArrowUpRight size={15} />
                            </Link>
                        ))}
                    </div>
                    <AnalyticsPanels lang={lang} data={data} />
                    <div className="analytics lower">
                        <section className="panel">
                            <div className="flex justify-between items-center">
                                <h2>
                                    {ar
                                        ? "آخر تعديلات المحتوى"
                                        : "Recently updated"}
                                </h2>
                                <Link className="all-link" to={url("content")}>
                                    {ar ? "عرض الكل" : "View all"}
                                </Link>
                            </div>
                            {data.content.slice(0, 5).map((item) => (
                                <Link
                                    className="recent-row"
                                    key={item.id}
                                    to={url("content/" + item.id)}
                                >
                                    <img
                                        alt=""
                                        src={mediaSrc(
                                            item.image,
                                            item.type === "Courses"
                                                ? "bridge.webp"
                                                : "session.webp",
                                        )}
                                    />
                                    <span>
                                        {(ar ? item.titleAr : item.titleEn) ||
                                            item.slug}
                                        <small>{label(item.type, lang)}</small>
                                    </span>
                                    <em
                                        className="badge"
                                        data-status={item.status}
                                    >
                                        {item.hasDraft
                                            ? ar
                                                ? "تعديلات معلّقة"
                                                : "Pending edits"
                                            : label(item.status, lang)}
                                    </em>
                                </Link>
                            ))}
                            {!data.content.length && (
                                <p>
                                    {ar
                                        ? "لم يُضف محتوى بعد."
                                        : "No content yet."}
                                </p>
                            )}
                        </section>
                        <div className="side-log">
                            <section className="panel services">
                                <h2>
                                    {ar ? "حالة الخدمات" : "Service status"}
                                </h2>
                                <p>
                                    <Database size={16} />
                                    {ar ? "قاعدة البيانات" : "Database"}
                                    <b>
                                        {ar ? "تمت القراءة" : "Read succeeded"}
                                    </b>
                                </p>
                                <p>
                                    <Mail size={16} />
                                    {ar ? "إعداد البريد" : "Mail setup"}
                                    <b>
                                        {data.emailConfigured
                                            ? ar
                                                ? "مُعدّ"
                                                : "Configured"
                                            : ar
                                              ? "ناقص"
                                              : "Incomplete"}
                                    </b>
                                </p>
                                <p>
                                    <Clock size={16} />
                                    {ar
                                        ? "رسائل الترحيب المعلّقة"
                                        : "Pending welcomes"}
                                    <b>{data.pendingWelcome}</b>
                                </p>
                            </section>
                            <section className="panel">
                                <h2>{ar ? "سجل النشاط" : "Recent activity"}</h2>
                                {data.activity.slice(0, 5).map((event) => (
                                    <div className="audit-line" key={event.id}>
                                        <span>
                                            {label(event.action, lang)} ·{" "}
                                            {label(event.resourceType, lang)}
                                        </span>
                                        <time dateTime={event.createdAt}>
                                            {new Date(
                                                event.createdAt,
                                            ).toLocaleString(
                                                ar ? "ar-EG" : "en-GB",
                                                {
                                                    month: "short",
                                                    day: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                },
                                            )}
                                        </time>
                                    </div>
                                ))}
                                {!data.activity.length && (
                                    <p>
                                        {ar
                                            ? "لا يوجد نشاط بعد."
                                            : "No activity yet."}
                                    </p>
                                )}
                            </section>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
