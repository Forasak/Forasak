import { label } from "./labels";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AdminHeader, Button } from "../../components";
import { apiServices, localizedApiError } from "../../services";
import type { Lang } from "../../types";

type EngagementType = "subscribers" | "feedback" | "inquiries";
const copy = (lang: Lang, ar: string, en: string) => (lang === "ar" ? ar : en);

export function AdminEngagementView({
    type,
    id,
    lang,
}: {
    type: EngagementType;
    id: string;
    lang: Lang;
}) {
    const [record, setRecord] = useState<any>();
    const [status, setStatus] = useState<"New" | "InProgress" | "Resolved">(
        "New",
    );
    const [busy, setBusy] = useState(true);
    const [message, setMessage] = useState("");
    const title =
        type === "subscribers"
            ? copy(lang, "تفاصيل المشترك", "Subscriber details")
            : type === "feedback"
              ? copy(lang, "تفاصيل التقييم", "Feedback details")
              : copy(lang, "تفاصيل الاستفسار", "Inquiry details");

    useEffect(() => {
        setBusy(true);
        void apiServices
            .adminList(type)
            .then((records) => {
                const found = records.find((candidate) => candidate.id === id);
                if (!found)
                    throw new Error(
                        copy(lang, "السجل غير موجود.", "Record not found."),
                    );
                setRecord(found);
                if (type === "inquiries" && found.status)
                    setStatus(found.status);
            })
            .catch((error) =>
                setMessage(
                    error instanceof Error && !(error instanceof TypeError)
                        ? error.message
                        : localizedApiError(error, lang),
                ),
            )
            .finally(() => setBusy(false));
    }, [id, lang, type]);

    const fields = useMemo(
        () =>
            record
                ? Object.entries(record).filter(
                      ([key]) =>
                          key !== "id" &&
                          !(type === "inquiries" && key === "status"),
                  )
                : [],
        [record],
    );
    const saveStatus = async () => {
        if (type !== "inquiries" || !record) return;
        setBusy(true);
        setMessage("");
        try {
            await apiServices.adminUpdateInquiryStatus(id, status);
            setRecord({ ...record, status });
            setMessage(copy(lang, "تم تحديث الحالة.", "Status updated."));
        } catch (error) {
            setMessage(localizedApiError(error, lang));
        } finally {
            setBusy(false);
        }
    };

    if (busy && !record)
        return (
            <div className="grid min-h-64 place-items-center text-sm font-bold text-slate-500">
                {copy(lang, "جار التحميل…", "Loading…")}
            </div>
        );
    return (
        <div>
            <AdminHeader title={title} />
            <div className="grid gap-4 rounded-3xl bg-white p-6">
                {record ? (
                    fields.map(([key, value]) => (
                        <div
                            key={key}
                            className="grid gap-1 border-b border-slate-100 pb-3 last:border-0"
                        >
                            <dt className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                                {label(key, lang)}
                            </dt>
                            <dd className="whitespace-pre-wrap break-words text-sm font-semibold">
                                {key === "kind" ||
                                key === "status" ||
                                key === "emailDeliveryStatus"
                                    ? label(String(value ?? "—"), lang)
                                    : String(value ?? "—")}
                            </dd>
                        </div>
                    ))
                ) : (
                    <p role="alert">{message}</p>
                )}
                {type === "inquiries" && record && (
                    <div className="grid gap-3 border-t border-slate-100 pt-4">
                        <label className="grid gap-2 text-sm font-bold">
                            {copy(lang, "الحالة", "Status")}
                            <select
                                value={status}
                                onChange={(event) =>
                                    setStatus(
                                        event.target.value as typeof status,
                                    )
                                }
                                className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-3"
                            >
                                <option value="New">
                                    {copy(lang, "جديد", "New")}
                                </option>
                                <option value="InProgress">
                                    {copy(lang, "قيد المتابعة", "In progress")}
                                </option>
                                <option value="Resolved">
                                    {copy(lang, "تم الحل", "Resolved")}
                                </option>
                            </select>
                        </label>
                        <Button
                            type="button"
                            disabled={busy}
                            onClick={() => void saveStatus()}
                        >
                            {copy(lang, "حفظ الحالة", "Save status")}
                        </Button>
                    </div>
                )}
                {message && record && (
                    <p
                        role="status"
                        className="rounded-2xl bg-[var(--surface-mint)] p-3 text-sm font-bold"
                    >
                        {message}
                    </p>
                )}
                <Link
                    to={`/admin/${type}?lang=${lang}`}
                    className="font-bold text-[var(--brand-deep)] hover:underline"
                >
                    {copy(lang, "العودة للقائمة", "Back to list")}
                </Link>
            </div>
        </div>
    );
}
