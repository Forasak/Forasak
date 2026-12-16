import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AdminHeader, Button } from "../../components";
import { apiServices, localizedApiError } from "../../services";
import type { Lang } from "../../types";

type ResourceType = "content" | "team" | "news" | "stories";
type Status = "Draft" | "Published" | "Archived";
type FormState = Record<string, string | Status>;
const copy = (lang: Lang, ar: string, en: string) => lang === "ar" ? ar : en;

const defaults: Record<ResourceType, FormState> = {
  content: { slug: "", type: "Sessions", titleAr: "", titleEn: "", summaryAr: "", summaryEn: "", bodyAr: "", bodyEn: "", outcomes: "", image: "", resourceUrl: "", date: "", durationMinutes: "", categoryId: "", status: "Published" },
  team: { slug: "", displayOrder: "0", nameAr: "", nameEn: "", roleAr: "", roleEn: "", summaryAr: "", summaryEn: "", bodyAr: "", bodyEn: "", quoteAr: "", quoteEn: "", image: "", professionalLinks: "", status: "Published" },
  news: { slug: "", titleAr: "", titleEn: "", summaryAr: "", summaryEn: "", bodyAr: "", bodyEn: "", type: "announcement", image: "", externalUrl: "", date: "", status: "Published" },
  stories: { slug: "", titleAr: "", titleEn: "", summaryAr: "", summaryEn: "", bodyAr: "", bodyEn: "", image: "", externalUrl: "", consentReference: "", status: "Published" },
};

const fields: Record<ResourceType, Array<{ key: string; ar: string; en: string; area?: "textarea" }>> = {
  content: [
    { key: "titleAr", ar: "العنوان بالعربية", en: "Arabic title" }, { key: "titleEn", ar: "العنوان بالإنجليزية", en: "English title" },
    { key: "summaryAr", ar: "الملخص بالعربية", en: "Arabic summary", area: "textarea" }, { key: "summaryEn", ar: "الملخص بالإنجليزية", en: "English summary", area: "textarea" },
    { key: "bodyAr", ar: "النص بالعربية", en: "Arabic body", area: "textarea" }, { key: "bodyEn", ar: "النص بالإنجليزية", en: "English body", area: "textarea" },
    { key: "outcomes", ar: "المخرجات، كل عنصر في سطر", en: "Outcomes, one per line", area: "textarea" },
  ],
  team: [
    { key: "nameAr", ar: "الاسم بالعربية", en: "Arabic name" }, { key: "nameEn", ar: "الاسم بالإنجليزية", en: "English name" },
    { key: "roleAr", ar: "الدور بالعربية", en: "Arabic role" }, { key: "roleEn", ar: "الدور بالإنجليزية", en: "English role" },
    { key: "summaryAr", ar: "النبذة بالعربية", en: "Arabic summary", area: "textarea" }, { key: "summaryEn", ar: "النبذة بالإنجليزية", en: "English summary", area: "textarea" },
    { key: "bodyAr", ar: "السيرة بالعربية", en: "Arabic biography", area: "textarea" }, { key: "bodyEn", ar: "السيرة بالإنجليزية", en: "English biography", area: "textarea" },
    { key: "quoteAr", ar: "الاقتباس بالعربية", en: "Arabic quote", area: "textarea" }, { key: "quoteEn", ar: "الاقتباس بالإنجليزية", en: "English quote", area: "textarea" },
    { key: "professionalLinks", ar: "الروابط المهنية، كل رابط في سطر", en: "Professional links, one per line", area: "textarea" },
  ],
  news: [
    { key: "titleAr", ar: "العنوان بالعربية", en: "Arabic title" }, { key: "titleEn", ar: "العنوان بالإنجليزية", en: "English title" },
    { key: "summaryAr", ar: "الملخص بالعربية", en: "Arabic summary", area: "textarea" }, { key: "summaryEn", ar: "الملخص بالإنجليزية", en: "English summary", area: "textarea" },
    { key: "bodyAr", ar: "النص بالعربية", en: "Arabic body", area: "textarea" }, { key: "bodyEn", ar: "النص بالإنجليزية", en: "English body", area: "textarea" },
  ],
  stories: [
    { key: "titleAr", ar: "العنوان بالعربية", en: "Arabic title" }, { key: "titleEn", ar: "العنوان بالإنجليزية", en: "English title" },
    { key: "summaryAr", ar: "الملخص بالعربية", en: "Arabic summary", area: "textarea" }, { key: "summaryEn", ar: "الملخص بالإنجليزية", en: "English summary", area: "textarea" },
    { key: "bodyAr", ar: "النص بالعربية", en: "Arabic body", area: "textarea" }, { key: "bodyEn", ar: "النص بالإنجليزية", en: "English body", area: "textarea" },
  ],
};

