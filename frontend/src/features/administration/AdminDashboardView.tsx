import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { apiServices } from "../../services";
import type { Lang } from "../../types";
import { AdminHeader, StatCard, pick } from "../../components";
import { AnalyticsPanels } from "./AnalyticsPanels";
import { MotionReveal } from "../motion/MotionReveal";

const copy = (lang: Lang, ar: string, en: string) => lang === "ar" ? ar : en;

export function AdminDashboardView({ lang }: { lang: Lang }) {
  const [stats, setStats] = useState({ content: 0, team: 0, subscribers: 0, feedback: 0 });
  const [recent, setRecent] = useState<any[]>([]);
  useEffect(() => { void apiServices.adminSummary().then(setStats); void apiServices.adminList("content").then(setRecent); }, []);
  return (
    <>
      <AdminHeader title={copy(lang, "لوحة الإدارة", "Administration dashboard")} />
      <p className="-mt-5 mb-8 text-sm font-bold text-[var(--brand-deep)]">{copy(lang, "بيانات محفوظة في قاعدة البيانات", "Data persisted in the database")}</p>
      <MotionReveal>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label={copy(lang, "المحتوى", "Content records")} value={stats.content} tone="teal" />
          <StatCard label={copy(lang, "أعضاء الفريق", "Team records")} value={stats.team} tone="yellow" />
          <StatCard label={copy(lang, "المشتركون", "Subscribers")} value={stats.subscribers} tone="navy" />
          <StatCard label={copy(lang, "ردود الفعل", "Feedback responses")} value={stats.feedback} tone="coral" />
        </div>
      </MotionReveal>
      <AnalyticsPanels lang={lang} />
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
        <div className="rounded-3xl bg-white p-6">
          <div className="mb-6 flex items-center justify-between"><h2 className="text-xl font-extrabold">{copy(lang, "أحدث المحتوى", "Recent content")}</h2><Link to={`/admin/content?lang=${lang}`} className="text-sm font-bold text-[var(--brand-deep)]">{copy(lang, "عرض الكل", "View all")}</Link></div>
          <div className="grid gap-3">
            {recent.slice(0, 4).map((item) => <div key={item.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3"><img src="/media/guide.webp" className="size-12 rounded-xl object-cover" alt={lang === "ar" ? item.titleAr : item.titleEn} /><div className="min-w-0 flex-1"><p className="truncate font-bold">{lang === "ar" ? item.titleAr : item.titleEn}</p><p className="text-xs text-slate-500">{item.type}</p></div><span className="rounded-full bg-[#e4faf5] px-2 py-1 text-xs font-bold text-[var(--brand-deep)]">{item.status}</span></div>)}
          </div>
        </div>
        <div className="rounded-3xl bg-[var(--brand-navy)] p-6 text-white"><ShieldCheck className="text-[var(--brand-turquoise)]" /><h2 className="mt-8 text-xl font-extrabold">{copy(lang, "حدود البيئة الحالية", "Current environment boundary")}</h2><p className="mt-3 leading-7 text-white/70">{copy(lang, "إعدادات المظهر متصلة بواجهة التطوير. المحتوى والاشتراكات والتعليقات بيانات محلية إلى أن تتوفر قاعدة البيانات والهوية والإرسال الفعلي.", "Appearance settings use the development API. Content, subscribers and feedback remain local data until database, identity and delivery services are provisioned.")}</p></div>
      </div>
    </>
  );
}
