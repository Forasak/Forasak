import { Link } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { content, mockStore, news, stories, team } from "../../data";
import { AdminHeader } from "../../components";
import { DataTable } from "./DataTable";
import type { Lang } from "../../types";
import { pick } from "../../components";

type AdminRow = { id: string; title: string; meta: string; status: string };
const titles: Record<string, string> = { team: "Team directory", content: "Content hub", news: "News", stories: "Stories", subscribers: "Subscribers", feedback: "Feedback", inquiries: "Inquiries" };

export function AdminListView({ type, lang }: { type: string; lang: Lang }) {
  const map: Record<string, AdminRow[]> = {
    team: team.map((m) => ({ id: m.id, title: pick(m.title, lang), meta: pick(m.role, lang), status: m.status })),
    content: content.map((m) => ({ id: m.id, title: pick(m.title, lang), meta: m.type, status: m.status })),
    news: news.map((m) => ({ id: m.id, title: pick(m.title, lang), meta: m.type, status: m.status })),
    stories: stories.map((m) => ({ id: m.id, title: pick(m.title, lang), meta: m.type, status: m.status })),
    subscribers: mockStore.subscribers.map((m, index) => ({ id: `${m.email}-${index}`, title: m.email, meta: m.consentAt.slice(0, 10), status: m.status })),
    feedback: mockStore.feedback.map((m) => ({ id: m.id, title: `${m.rating} / 5`, meta: m.comment ?? "Anonymous rating", status: "received" })),
    inquiries: mockStore.inquiries.map((m) => ({ id: m.id, title: m.kind, meta: m.message, status: m.status })),
  };
  const currentRows = map[type] ?? map.content;
  const columns: ColumnDef<AdminRow, unknown>[] = [
    { accessorKey: "title", header: "Title", enableSorting: true },
    { accessorKey: "meta", header: "Category", enableSorting: true },
    { accessorKey: "status", header: "Status", cell: ({ getValue }) => <span className="rounded-full bg-[#e4faf5] px-3 py-1 text-xs font-bold text-[var(--brand-deep)]">{String(getValue())}</span> },
    { id: "actions", header: "Actions", cell: ({ row }) => <Link className="font-bold text-[var(--brand-deep)] hover:underline" to={`/admin/${type}/${row.original.id}?lang=${lang}`}>Open</Link> },
  ];
  return <>
    <div className="mb-8 flex items-end justify-between gap-4"><AdminHeader title={titles[type] ?? titles.content} /><Link to={`/admin/${type}/new?lang=${lang}`} className="mb-1 inline-flex min-h-12 items-center rounded-2xl bg-[var(--brand-turquoise)] px-5 font-bold text-[var(--brand-navy)]">+ Add new</Link></div>
    <DataTable data={currentRows} columns={columns} searchPlaceholder="Search records" emptyLabel="No records found" />
  </>;
}
