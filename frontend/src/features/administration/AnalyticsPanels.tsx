import type { Lang } from "../../types";
import type { apiServices } from "../../services";
import { label } from "./labels";
type Dashboard = Awaited<ReturnType<typeof apiServices.adminDashboard>>;

export function AnalyticsPanels({
    lang,
    data,
}: {
    lang: Lang;
    data: Dashboard;
}) {
    const ar = lang === "ar";
    const {
        published,
        archived,
        summary: { content: total },
    } = data;
    const draft = Math.max(0, total - published - archived);
    const share = (n: number) => (100 * n) / Math.max(total, 1);
    const kinds = ["Sessions", "Workshops", "Courses", "Articles", "Guides"];
    const values = kinds.map(
        (k) =>
            data.byType.find((x) => x.type.toLowerCase() === k.toLowerCase())
                ?.count ?? 0,
    );
    return (
        <div className="analytics">
            <section className="panel">
                <h2>{ar ? "توزيع المحتوى" : "Content by type"}</h2>
                <div className="bars">
                    {kinds.map((kind, i) => (
                        <div key={kind}>
                            <span>{label(kind, lang)}</span>
                            <div>
                                <i style={{ width: share(values[i]) + "%" }} />
                            </div>
                            <b>{values[i]}</b>
                        </div>
                    ))}
                </div>
            </section>
            <section className="panel">
                <h2>{ar ? "حالة النشر" : "Publication status"}</h2>
                <div className="publication">
                    <div
                        className="ring"
                        style={{
                            background: total
                                ? `conic-gradient(#15b7a4 ${share(published)}%,#f4af42 0 ${share(published + draft)}%,var(--track) 0)`
                                : "var(--track)",
                        }}
                    >
                        <div>
                            <strong>{total}</strong>
                            <small>
                                {ar ? "إجمالي السجلات" : "Total records"}
                            </small>
                        </div>
                    </div>
                    <div className="legend">
                        {["Published", "Draft", "Archived"].map((key, i) => (
                            <p key={key}>
                                <i />
                                {label(key, lang)}
                                <b>{[published, draft, archived][i]}</b>
                            </p>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
