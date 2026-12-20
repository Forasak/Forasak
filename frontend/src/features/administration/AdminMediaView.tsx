import { useEffect, useState } from "react";
import { apiServices, localizedApiError } from "../../services";
import { AdminHeader, Button } from "../../components";
import type { Lang } from "../../types";

const copy = (lang: Lang, ar: string, en: string) => (lang === "ar" ? ar : en);

export function AdminMediaView({ lang }: { lang: Lang }) {
    const [records, setRecords] = useState<any[]>([]);
    const [file, setFile] = useState<File>();
    const [altAr, setAltAr] = useState("");
    const [altEn, setAltEn] = useState("");
    const [query, setQuery] = useState("");
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState<number | null>(null);
    const [message, setMessage] = useState("");
    const refresh = () =>
        void apiServices
            .adminSearchMedia(query)
            .then(setRecords)
            .catch((error) => setMessage(localizedApiError(error, lang)));
    useEffect(() => {
        let current = true;
        const timer = setTimeout(() => {
            void apiServices
                .adminSearchMedia(query)
                .then((data) => {
                    if (current) setRecords(data);
                })
                .catch((error) => {
                    if (current) setMessage(localizedApiError(error, lang));
                });
        }, 200);
        return () => {
            current = false;
            clearTimeout(timer);
        };
    }, [lang, query]);
    const upload = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const target = event.currentTarget;
        if (!file)
            return setMessage(
                copy(lang, "اختر ملفًا أولًا.", "Choose a file first."),
            );
        setBusy(true);
        setProgress(0);
        setMessage("");
        try {
            await apiServices.adminUploadMedia(file, altAr, altEn, setProgress);
            target.reset();
            setFile(undefined);
            setAltAr("");
            setAltEn("");
            refresh();
            setMessage(
                copy(
                    lang,
                    "تم رفع الملف وحفظ بياناته.",
                    "The file was uploaded and its metadata was saved.",
                ),
            );
        } catch (error) {
            setMessage(localizedApiError(error, lang));
        } finally {
            setBusy(false);
            setProgress(null);
        }
    };
    const remove = async (id: string) => {
        if (
            !window.confirm(
                copy(lang, "هل تريد حذف هذا الملف؟", "Delete this asset?"),
            )
        )
            return;
        setBusy(true);
        setMessage("");
        try {
            await apiServices.adminDeleteMedia(id);
            refresh();
            setMessage(copy(lang, "تم حذف الملف.", "The asset was deleted."));
        } catch (error) {
            setMessage(localizedApiError(error, lang));
        } finally {
            setBusy(false);
        }
    };
    return (
        <div>
            <AdminHeader title={copy(lang, "مكتبة الوسائط", "Media library")} />
            <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
                <form
                    onSubmit={upload}
                    className="h-fit grid gap-4 rounded-3xl bg-[var(--brand-navy)] p-6 text-white"
                >
                    <h2 className="text-xl font-extrabold">
                        {copy(lang, "رفع ملف", "Upload asset")}
                    </h2>
                    <p className="text-sm leading-6 text-white/70">
                        {copy(
                            lang,
                            "JPEG وPNG وWebP حتى 5MB، وPDF حتى 20MB.",
                            "JPEG, PNG and WebP up to 5 MB; PDF up to 20 MB.",
                        )}
                    </p>
                    <label className="grid gap-2 text-sm font-bold">
                        {copy(lang, "الملف", "File")}
                        <input
                            required
                            type="file"
                            accept="image/jpeg,image/png,image/webp,application/pdf"
                            onChange={(event) =>
                                setFile(event.target.files?.[0])
                            }
                            className="rounded-2xl bg-white/10 p-3 text-sm"
                        />
                    </label>
                    <label className="grid gap-2 text-sm font-bold">
                        {copy(lang, "النص البديل بالعربية", "Arabic alt text")}
                        <input
                            required
                            value={altAr}
                            onChange={(event) => setAltAr(event.target.value)}
                            className="h-11 rounded-2xl bg-white/10 px-3"
                        />
                    </label>
                    <label className="grid gap-2 text-sm font-bold">
                        {copy(
                            lang,
                            "النص البديل بالإنجليزية",
                            "English alt text",
                        )}
                        <input
                            required
                            value={altEn}
                            onChange={(event) => setAltEn(event.target.value)}
                            className="h-11 rounded-2xl bg-white/10 px-3"
                        />
                    </label>
                    {progress !== null && (
                        <div
                            className="grid gap-2 text-xs font-bold"
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={progress}
                        >
                            <div className="flex justify-between">
                                <span>{copy(lang, "التقدم", "Progress")}</span>
                                <span>{progress}%</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-white/15">
                                <div
                                    className="h-full bg-[var(--brand-turquoise)] transition-[width]"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    )}
                    {message && (
                        <p
                            role="status"
                            className="rounded-2xl bg-white/10 p-3 text-sm leading-6"
                        >
                            {message}
                        </p>
                    )}
                    <Button
                        type="submit"
                        disabled={busy}
                        className="bg-[var(--brand-turquoise)] text-[var(--brand-navy)]"
                    >
                        {busy
                            ? copy(lang, "جار الرفع…", "Uploading…")
                            : copy(lang, "رفع الملف", "Upload asset")}
                    </Button>
                </form>
                <section className="rounded-3xl bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-xl font-extrabold">
                            {copy(lang, "الملفات المحفوظة", "Saved assets")}
                        </h2>
                        <label className="sr-only" htmlFor="media-search">
                            {copy(lang, "البحث في الوسائط", "Search media")}
                        </label>
                        <input
                            id="media-search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder={copy(lang, "بحث", "Search")}
                            className="h-11 min-w-48 rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm"
                        />
                    </div>
                    <div className="mt-5 grid gap-3">
                        {records.map((record) => (
                            <article
                                key={record.id}
                                className="flex flex-wrap items-center gap-4 rounded-2xl bg-slate-50 p-4"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-bold">
                                        {record.fileName}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {record.contentType} ·{" "}
                                        {Math.ceil(record.sizeBytes / 1024)} KB
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {lang === "ar"
                                            ? record.altAr
                                            : record.altEn}
                                    </p>
                                </div>
                                <a
                                    href={record.url ?? record.storagePath}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-bold text-[var(--brand-deep)] hover:underline"
                                >
                                    {copy(lang, "فتح", "Open")}
                                </a>
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void remove(record.id)}
                                    className="font-bold text-[#ad4044] hover:underline"
                                >
                                    {copy(lang, "حذف", "Delete")}
                                </button>
                            </article>
                        ))}
                        {!records.length && (
                            <p className="py-10 text-center text-sm text-slate-500">
                                {copy(
                                    lang,
                                    "لا توجد ملفات محفوظة.",
                                    "No saved assets.",
                                )}
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
