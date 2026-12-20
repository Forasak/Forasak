import { useEffect, useState } from "react";
import { apiServices, localizedApiError } from "../../services";
import { AdminHeader, Button } from "../../components";
import type { Lang } from "../../types";

const copy = (lang: Lang, ar: string, en: string) => (lang === "ar" ? ar : en);

export function AdminCategoriesView({ lang }: { lang: Lang }) {
    const [records, setRecords] = useState<any[]>([]);
    const [form, setForm] = useState({
        key: "",
        nameAr: "",
        nameEn: "",
        color: "teal",
    });
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const refresh = () =>
        void apiServices
            .adminList("categories")
            .then(setRecords)
            .catch((error) => setMessage(localizedApiError(error, lang)));
    useEffect(refresh, [lang]);
    const create = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setBusy(true);
        setMessage("");
        try {
            await apiServices.adminCreate("categories", form);
            setForm({ key: "", nameAr: "", nameEn: "", color: "teal" });
            refresh();
        } catch (error) {
            setMessage(localizedApiError(error, lang));
        } finally {
            setBusy(false);
        }
    };
    const remove = async (id: string) => {
        if (
            !window.confirm(
                copy(
                    lang,
                    "هل تريد حذف هذا التصنيف؟ لا يمكن حذفه إذا كان مستخدمًا في محتوى.",
                    "Delete this category? Categories used by content cannot be deleted.",
                ),
            )
        )
            return;
        setBusy(true);
        setMessage("");
        try {
            await apiServices.adminDelete("categories", id);
            await apiServices.adminList("categories").then(setRecords);
            setMessage(
                copy(
                    lang,
                    "تم حذف التصنيف فعليًا.",
                    "The category was deleted.",
                ),
            );
        } catch (error) {
            setMessage(localizedApiError(error, lang));
        } finally {
            setBusy(false);
        }
    };
    return (
        <div>
            <AdminHeader title={copy(lang, "التصنيفات", "Categories")} />
            <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
                <form
                    onSubmit={create}
                    className="h-fit grid gap-4 rounded-3xl bg-white p-6"
                >
                    <h2 className="text-xl font-extrabold">
                        {copy(lang, "تصنيف جديد", "New category")}
                    </h2>
                    {(["key", "nameAr", "nameEn", "color"] as const).map(
                        (key) => (
                            <label
                                key={key}
                                className="grid gap-2 text-sm font-bold"
                            >
                                {key === "key"
                                    ? copy(lang, "المعرّف", "Key")
                                    : key === "nameAr"
                                      ? copy(
                                            lang,
                                            "الاسم بالعربية",
                                            "Arabic name",
                                        )
                                      : key === "nameEn"
                                        ? copy(
                                              lang,
                                              "الاسم بالإنجليزية",
                                              "English name",
                                          )
                                        : copy(lang, "اللون", "Color")}
                                <input
                                    required
                                    value={form[key]}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            [key]: event.target.value,
                                        }))
                                    }
                                    className="h-11 rounded-2xl border border-slate-200 bg-slate-50 px-3"
                                />
                            </label>
                        ),
                    )}
                    {message && (
                        <p
                            role="alert"
                            className="rounded-2xl bg-red-50 p-3 text-sm font-bold text-red-700"
                        >
                            {message}
                        </p>
                    )}
                    <Button type="submit" disabled={busy}>
                        {busy
                            ? copy(lang, "جار الحفظ…", "Saving…")
                            : copy(lang, "حفظ التصنيف", "Save category")}
                    </Button>
                </form>
                <section className="rounded-3xl bg-white p-6">
                    <h2 className="text-xl font-extrabold">
                        {copy(lang, "التصنيفات المحفوظة", "Saved categories")}
                    </h2>
                    <div className="mt-5 grid gap-3">
                        {records.map((record) => (
                            <div
                                key={record.id}
                                className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="font-bold">
                                        {lang === "ar"
                                            ? record.nameAr
                                            : record.nameEn}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {record.key}
                                    </p>
                                </div>
                                <span
                                    className="rounded-full px-3 py-1 text-xs font-bold"
                                    style={{
                                        color: "#142036",
                                        backgroundColor:
                                            record.color === "teal"
                                                ? "#dff6f0"
                                                : "#fff5df",
                                    }}
                                >
                                    {record.color}
                                </span>
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void remove(record.id)}
                                    className="font-bold text-[#ad4044] dark:text-rose-300 hover:underline"
                                >
                                    {copy(lang, "حذف", "Delete")}
                                </button>
                            </div>
                        ))}
                        {!records.length && (
                            <p className="py-10 text-center text-sm text-slate-500">
                                {copy(
                                    lang,
                                    "لا توجد تصنيفات.",
                                    "No categories.",
                                )}
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
