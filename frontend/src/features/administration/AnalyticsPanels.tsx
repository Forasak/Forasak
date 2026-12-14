import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { categories, content, mockStore, news, stories, team } from "../../data";
import type { Lang } from "../../types";

export function AnalyticsPanels({ lang }: { lang: Lang }) {
  const categoryData = categories.map((category) => ({
    name: lang === "ar" ? category.ar : category.en,
    value: content.filter((item) => item.type === category.id && item.status === "published").length,
    color: category.color === "teal" ? "#32CBB8" : category.color === "yellow" ? "#F4AF42" : category.color === "coral" ? "#DD6367" : "#1B263B",
  }));
  const lifecycleData = [
    { name: lang === "ar" ? "منشور" : "Published", value: content.filter((item) => item.status === "published").length },
    { name: lang === "ar" ? "مسودة" : "Draft", value: content.filter((item) => item.status === "draft").length },
    { name: lang === "ar" ? "مؤرشف" : "Archived", value: content.filter((item) => item.status === "archived").length },
  ];
  const available = content.length + team.length + news.length + stories.length;
  return (
    <section className="mt-8 grid gap-5 xl:grid-cols-[1.3fr_.7fr]" aria-label={lang === "ar" ? "إحصاءات السجلات المتاحة" : "Available record statistics"}>
      <div className="rounded-3xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold">{lang === "ar" ? "المحتوى المنشور حسب النوع" : "Published content by type"}</h2>
            <p className="mt-1 text-sm text-slate-500">{lang === "ar" ? "محسوب من البيانات المحلية المتاحة" : "Calculated from the available local dataset"}</p>
          </div>
          <span className="rounded-full bg-[var(--surface-mint)] px-3 py-1 text-xs font-bold text-[var(--brand-deep)]">{available} {lang === "ar" ? "سجلات" : "records"}</span>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#e8eeee" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <Tooltip cursor={{ fill: "#f0fbf8" }} />
              <Bar dataKey="value" name={lang === "ar" ? "السجلات" : "Records"} radius={[8, 8, 0, 0]}>
                {categoryData.map((item) => <Cell key={item.name} fill={item.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-extrabold">{lang === "ar" ? "دورة حياة المحتوى" : "Content lifecycle"}</h2>
        <p className="mt-1 text-sm text-slate-500">{lang === "ar" ? "لا توجد زيارات أو نمو مختلق" : "No fabricated traffic or growth metrics"}</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={lifecycleData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={4}>
                {lifecycleData.map((item, index) => <Cell key={item.name} fill={["#32CBB8", "#F4AF42", "#DD6367"][index]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid gap-2 text-sm">
          {lifecycleData.map((item) => <div key={item.name} className="flex justify-between"><span>{item.name}</span><strong>{item.value}</strong></div>)}
          <div className="mt-2 border-t border-slate-100 pt-2 text-slate-500">{lang === "ar" ? `الردود المسجلة: ${mockStore.feedback.length}` : `Recorded feedback responses: ${mockStore.feedback.length}`}</div>
        </div>
      </div>
    </section>
  );
}