function toForm(type: ResourceType, value: any): FormState {
  const next = { ...defaults[type] };
  for (const key of Object.keys(next)) {
    const source = key === "image" ? value.image ?? value.imageUrl ?? value.coverMediaUrl : key === "date" ? value.date ?? value.eventDate : key === "outcomes" ? value.outcomes ?? value.outcomesJson : key === "professionalLinks" ? value.professionalLinks ?? value.professionalLinksJson : value[key];
    if (source !== undefined && source !== null) next[key] = String(source).slice(0, key === "date" ? 10 : undefined);
  }
  if (type === "content" && Array.isArray(value.outcomes)) next.outcomes = value.outcomes.join("\n");
  if (type === "team" && Array.isArray(value.professionalLinks)) next.professionalLinks = value.professionalLinks.join("\n");
  if (type === "content" && typeof value.outcomesJson === "string") next.outcomes = JSON.parse(value.outcomesJson).join("\n");
  if (type === "team" && typeof value.professionalLinksJson === "string") next.professionalLinks = JSON.parse(value.professionalLinksJson).join("\n");
  return next;
}

function toPayload(type: ResourceType, form: FormState) {
  const value = (key: string) => String(form[key] ?? "").trim();
  if (type === "content") return { slug: value("slug"), type: value("type"), titleAr: value("titleAr"), titleEn: value("titleEn"), summaryAr: value("summaryAr"), summaryEn: value("summaryEn"), bodyAr: value("bodyAr"), bodyEn: value("bodyEn"), outcomes: value("outcomes").split("\n").map((x) => x.trim()).filter(Boolean), image: value("image") || null, resourceUrl: value("resourceUrl") || null, date: value("date") || null, durationMinutes: value("durationMinutes") ? Number(value("durationMinutes")) : null, categoryId: value("categoryId") || null, status: value("status") };
  if (type === "team") return { slug: value("slug"), displayOrder: Number(value("displayOrder") || 0), nameAr: value("nameAr"), nameEn: value("nameEn"), roleAr: value("roleAr"), roleEn: value("roleEn"), summaryAr: value("summaryAr"), summaryEn: value("summaryEn"), bodyAr: value("bodyAr"), bodyEn: value("bodyEn"), quoteAr: value("quoteAr") || null, quoteEn: value("quoteEn") || null, image: value("image") || null, professionalLinks: value("professionalLinks").split("\n").map((x) => x.trim()).filter(Boolean), status: value("status") };
  if (type === "news") return { slug: value("slug"), titleAr: value("titleAr"), titleEn: value("titleEn"), summaryAr: value("summaryAr"), summaryEn: value("summaryEn"), bodyAr: value("bodyAr"), bodyEn: value("bodyEn"), type: value("type"), image: value("image") || null, externalUrl: value("externalUrl") || null, date: value("date") || null, status: value("status") };
  return { slug: value("slug"), titleAr: value("titleAr"), titleEn: value("titleEn"), summaryAr: value("summaryAr"), summaryEn: value("summaryEn"), bodyAr: value("bodyAr"), bodyEn: value("bodyEn"), image: value("image") || null, externalUrl: value("externalUrl") || null, consentReference: value("consentReference") || null, status: value("status") };
}

