import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AdminHeader, mediaSrc, pick } from "../../components";
import { apiServices, localizedApiError } from "../../services";
import type { Lang } from "../../types";

type ResourceType = "content" | "team" | "news" | "stories";
const copy = (lang: Lang, ar: string, en: string) => lang === "ar" ? ar : en;

export function AdminPreviewView({ type, id, lang }: { type: ResourceType; id: string; lang: Lang }) {
  const [record, setRecord] = useState<any>();
  const [error, setError] = useState("");
  useEffect(() => {
    void apiServices.adminGet(type, id).then(setRecord).catch((reason) => setError(localizedApiError(reason, lang)));
  }, [id, lang, type]);

  if (error) return <div><AdminHeader title={copy(lang, "المعاينة", "Preview")} /><p role="alert" className="rounded-2xl bg-red-50 p-4 font-bold text-red-700">{error}</p></div>;
  if (!record) return <div className="grid min-h-64 place-items-center text-sm font-bold text-slate-500">{copy(lang, "جار تحميل المعاينة…", "Loading preview…")}</div>;

  const isTeam = type === "team";
  const title = pick(isTeam ? [record.nameAr, record.nameEn] : [record.titleAr, record.titleEn], lang);
  const summary = pick([record.summaryAr, record.summaryEn], lang);
  const body = pick([record.bodyAr, record.bodyEn], lang);
  const image = record.image ?? record.imageUrl ?? record.coverMediaUrl;
  return <div>
    <AdminHeader title={`${copy(lang, "معاينة المسودة", "Draft preview")}: ${title}`} />
    <div className="mb-5 flex flex-wrap gap-3">
      <Link to={`/admin/${type}/${id}?lang=${lang}`} className="inline-flex min-h-11 items-center rounded-2xl border border-slate-200 px-4 font-bold">{copy(lang, "العودة للمحرر", "Back to editor")}</Link>
      <span className="inline-flex min-h-11 items-center rounded-2xl bg-[#fff5df] px-4 text-sm font-bold text-[#9a650b]">{copy(lang, "هذه المعاينة محمية ولا تظهر للزوار", "Protected preview · not public")}</span>
    </div>
    <article dir={lang === "ar" ? "rtl" : "ltr"} className="overflow-hidden rounded-3xl bg-white shadow-sm">
      {image && <img src={mediaSrc(image, "bridge.webp")} alt={title} className="aspect-[2.2] w-full object-cover" />}
      <div className="mx-auto max-w-3xl p-6 sm:p-10">
        <p className="text-sm font-extrabold uppercase tracking-[.18em] text-[var(--brand-deep)]">{record.status ?? "Draft"}</p>
        <h1 className="mt-4 text-4xl font-extrabold leading-tight">{title}</h1>
        <p className="mt-5 text-lg leading-8 text-[var(--ink-muted)]">{summary}</p>
        <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-slate-700">{body}</div>
      </div>
    </article>
  </div>;
}
