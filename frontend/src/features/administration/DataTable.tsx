import { useState } from "react";
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    type ColumnDef,
    type SortingState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import { Button } from "../../components";

export function DataTable<T extends object>({
    data,
    columns,
    searchPlaceholder = "Search records",
    emptyLabel = "No records found",
    countLabel = "records",
    previousLabel = "Previous",
    nextLabel = "Next",
}: {
    data: T[];
    columns: ColumnDef<T, unknown>[];
    searchPlaceholder?: string;
    emptyLabel?: string;
    countLabel?: string;
    previousLabel?: string;
    nextLabel?: string;
}) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = useState("");
    const table = useReactTable({
        data,
        columns,
        state: { sorting, globalFilter },
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
    });
    const pageLabel = `${table.getState().pagination.pageIndex + 1} / ${Math.max(table.getPageCount(), 1)}`;

    return (
        <div className="records overflow-hidden rounded-3xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex min-h-11 flex-1 items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 sm:max-w-sm">
                    <Search size={17} className="text-slate-400" />
                    <span className="sr-only">{searchPlaceholder}</span>
                    <input
                        value={globalFilter ?? ""}
                        onChange={(event) =>
                            setGlobalFilter(event.target.value)
                        }
                        placeholder={searchPlaceholder}
                        className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                    />
                </label>
                <p className="text-sm text-slate-500" aria-live="polite">
                    {table.getFilteredRowModel().rows.length} {countLabel}
                </p>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full text-start text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-[.12em] text-slate-500">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <th
                                        aria-sort={
                                            header.column.getIsSorted() ===
                                            "asc"
                                                ? "ascending"
                                                : header.column.getIsSorted() ===
                                                    "desc"
                                                  ? "descending"
                                                  : undefined
                                        }
                                        key={header.id}
                                        className="px-4 py-3 text-start font-extrabold"
                                    >
                                        {header.isPlaceholder ? null : (
                                            <button
                                                type="button"
                                                className="inline-flex items-center gap-1"
                                                onClick={header.column.getToggleSortingHandler()}
                                                disabled={
                                                    !header.column.getCanSort()
                                                }
                                            >
                                                {flexRender(
                                                    header.column.columnDef
                                                        .header,
                                                    header.getContext(),
                                                )}
                                                {header.column.getIsSorted() ===
                                                    "asc" && (
                                                    <ChevronUp size={14} />
                                                )}
                                                {header.column.getIsSorted() ===
                                                    "desc" && (
                                                    <ChevronDown size={14} />
                                                )}
                                            </button>
                                        )}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {table.getRowModel().rows.map((row) => (
                            <tr
                                key={row.id}
                                className="transition hover:bg-[var(--surface-mint)]/60"
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <td
                                        data-label={String(
                                            cell.column.columnDef.header,
                                        )}
                                        key={cell.id}
                                        className="whitespace-nowrap px-4 py-4 align-top"
                                    >
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext(),
                                        )}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!table.getRowModel().rows.length && (
                    <div className="p-10 text-center text-sm text-slate-500">
                        {emptyLabel}
                    </div>
                )}
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 p-4">
                <Button
                    variant="outline"
                    className="min-h-10 px-3 text-sm"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                >
                    {previousLabel}
                </Button>
                <span className="text-sm font-bold text-slate-500">
                    {pageLabel}
                </span>
                <Button
                    variant="outline"
                    className="min-h-10 px-3 text-sm"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                >
                    {nextLabel}
                </Button>
            </div>
        </div>
    );
}