export function AdminEditorView({ type, id, lang }: { type: ResourceType; id?: string; lang: Lang }) {
  const navigate = useNavigate();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(defaults[type]);
  const [busy, setBusy] = useState(Boolean(id));
  const [imageUploadBusy, setImageUploadBusy] = useState(false);
  const [imageUploadProgress, setImageUploadProgress] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [mediaAssets, setMediaAssets] = useState<any[]>([]);
  const heading = id ? copy(lang, "تعديل السجل", "Edit record") : copy(lang, "إضافة سجل", "Add record");
  const resourceLabel = useMemo(() => ({ content: copy(lang, "المحتوى", "content"), team: copy(lang, "عضو الفريق", "team member"), news: copy(lang, "خبر", "news item"), stories: copy(lang, "قصة", "story") }[type]), [lang, type]);

  useEffect(() => {
    if (!id) return;
    setBusy(true);
    void apiServices.adminGet(type, id).then((value) => setForm(toForm(type, value))).catch((error) => setMessage(localizedApiError(error, lang))).finally(() => setBusy(false));
  }, [id, lang, type]);

  useEffect(() => {
    void apiServices.adminSearchMedia().then(setMediaAssets).catch(() => setMediaAssets([]));
  }, []);

  const set = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const normalizeUrlInput = (value: string) => value.trim().replace(/\s+/g, "");
  const uploadImage = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setMessage(copy(lang, "اختر صورة بصيغة JPEG أو PNG أو WebP.", "Choose a JPEG, PNG, or WebP image."));
      return;
    }
    setImageUploadBusy(true); setImageUploadProgress(0); setMessage("");
    try {
      const altAr = String(form.nameAr ?? form.titleAr ?? "صورة فرصك").trim() || "صورة فرصك";
      const altEn = String(form.nameEn ?? form.titleEn ?? "Forasak image").trim() || "Forasak image";
      const uploaded = await apiServices.adminUploadMedia(file, altAr, altEn, setImageUploadProgress);
      const url = String(uploaded?.url ?? uploaded?.storagePath ?? "").trim();
      if (!url) throw new Error("The uploaded image did not return a usable URL.");
      set("image", url);
      setMediaAssets(await apiServices.adminSearchMedia());
      setMessage(copy(lang, "تم رفع الصورة وربطها بالسجل. اضغط حفظ السجل لإتمام الحفظ.", "The image was uploaded and linked. Save the record to persist the change."));
    } catch (error) {
      setMessage(localizedApiError(error, lang));
    } finally {
      setImageUploadBusy(false); setImageUploadProgress(null);
    }
  };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const payload = toPayload(type, form);
      if (id) await apiServices.adminUpdate(type, id, payload); else await apiServices.adminCreate(type, payload);
      navigate(`/admin/${type}?lang=${lang}`);
    } catch (error) { setMessage(localizedApiError(error, lang)); } finally { setBusy(false); }
  };
  const archive = async () => {
    if (!id || !window.confirm(copy(lang, "هل تريد أرشفة هذا السجل؟", "Archive this record?"))) return;
    setBusy(true); try { await apiServices.adminArchive(type, id); navigate(`/admin/${type}?lang=${lang}`); } catch (error) { setMessage(localizedApiError(error, lang)); } finally { setBusy(false); }
  };
  const publish = async () => {
    if (!id) return;
    setBusy(true); setMessage("");
    try { await apiServices.adminPublish(type, id); navigate(`/admin/${type}?lang=${lang}`); } catch (error) { setMessage(localizedApiError(error, lang)); } finally { setBusy(false); }
  };
  const unpublish = async () => {
    if (!id) return;
    setBusy(true); setMessage("");
    try { await apiServices.adminUnpublish(type, id); navigate(`/admin/${type}?lang=${lang}`); } catch (error) { setMessage(localizedApiError(error, lang)); } finally { setBusy(false); }
  };
  if (busy && id && !form.slug) return <div className="grid min-h-64 place-items-center text-sm font-bold text-slate-500">{copy(lang, "جار التحميل…", "Loading…")}</div>;
  return <div><AdminHeader title={`${heading}: ${resourceLabel}`} /><form onSubmit={submit} className="admin-editor-form grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,320px)]">
    <div className="admin-editor-fields grid min-w-0 gap-4 rounded-3xl bg-white p-6">
      <label className="grid gap-2 text-sm font-bold">Slug <span className="text-xs font-normal text-slate-500">{copy(lang, "اختياري — سيُولّد تلقائيًا من الاسم أو العنوان.", "Optional — generated automatically from the name or title.")}</span><input value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="auto-generated-slug" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 font-mono" /></label>
      {type === "content" && <><label className="grid gap-2 text-sm font-bold">{copy(lang, "نوع المحتوى", "Content type")}<select value={form.type} onChange={(e) => set("type", e.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-3"><option>Sessions</option><option>Workshops</option><option>Courses</option><option>Articles</option><option>Guides</option></select></label><label className="grid gap-2 text-sm font-bold">Category ID<input value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 font-mono" /></label></>}
      {type === "team" && <label className="grid gap-2 text-sm font-bold">{copy(lang, "ترتيب الظهور", "Display order")}<input type="number" min="0" max="100000" value={form.displayOrder} onChange={(e) => set("displayOrder", e.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4" /></label>}
      {type === "news" && <label className="grid gap-2 text-sm font-bold">{copy(lang, "نوع الخبر", "News type")}<input value={form.type} onChange={(e) => set("type", e.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4" /></label>}
      {fields[type].map((field) => { const required = field.key.includes("title") || field.key.includes("name") || field.key.includes("role"); return <label key={field.key} className="grid gap-2 text-sm font-bold">{lang === "ar" ? field.ar : field.en}{required && <span className="text-xs font-normal text-rose-600">{copy(lang, "مطلوب", "Required")}</span>}{field.area ? <textarea required={required} value={form[field.key]} onChange={(e) => set(field.key, e.target.value)} rows={field.key.includes("body") ? 7 : 4} className="rounded-2xl border border-slate-200 bg-slate-50 p-4" /> : <input required={required} value={form[field.key]} onChange={(e) => set(field.key, e.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4" />}</label>; })}
    </div>
    <aside className="admin-editor-panel grid min-w-0 w-full content-start gap-4 overflow-hidden rounded-3xl bg-[var(--brand-navy)] p-6 text-white lg:sticky lg:top-24"><label className="grid min-w-0 gap-2 text-sm font-bold">{copy(lang, "الحالة", "Status")}<select value={form.status} onChange={(e) => set("status", e.target.value)} className="h-12 min-w-0 w-full rounded-2xl bg-white/10 px-3 text-white"><option className="text-black">Draft</option><option className="text-black">Published</option><option className="text-black">Archived</option></select></label><div className="grid min-w-0 gap-2"><label htmlFor="admin-image-url" className="text-sm font-bold">{copy(lang, "رابط الصورة", "Image URL")}</label><input id="admin-image-url" value={form.image} onChange={(e) => set("image", e.target.value)} onBlur={() => set("image", normalizeUrlInput(String(form.image ?? "")))} className="h-12 min-w-0 w-full rounded-2xl bg-white/10 px-3" /><input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { const selected = event.target.files?.[0]; event.currentTarget.value = ""; if (selected) void uploadImage(selected); }} /><Button type="button" disabled={busy || imageUploadBusy} onClick={() => imageInputRef.current?.click()} variant="outline" className="w-full min-w-0 border-white/30 text-white">{imageUploadBusy ? `${copy(lang, "جار رفع الصورة", "Uploading image")} ${imageUploadProgress ?? 0}%` : copy(lang, "رفع صورة من الجهاز", "Upload from device")}</Button><p className="text-xs leading-5 text-white/60">{copy(lang, "يمكنك لصق رابط صورة صحيح أو اختيار صورة من جهازك. بعد الرفع اضغط حفظ السجل.", "Paste a valid image URL or choose an image from your device. Save the record after uploading.")}</p></div>{mediaAssets.length > 0 && <label className="grid min-w-0 gap-2 text-sm font-bold">{copy(lang, "اختيار ملف محفوظ", "Select saved asset")}<select value={form.image} onChange={(e) => set("image", e.target.value)} className="h-12 min-w-0 w-full rounded-2xl bg-white/10 px-3"><option value="">{copy(lang, "اختر ملفًا", "Choose an asset")}</option>{mediaAssets.filter((asset) => asset.contentType?.startsWith("image/")).map((asset) => <option key={asset.id} value={asset.url}>{asset.fileName}</option>)}</select></label>}{(type === "content" || type === "news" || type === "stories") && <label className="grid min-w-0 gap-2 text-sm font-bold">{copy(lang, "الرابط الخارجي", "External/resource URL")}<input value={form.resourceUrl ?? form.externalUrl} onChange={(e) => set(type === "content" ? "resourceUrl" : "externalUrl", e.target.value)} onBlur={(e) => set(type === "content" ? "resourceUrl" : "externalUrl", normalizeUrlInput(e.target.value))} className="h-12 min-w-0 w-full rounded-2xl bg-white/10 px-3" /></label>}{(type === "content" || type === "news") && <label className="grid min-w-0 gap-2 text-sm font-bold">{copy(lang, "التاريخ", "Date")}<input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} className="h-12 min-w-0 w-full rounded-2xl bg-white/10 px-3 text-white" /></label>}{message && <p role="alert" className="rounded-2xl bg-red-400/20 p-3 text-sm font-bold">{message}</p>}<Button type="submit" disabled={busy || imageUploadBusy} className="w-full min-w-0 bg-[var(--brand-turquoise)] text-[var(--brand-navy)]">{busy ? copy(lang, "جار الحفظ…", "Saving…") : copy(lang, "حفظ السجل", "Save record")}</Button>{id && <Button type="button" disabled={busy || imageUploadBusy} onClick={() => void archive()} variant="outline" className="w-full min-w-0 border-white/30 text-white">{copy(lang, "أرشفة", "Archive")}</Button>}
    {id && <div className="grid gap-2 sm:grid-cols-2"><Button type="button" disabled={busy} onClick={() => void publish()} className="w-full bg-emerald-400 text-[var(--brand-navy)]">{copy(lang, "نشر", "Publish")}</Button><Button type="button" disabled={busy} onClick={() => void unpublish()} variant="outline" className="w-full border-white/30 text-white">{copy(lang, "إلغاء النشر", "Unpublish")}</Button></div>}{id && <Link to={`/admin/${type}/${id}/preview?lang=${lang}`} className="inline-flex min-h-11 items-center justify-center rounded-2xl border border-white/30 px-4 text-sm font-bold">{copy(lang, "معاينة المسودة", "Preview draft")}</Link>}</aside>
  </form></div>;
}
