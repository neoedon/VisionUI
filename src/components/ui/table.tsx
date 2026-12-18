"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { cn, focus } from "@/lib/utils";
import { useControlState } from "@/lib/control-state";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { useComponentClass } from "./component-defaults";
import { SearchField } from "./field-controls";
import { Description } from "./form";
import { Pagination } from "./navigation";
import { EmptyState } from "./surface";

type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number;
  numeric?: boolean;
};
type SortOrder = { key: string; direction: "ascending" | "descending" };
type TableProps<T> = {
  label: string;
  rows: readonly T[];
  columns: readonly Column<T>[];
  rowKey: (row: T) => string;
  rowLabel?: (row: T) => string;
  emptyText?: string;
  layout?: "reference" | "default";
  sort?: SortOrder;
  defaultSort?: SortOrder;
  onSortChange?: (sort: SortOrder) => void;
  selection?: string[];
  onSelectionChange?: (keys: string[]) => void;
};

function sorted<T>(rows: readonly T[], columns: readonly Column<T>[], sort?: SortOrder) {
  const value = columns.find((col) => col.key === sort?.key)?.sortValue;
  if (!value || !sort) return rows;
  const order = sort.direction === "ascending" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = value(a),
      y = value(b);
    return (
      order *
      (typeof x === "number" && typeof y === "number"
        ? x - y
        : String(x).localeCompare(String(y), undefined, { numeric: true }))
    );
  });
}

function Table<T>({
  label,
  rows,
  columns,
  rowKey,
  rowLabel = rowKey,
  emptyText = "No results",
  layout = "default",
  sort,
  defaultSort,
  onSortChange,
  selection = [],
  onSelectionChange,
}: TableProps<T>) {
  const defaults = useComponentClass("Table");
  const [order, set] = useControlState<SortOrder | undefined>(sort, defaultSort, (next) => {
    if (next) onSortChange?.(next);
  });
  const ordered = React.useMemo(() => sorted(rows, columns, order), [rows, columns, order]);
  const reference = layout === "reference";
  const keys = new Set(rows.map(rowKey));
  const selected = new Set(selection);
  const count = selection.filter((key) => keys.has(key)).length;
  function toggle(keysToChange: Iterable<string>, on: boolean) {
    const result = new Set(selection);
    for (const key of keysToChange)
      if (on) result.add(key);
      else result.delete(key);
    onSelectionChange?.([...result]);
  }
  return (
    <div role="region" aria-label={label + " table region"} tabIndex={0} className={cn("min-w-0 overflow-auto", focus)}>
      <table
        data-slot="table"
        aria-label={label}
        className={cn("w-full text-left text-body-sm tabular-nums", reference && "table-fixed wrap-anywhere", defaults)}
      >
        <thead className={cn("text-fg-muted", !reference && "bg-table-head")}>
          <tr>
            {onSelectionChange && (
              <th scope="col" className="p-(--ds-space-2)">
                <Checkbox
                  aria-label="Select page"
                  disabled={!rows.length}
                  checked={count === 0 ? false : count === rows.length ? true : "indeterminate"}
                  onCheckedChange={(next) => toggle(keys, next === true)}
                />
              </th>
            )}
            {columns.map((col, i) => {
              const direction = order?.key === col.key ? order.direction : undefined;
              const Arrow =
                direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ChevronsUpDown;
              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={direction}
                  className={cn(
                    "py-(--ds-space-2) text-ui-xs",
                    !reference && "px-(--ds-space-3)",
                    col.numeric && "text-right",
                    reference && i === 0 && "w-1/3 @md/stage:w-1/4",
                    reference && i === columns.length - 1 && "w-1/4 @md/stage:w-1/5",
                  )}
                >
                  {col.sortValue ? (
                    <Button
                      type="button"
                      size="xsmall"
                      variant="neutral"
                      mode="ghost"
                      layout="content"
                      onClick={() =>
                        set({ key: col.key, direction: direction === "ascending" ? "descending" : "ascending" })
                      }
                    >
                      {col.header}
                      <Arrow aria-hidden />
                    </Button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className={cn(!reference && "divide-y divide-line")}>
          {ordered.map((row) => {
            const key = rowKey(row);
            return (
              <tr
                key={key}
                className={cn(!reference && "transition-colors hover:bg-hover", selected.has(key) && "bg-selected")}
              >
                {onSelectionChange && (
                  <td className="p-(--ds-space-2)">
                    <Checkbox
                      aria-label={"Select " + rowLabel(row)}
                      checked={selected.has(key)}
                      onCheckedChange={(next) => toggle([key], next === true)}
                    />
                  </td>
                )}
                {columns.map((col, i) => {
                  const Cell = i === 0 ? "th" : "td";
                  return (
                    <Cell
                      key={col.key}
                      scope={i === 0 ? "row" : undefined}
                      className={cn(
                        "py-(--ds-space-3) font-[inherit]",
                        !reference && "px-(--ds-space-3)",
                        reference && "align-top",
                        reference && i !== columns.length - 1 && "pr-(--ds-space-2)",
                        reference && i === 1 && "text-fg-muted",
                        reference && i !== 1 && "font-mono text-body-xs",
                        col.numeric && "text-right",
                      )}
                    >
                      {col.cell(row)}
                    </Cell>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      {!rows.length && <EmptyState title={emptyText} />}
    </div>
  );
}

type GridProps<T> = TableProps<T> & {
  searchText: (row: T) => string;
  pageSize?: number;
  query?: string;
  onQueryChange?: (text: string) => void;
};

function DataGrid<T>({
  searchText,
  pageSize = 5,
  query,
  onQueryChange,
  rows,
  columns,
  sort,
  defaultSort,
  onSortChange,
  ...props
}: GridProps<T>) {
  const defaults = useComponentClass("Data grid");
  const [filter, search] = useControlState(query, "", onQueryChange);
  const [order, change] = useControlState<SortOrder | undefined>(sort, defaultSort, (next) => {
    if (next) onSortChange?.(next);
  });
  const [page, go] = React.useState(1);
  const filtered = React.useMemo(() => {
    const q = filter.trim().toLowerCase();
    return sorted(q ? rows.filter((row) => searchText(row).toLowerCase().includes(q)) : rows, columns, order);
  }, [filter, searchText, rows, columns, order]);
  const size = Math.max(1, Math.floor(pageSize));
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pages);
  const windowRows = filtered.slice((current - 1) * size, current * size);
  return (
    <div data-slot="data-grid" className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}>
      <SearchField
        aria-label={"Search " + props.label}
        value={filter}
        onValueChange={(v) => {
          search(v);
          go(1);
        }}
      />
      <Table
        {...props}
        columns={columns}
        rows={windowRows}
        sort={order}
        onSortChange={(next) => {
          change(next);
          go(1);
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-(--ds-space-2)">
        <Description role="status">
          {filtered.length} {filtered.length === 1 ? "result" : "results"}
        </Description>
        {pages > 1 && (
          <Pagination label={props.label + " pages"} compact total={pages} value={current} onValueChange={go} />
        )}
      </div>
    </div>
  );
}

export { Table, DataGrid };
export type { TableProps, GridProps, Column, SortOrder };
