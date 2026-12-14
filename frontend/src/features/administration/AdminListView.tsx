import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { apiServices } from "../../services";
import { AdminHeader } from "../../components";
import { DataTable } from "./DataTable";
import type { Lang } from "../../types";

type AdminRow = { id: string; title: string; meta: string; status: string };
const titles: Record<string, string> = { team: "Team directory", content: "Content hub", news: "News", stories: "Stories", subscribers: "Subscribers", feedback: "Feedback", inquiries: "Inquiries" };
export function AdminListView({ type, lang }: { type: string; lang: Lang }) {
  const [records, setRecords] = useState<any[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { setError(""); void apiServices.adminList(type).then(setRecords).catch((reason) => setError(reason instanceof Error ? reason.message : "Unable to load records.")); }, [type]);
  const rows = useMemo<AdminRow[]>(() => records.map((row) => ({ id: row.id, title: lang === "ar" ? row.titleAr ?? row.nameAr ?? row.email ?? row.kind : row.titleEn ?? row.nameEn ?? row.email ?? row.kind, meta: row.type ?? row.roleEn ?? row.subject ?? row.comment ?? row.consentedAt?.slice(0, 10) ?? "", status: row.status ?? "received" })), [lang, records]);
  const columns: ColumnDef<AdminRow, unknown>[] = [{ accessorKey: "title", header: "Title", enableSorting: true }, { accessorKey: "meta", header: "Details", enableSorting: true }, { accessorKey: "status", header: "Status" }, { id: "actions", header: "Actions", cell: ({ row }) => <Link className="font-bold text-[var(--brand-deep)] hover:underline" to={`/admin/${type}/${row.original.id}?lang=${lang}`}>Open</Link> }];
  return <><div className="mb-8 flex items-end justify-between gap-4"><AdminHeader title={titles[type] ?? "Administration"} /><Link to={`/admin/${type}/new?lang=${lang}`} className="mb-1 inline-flex min-h-12 items-center rounded-2xl bg-[var(--brand-turquoise)] px-5 font-bold text-[var(--brand-navy)]">+ Add new</Link></div>{error ? <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700">{error}</p> : <DataTable data={rows} columns={columns} searchPlaceholder="Search records" emptyLabel="No records found" />}</>;
}
