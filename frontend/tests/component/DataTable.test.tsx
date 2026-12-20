import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createColumnHelper, type ColumnDef } from "@tanstack/react-table";
import { afterEach, describe, expect, it } from "vitest";
import { DataTable } from "../../src/features/administration/DataTable";

type Row = { name: string; status: string };

const columnHelper = createColumnHelper<Row>();
const columns: ColumnDef<Row, unknown>[] = [
  columnHelper.accessor("name", { header: "Name", enableSorting: true }),
  columnHelper.accessor("status", { header: "Status", enableSorting: true }),
];

const rows: Row[] = [
  { name: "Alpha", status: "Published" },
  { name: "Bravo", status: "Draft" },
  { name: "Charlie", status: "Archived" },
];

describe("DataTable", () => {
  afterEach(() => cleanup());

  it("filters visible records and announces the filtered count", () => {
    render(<DataTable data={rows} columns={columns} />);

    fireEvent.change(screen.getByPlaceholderText("Search records"), { target: { value: "brav" } });

    expect(screen.getByText("1 records")).toBeInTheDocument();
    expect(screen.getByText("Bravo")).toBeInTheDocument();
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
  });

  it("sorts rows and paginates bounded data", () => {
    const manyRows = Array.from({ length: 12 }, (_, index) => ({ name: `Record ${String(index + 1).padStart(2, "0")}`, status: "Draft" }));
    render(<DataTable data={manyRows} columns={columns} />);

    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(11);
    expect(screen.getByText("1 / 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Name/ }));
    const firstDataRow = within(table).getAllByRole("row")[1];
    expect(within(firstDataRow).getByText("Record 01")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
    expect(screen.getByText("Record 12")).toBeInTheDocument();
  });

  it("renders an explicit empty state", () => {
    render(<DataTable data={[]} columns={columns} emptyLabel="Nothing here" />);

    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByText("0 records")).toBeInTheDocument();
  });
});
