import { label } from "./labels";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { apiBase, apiServices, localizedApiError } from "../../services";
import { AdminHeader } from "../../components";
import { DataTable } from "./DataTable";
import type { Lang } from "../../types";

type AdminRow = { id: string; title: string; meta: string; status: string };
const titles: Record<string, [string, string]> = {
    team: ["الفريق", "Team directory"],
    content: ["المحتوى", "Content hub"],
    news: ["الأخبار", "News"],
    stories: ["القصص", "Stories"],
    subscribers: ["المشتركون", "Subscribers"],
    feedback: ["التقييمات", "Feedback"],
    inquiries: ["الاستفسارات", "Inquiries"],
};
export function AdminListView({ type, lang }: { type: string; lang: Lang }) {
    const [records, setRecords] = useState<any[]>([]);
    const [error, setError] = useState("");
    const [feedbackStats, setFeedbackStats] = useState<{
        count: number;
        average: number;
    }>();
    const [broadcastSubject, setBroadcastSubject] = useState("");
    const [broadcastBody, setBroadcastBody] = useState("");
    const [broadcastState, setBroadcastState] = useState("");
    const [broadcastBusy, setBroadcastBusy] = useState(false);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        let active = true;
        setLoading(true);
        setError("");
        void Promise.all([
            apiServices.adminList(type),
            type === "feedback" ? apiServices.adminFeedbackStats() : undefined,
        ])
            .then(([data, stats]) => {
                if (active) {
                    setRecords(data);
                    setFeedbackStats(stats);
                }
            })
            .catch((e) => {
                if (active) setError(localizedApiError(e, lang));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [type, lang]);
    const rows = useMemo<AdminRow[]>(
        () =>
            records.map((row) => {
                const ar = lang === "ar";
                const title =
                    type === "feedback"
                        ? row.name || (ar ? "مجهول" : "Anonymous")
                        : (ar
                              ? row.titleAr || row.nameAr
                              : row.titleEn || row.nameEn) ||
                          row.name ||
                          row.email ||
                          row.slug ||
                          "—";
                const meta = row.type
                    ? label(row.type, lang)
                    : (ar ? row.roleAr : row.roleEn) ||
                      row.subject ||
                      row.comment ||
                      row.consentedAt?.slice(0, 10) ||
                      row.email ||
                      "—";
                return {
                    id: row.id,
                    title,
                    meta,
                    status: row.rating
                        ? `${row.rating} / 5 ★`
                        : row.hasDraft
                          ? ar
                              ? "تعديلات معلّقة"
                              : "Pending edits"
                          : label(row.status || "received", lang),
                };
            }),
        [lang, records, type],
    );
    const columns: ColumnDef<AdminRow, unknown>[] = [
        {
            accessorKey: "title",
            header:
                type === "subscribers"
                    ? lang === "ar"
                        ? "البريد"
                        : "Email"
                    : type === "feedback" || type === "inquiries"
                      ? lang === "ar"
                          ? "الاسم"
                          : "Name"
                      : lang === "ar"
                        ? "العنوان"
                        : "Title",
            enableSorting: true,
        },
        {
            accessorKey: "meta",
            header: lang === "ar" ? "التفاصيل" : "Details",
            enableSorting: true,
        },
        {
            accessorKey: "status",
            header:
                type === "feedback"
                    ? lang === "ar"
                        ? "التقييم"
                        : "Rating"
                    : lang === "ar"
                      ? "الحالة"
                      : "Status",
            cell: ({ row }) => <em className="badge">{row.original.status}</em>,
        },
        {
            id: "actions",
            header: lang === "ar" ? "إجراء" : "Action",
            cell: ({ row }) => (
                <Link
                    className="font-bold text-[var(--brand-deep)] hover:underline"
                    to={`/admin/${type}/${row.original.id}?lang=${lang}`}
                >
                    {lang === "ar" ? "فتح" : "Open"}
                </Link>
            ),
        },
    ];
    const title =
        titles[type]?.[lang === "ar" ? 0 : 1] ??
        (lang === "ar" ? "الإدارة" : "Administration");
    const canCreate = ["content", "team", "news", "stories"].includes(type);
    return (
        <>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <AdminHeader title={title} />
                {type === "subscribers" && (
                    <a
                        href={apiBase + "/api/v1/admin/subscribers/export"}
                        className="mb-1 inline-flex min-h-12 items-center rounded-2xl border border-[var(--brand-navy)]/15 px-5 font-bold text-[var(--brand-navy)]"
                    >
                        {lang === "ar" ? "تصدير CSV" : "Export CSV"}
                    </a>
                )}
                {canCreate && (
                    <Link
                        to={`/admin/${type}/new?lang=${lang}`}
                        className="mb-1 inline-flex min-h-12 items-center rounded-2xl bg-[var(--brand-turquoise)] px-5 font-bold text-[var(--brand-navy)]"
                    >
                        {lang === "ar" ? "+ إضافة" : "+ Add new"}
                    </Link>
                )}
            </div>
            {type === "subscribers" && (
                <form
                    className="mb-5 grid gap-4 rounded-3xl bg-white p-5"
                    onSubmit={async (event) => {
                        event.preventDefault();
                        if (
                            !window.confirm(
                                lang === "ar"
                                    ? "إرسال الرسالة لكل المشتركين النشطين؟"
                                    : "Send this message to all active subscribers?",
                            )
                        )
                            return;
                        setBroadcastBusy(true);
                        setBroadcastState("");
                        try {
                            const result = await apiServices.adminBroadcast(
                                broadcastSubject,
                                broadcastBody,
                            );
                            setBroadcastState(
                                lang === "ar"
                                    ? `تم الإرسال إلى ${result.sent} مشترك، وفشل ${result.failed}.`
                                    : `Sent to ${result.sent} subscribers; ${result.failed} failed.`,
                            );
                            if (result.failed === 0 && result.sent > 0) {
                                setBroadcastSubject("");
                                setBroadcastBody("");
                            }
                        } catch (reason) {
                            setBroadcastState(localizedApiError(reason, lang));
                        } finally {
                            setBroadcastBusy(false);
                        }
                    }}
                >
                    <div>
                        <h2 className="text-xl font-extrabold">
                            {lang === "ar"
                                ? "إرسال رسالة للمشتركين"
                                : "Send an update"}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            {lang === "ar"
                                ? "سيتم الإرسال للمشتركين النشطين فقط بعد إعداد SMTP."
                                : "Only active subscribers receive this after SMTP is configured."}
                        </p>
                    </div>
                    <input
                        required
                        maxLength={180}
                        value={broadcastSubject}
                        onChange={(event) =>
                            setBroadcastSubject(event.target.value)
                        }
                        placeholder={
                            lang === "ar" ? "عنوان الرسالة" : "Email subject"
                        }
                        className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4"
                    />
                    <textarea
                        required
                        maxLength={20000}
                        value={broadcastBody}
                        onChange={(event) =>
                            setBroadcastBody(event.target.value)
                        }
                        placeholder={
                            lang === "ar" ? "نص الرسالة" : "Message body"
                        }
                        rows={5}
                        className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            disabled={
                                broadcastBusy ||
                                !broadcastSubject.trim() ||
                                !broadcastBody.trim() ||
                                !records.some((r) => r.status === "subscribed")
                            }
                            className="min-h-11 rounded-2xl bg-[var(--brand-turquoise)] px-5 font-bold text-[var(--brand-navy)]"
                        >
                            {broadcastBusy
                                ? "…"
                                : lang === "ar"
                                  ? "إرسال الآن"
                                  : "Send now"}
                        </button>
                        {broadcastState && (
                            <span
                                role="status"
                                className="text-sm font-bold text-[var(--brand-deep)]"
                            >
                                {broadcastState}
                            </span>
                        )}
                    </div>
                </form>
            )}
            {type === "feedback" && feedbackStats && (
                <div className="mb-5 rounded-3xl bg-white p-5 text-sm font-bold text-[var(--brand-deep)]">
                    {feedbackStats.count
                        ? lang === "ar"
                            ? `المتوسط: ${feedbackStats.average.toFixed(1)} / 5 · ${feedbackStats.count} تقييمات`
                            : `Average: ${feedbackStats.average.toFixed(1)} / 5 · ${feedbackStats.count} ratings`
                        : lang === "ar"
                          ? "لا توجد تقييمات بعد."
                          : "No ratings yet."}
                </div>
            )}
            {error ? (
                <p
                    role="alert"
                    className="rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700"
                >
                    {error}
                </p>
            ) : loading ? (
                <p role="status">
                    {lang === "ar" ? "جار التحميل…" : "Loading…"}
                </p>
            ) : (
                <DataTable
                    data={rows}
                    columns={columns}
                    searchPlaceholder={
                        lang === "ar" ? "البحث في السجلات" : "Search records"
                    }
                    emptyLabel={
                        lang === "ar" ? "لا توجد سجلات" : "No records found"
                    }
                    countLabel={lang === "ar" ? "سجل" : "records"}
                    previousLabel={lang === "ar" ? "السابق" : "Previous"}
                    nextLabel={lang === "ar" ? "التالي" : "Next"}
                />
            )}
        </>
    );
}
