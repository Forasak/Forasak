import type { Lang } from "../../types";

export function AnalyticsPanels({ lang, rows, feedback, published }: { lang: Lang; rows: any[]; feedback: number; published: number }) {
  const groups = ["Sessions", "Workshops", "Courses", "Articles", "Guides"].map((name) => ({ name, value: rows.filter((row) => row.type === name).length }));
  return <section className="mt-8 grid gap-5 xl:grid-cols-[1.3fr_.7fr]" aria-label={lang === "ar" ? "إحصاءات السجلات" : "Record statistics"}>
    <div className="admin-card rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">{lang === "ar" ? "المحتوى حسب النوع" : "Content by type"}</h2><div className="mt-5 grid gap-3">{groups.map((item) => <div key={item.name} className="grid grid-cols-[minmax(76px,100px)_minmax(0,1fr)_32px] items-center gap-3 text-sm"><span className="truncate">{item.name}</span><div className="h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-[var(--brand-turquoise)]" style={{ width: `${rows.length ? Math.max((item.value / rows.length) * 100, item.value ? 5 : 0) : 0}%` }} /></div><strong>{item.value}</strong></div>)}</div></div>
    <div className="admin-card rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">{lang === "ar" ? "الحالة" : "Lifecycle"}</h2><p className="mt-4 text-4xl font-extrabold text-[var(--brand-deep)]">{published}</p><p className="text-sm text-slate-500">{lang === "ar" ? "سجلات منشورة" : "published records"}</p><div className="mt-6 border-t border-slate-100 pt-4 text-sm text-slate-500">{lang === "ar" ? `ردود فعل مسجلة: ${feedback}` : `Recorded feedback: ${feedback}`}</div></div>
  </section>;
}
