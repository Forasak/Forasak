import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { apiServices, localizedApiError } from "../../services";
import type { Lang } from "../../types";
import { AdminHeader, StatCard } from "../../components";
import { AnalyticsPanels } from "./AnalyticsPanels";
import { MotionReveal } from "../motion/MotionReveal";

const copy = (lang: Lang, ar: string, en: string) => lang === "ar" ? ar : en;

export function AdminDashboardView({ lang }: { lang: Lang }) {
  const [stats, setStats] = useState({ content: 0, team: 0, subscribers: 0, feedback: 0 });
  const [recent, setRecent] = useState<any[]>([]);
  const [activity, setActivity] = useState<Array<{ id: string; actor: string; action: string; resourceType: string; createdAt: string }>>([]);
  const [error, setError] = useState("");
  const [published, setPublished] = useState(0);
  useEffect(() => { setError(""); void apiServices.adminDashboard().then((dashboard) => { setStats(dashboard.summary); setRecent(dashboard.content); setActivity(dashboard.activity); setPublished(dashboard.published); }).catch((reason) => setError(localizedApiError(reason, lang))); }, [lang]);
  return (
    <>
      <AdminHeader title={copy(lang, "لوحة الإدارة", "Administration dashboard")} />
      <p className="-mt-5 mb-8 text-sm font-bold text-[var(--brand-deep)]">{copy(lang, "بيانات محفوظة في قاعدة البيانات", "Data persisted in the database")}</p>
      {error && <p role="alert" className="mb-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700">{error}</p>}
      <MotionReveal>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label={copy(lang, "المحتوى", "Content records")} value={stats.content} tone="teal" />
          <StatCard label={copy(lang, "أعضاء الفريق", "Team records")} value={stats.team} tone="yellow" />
          <StatCard label={copy(lang, "المشتركون", "Subscribers")} value={stats.subscribers} tone="navy" />
          <StatCard label={copy(lang, "ردود الفعل", "Feedback responses")} value={stats.feedback} tone="coral" />
        </div>
      </MotionReveal>
      <AnalyticsPanels lang={lang} rows={recent} feedback={stats.feedback} published={published} />
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
        <div className="admin-card rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between"><h2 className="text-xl font-extrabold">{copy(lang, "أحدث المحتوى", "Recent content")}</h2><Link to={`/admin/content?lang=${lang}`} className="text-sm font-bold text-[var(--brand-deep)]">{copy(lang, "عرض الكل", "View all")}</Link></div>
          <div className="grid gap-3">
            {recent.slice(0, 4).map((item) => <div key={item.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3"><img src={item.image || "/media/guide.webp"} className="size-12 rounded-xl object-cover" alt={lang === "ar" ? item.titleAr : item.titleEn} /><div className="min-w-0 flex-1"><p className="truncate font-bold">{lang === "ar" ? item.titleAr : item.titleEn}</p><p className="text-xs text-slate-500">{item.type}</p></div><span className="rounded-full bg-[#e4faf5] px-2 py-1 text-xs font-bold text-[var(--brand-deep)]">{item.status}</span></div>)}
          </div>
        </div>
        <div className="rounded-3xl bg-[var(--brand-navy)] p-6 text-white shadow-sm"><ShieldCheck className="text-[var(--brand-turquoise)]" /><h2 className="mt-8 text-xl font-extrabold">{copy(lang, "حالة النظام", "System status")}</h2><p className="mt-3 leading-7 text-white/70">{copy(lang, "المحتوى والاشتراكات والتقييمات والاستفسارات تُقرأ من قاعدة البيانات عبر واجهات الإدارة المحمية.", "Content, subscriptions, feedback and inquiries are read from the database through protected administration APIs.")}</p></div>
      </div>
      <section className="admin-card mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-extrabold">{copy(lang, "آخر النشاط الإداري", "Recent administrative activity")}</h2>
        <div className="mt-4 grid gap-2">
          {activity.map((event) => <div key={event.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm"><span className="font-bold">{event.action} · {event.resourceType}</span><time className="text-slate-500" dateTime={event.createdAt}>{new Date(event.createdAt).toLocaleString(lang === "ar" ? "ar-EG" : "en-US")}</time></div>)}
          {!activity.length && <p className="py-5 text-sm text-slate-500">{copy(lang, "لا يوجد نشاط إداري بعد.", "No administrative activity yet.")}</p>}
        </div>
      </section>
    </>
  );
}
