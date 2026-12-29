"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown, ChevronDown, ChevronRight, GripVertical } from "lucide-react";
import { cn, focus } from "@/lib/utils";
import { useControlState, useRows } from "@/lib/control-state";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { useComponentClass } from "./component-defaults";
import { SearchField } from "./field-controls";
import { Description } from "./form";
import { Spinner } from "./loading";
import { Pagination } from "./navigation";
import { ActionBar, EmptyState } from "./surface";

type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number;
  numeric?: boolean;
  pinned?: "start" | "end";
  resizable?: boolean;
};
type SortOrder = { key: string; direction: "ascending" | "descending" };
type GridFeatures<T> = {
  resizable?: boolean;
  onColumnResize?: (key: string, width: number) => void;
  onColumnResizeEnd?: (key: string, width: number) => void;
  onReorder?: (rows: T[]) => void;
  renderDetails?: (row: T) => React.ReactNode;
  expandedKeys?: string[];
  defaultExpandedKeys?: string[];
  onExpandedChange?: (keys: string[]) => void;
  disabledKeys?: readonly string[];
  selectionMode?: "single" | "multiple";
  onRowAction?: (row: T) => void;
  virtualized?: boolean;
  loading?: boolean;
  onLoadMore?: () => void;
  loadingMore?: boolean;
  footer?: React.ReactNode;
};

function ColumnHandle({
  name,
  change,
  finish,
}: {
  name: string;
  change: (width: number) => void;
  finish?: (width: number) => void;
}) {
  const origin = React.useRef<{ x: number; width: number } | null>(null);
  const [value, set] = React.useState(0);
  const handle = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    const cell = handle.current!.closest("th")!;
    const watch = new ResizeObserver(() => set(cell.offsetWidth));
    watch.observe(cell);
    return () => watch.disconnect();
  }, []);
  function resize(el: HTMLElement, width: number) {
    const label = el.closest("th")!.firstElementChild!;
    const size = Math.max(label.scrollWidth + el.offsetWidth, Math.round(width));
    change(size);
    return size;
  }
  return (
    <span
      role="separator"
      aria-label={"Resize " + name}
      aria-orientation="vertical"
      aria-valuenow={value}
      ref={handle}
      tabIndex={0}
      className={cn(
        "inline-flex shrink-0 cursor-col-resize touch-none rounded-sm p-(--ds-space-1) hover:bg-hover",
        focus,
      )}
      onKeyDown={(e) => {
        if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        const delta = (e.key === "ArrowLeft") !== (getComputedStyle(e.currentTarget).direction === "rtl") ? -1 : 1;
        const next = resize(e.currentTarget, value + delta * (e.shiftKey ? 10 : 1));
        finish?.(next);
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        origin.current = { x: e.clientX, width: value };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (origin.current && e.currentTarget.hasPointerCapture(e.pointerId))
          resize(
            e.currentTarget,
            origin.current.width +
              (e.clientX - origin.current.x) * (getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1),
          );
      }}
      onPointerCancel={() => {
        if (origin.current) change(origin.current.width);
        origin.current = null;
      }}
      onPointerUp={(e) => {
        if (origin.current) finish?.(e.currentTarget.closest("th")!.offsetWidth);
        origin.current = null;
      }}
    >
      <GripVertical aria-hidden className="size-(--ds-icon-size)" />
    </span>
  );
}

type TableProps<T> = GridFeatures<T> & {
  label: string;
  rows: readonly T[];
  columns: readonly Column<T>[];
  rowKey: (row: T) => string;
  rowLabel?: (row: T) => string;
  emptyText?: string;
  layout?: "reference" | "default";
  sort?: SortOrder | null;
  onSortClear?: () => void;
  defaultSort?: SortOrder;
  onSortChange?: (sort: SortOrder) => void;
  selection?: string[];
  onSelectionChange?: (keys: string[]) => void;
};

function sorted<T>(rows: readonly T[], columns: readonly Column<T>[], sort?: SortOrder | null) {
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
  onSortClear,
  selection = [],
  onSelectionChange,
  resizable,
  onColumnResize,
  onColumnResizeEnd,
  onReorder,
  renderDetails,
  expandedKeys,
  defaultExpandedKeys = [],
  onExpandedChange,
  disabledKeys = [],
  selectionMode = "multiple",
  onRowAction,
  virtualized,
  loading,
  loadingMore,
  onLoadMore,
  footer,
}: TableProps<T>) {
  const defaults = useComponentClass("Table");
  const [order, set] = useControlState<SortOrder | null>(sort, defaultSort ?? null, (next) => {
    if (next) onSortChange?.(next);
    else onSortClear?.();
  });
  const ordered = React.useMemo(() => sorted(rows, columns, order), [rows, columns, order]);
  const reference = layout === "reference";
  const disabled = new Set(disabledKeys);
  const keys = new Set(rows.map(rowKey).filter((key) => !disabled.has(key)));
  const [widths, setWidths] = React.useState<Record<string, number>>({});
  const [expanded, expand] = useControlState(expandedKeys, defaultExpandedKeys, onExpandedChange);
  const [drag, grab] = React.useState<{ from: number; to: number } | null>(null);
  const [message, announce] = React.useState("");
  const { host, start, end, before, after } = useRows(ordered, rowKey, virtualized, "table");
  const span = columns.length + Number(!!onSelectionChange) + Number(!!onReorder) + Number(!!renderDetails);
  const reorder = (from: number, to: number) => {
    grab(null);
    if (!onReorder || order || from === to || !ordered[from] || !ordered[to] || disabled.has(rowKey(ordered[to])))
      return;
    const next = [...ordered];
    next.splice(to, 0, ...next.splice(from, 1));
    onReorder(next);
    announce(rowLabel(ordered[from]) + " moved to position " + (to + 1));
  };
  const [insets, setInsets] = React.useState<Record<string, number>>({});
  React.useLayoutEffect(() => {
    if (!columns.some((c) => c.pinned)) return;
    const region = host.current!;
    const cells = Array.from(region.querySelectorAll<HTMLElement>(":scope > table > thead > tr > th[data-pin]"));
    const observer = new ResizeObserver(() => {
      const next: Record<string, number> = {};
      for (const edge of ["start", "end"]) {
        let offset = 0;
        for (const cell of edge === "start" ? cells : [...cells].reverse()) {
          if (cell.dataset.pin !== edge) continue;
          next[cell.dataset.col!] = offset;
          offset += cell.offsetWidth;
        }
      }
      const pinned = cells.reduce((width, cell) => width + cell.offsetWidth, 0);
      const center = Array.from(
        region.querySelectorAll<HTMLElement>(":scope > table > thead > tr > th:not([data-pin])"),
      );
      // Leave enough room to reach each editor without a frozen column covering it.
      const visible = pinned + Math.max(0, ...center.map((cell) => cell.offsetWidth)) <= region.clientWidth ? next : {};
      setInsets((prev) =>
        Object.keys(prev).length === Object.keys(visible).length &&
        Object.keys(visible).every((k) => prev[k] === visible[k])
          ? prev
          : visible,
      );
    });
    observer.observe(region);
    region.querySelectorAll(":scope > table > thead > tr > th").forEach((c) => observer.observe(c));
    return () => observer.disconnect();
  }, [columns, host]);
  function pin(col: Column<T>): React.CSSProperties | undefined {
    if (!col.pinned || !Object.hasOwn(insets, col.key)) return;
    return col.pinned === "start"
      ? { insetInlineStart: insets[col.key] ?? 0 }
      : { insetInlineEnd: insets[col.key] ?? 0 };
  }
  const selected = new Set(selection);
  const count = selection.filter((key) => keys.has(key)).length;
  function toggle(keysToChange: Iterable<string>, on: boolean) {
    if (selectionMode === "single") {
      onSelectionChange?.(on ? [...keysToChange].slice(0, 1) : []);
      return;
    }
    const result = new Set(selection);
    for (const key of keysToChange)
      if (on) result.add(key);
      else result.delete(key);
    onSelectionChange?.([...result]);
  }
  return (
    <div
      ref={host}
      role="region"
      aria-busy={loading || loadingMore}
      aria-label={label + " table region"}
      tabIndex={0}
      className={cn("min-w-0 overflow-auto isolate", virtualized && "max-h-96 overscroll-contain", focus)}
    >
      <span role="status" className="sr-only">
        {message}
      </span>
      <table
        data-slot="table"
        aria-rowcount={virtualized ? rows.length + 1 : undefined}
        aria-label={label}
        className={cn("w-full text-left text-body-sm tabular-nums", reference && "table-fixed wrap-anywhere", defaults)}
      >
        <thead className={cn("text-fg-muted", !reference && "bg-table-head", virtualized && "sticky top-0 z-10")}>
          <tr>
            {onReorder && (
              <th scope="col">
                <span className="sr-only">Order</span>
              </th>
            )}
            {renderDetails && (
              <th scope="col">
                <span className="sr-only">Details</span>
              </th>
            )}
            {onSelectionChange && (
              <th scope="col" className="p-(--ds-space-2)">
                {selectionMode === "multiple" && (
                  <Checkbox
                    aria-label="Select page"
                    disabled={!keys.size}
                    checked={count === 0 ? false : count === keys.size ? true : "indeterminate"}
                    onCheckedChange={(next) => toggle(keys, next === true)}
                  />
                )}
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
                  data-col={col.key}
                  data-pin={col.pinned}
                  style={{ ...pin(col), minWidth: widths[col.key], width: widths[col.key] }}
                  className={cn(
                    "py-(--ds-space-2) text-ui-xs",
                    pin(col) && "sticky z-10 bg-table-head",
                    !reference && "px-(--ds-space-3)",
                    col.numeric && "text-right",
                    reference && i === 0 && "w-1/3 @md/stage:w-1/4",
                    reference && i === columns.length - 1 && "w-1/4 @md/stage:w-1/5",
                  )}
                >
                  <div
                    className={cn(
                      !reference && "flex items-center gap-(--ds-space-1)",
                      col.numeric && "justify-end",
                      (resizable || (!reference && col.sortValue)) && "w-max",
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
                          set(
                            direction === "descending" && (onSortClear || sort === undefined)
                              ? null
                              : { key: col.key, direction: direction === "ascending" ? "descending" : "ascending" },
                          )
                        }
                      >
                        {col.header}
                        <Arrow aria-hidden />
                      </Button>
                    ) : (
                      col.header
                    )}
                    {resizable && col.resizable !== false && (
                      <ColumnHandle
                        name={col.header}
                        change={(size) => {
                          setWidths((prev) => ({ ...prev, [col.key]: size }));
                          onColumnResize?.(col.key, size);
                        }}
                        finish={(size) => onColumnResizeEnd?.(col.key, size)}
                      />
                    )}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className={cn(!reference && "divide-y divide-line")}>
          {before > 0 && (
            <tr aria-hidden>
              <td colSpan={span} style={{ height: before }} />
            </tr>
          )}
          {ordered.slice(start, end).map((row, offset) => {
            const index = start + offset;
            const key = rowKey(row);
            const locked = disabled.has(key);
            const open = expanded.includes(key);
            const Arrow = open ? ChevronDown : ChevronRight;
            const active = selected.has(key) || drag?.to === index;
            return (
              <React.Fragment key={key}>
                <tr
                  data-row={key}
                  aria-disabled={locked || undefined}
                  aria-rowindex={virtualized ? index + 2 : undefined}
                  tabIndex={onRowAction && !locked ? 0 : undefined}
                  onClick={(e) => {
                    if (
                      !locked &&
                      !(e.target as Element).closest("button,input,a,[role=combobox],[role=slider],[role=switch]")
                    )
                      onRowAction?.(row);
                  }}
                  onKeyDown={(e) => {
                    if (!locked && e.target === e.currentTarget && e.key === "Enter") onRowAction?.(row);
                  }}
                  onDragOver={(e) => {
                    if (drag && !locked) {
                      e.preventDefault();
                      grab({ ...drag, to: index });
                    }
                  }}
                  onDrop={(e) => {
                    if (drag) {
                      e.preventDefault();
                      reorder(drag.from, index);
                    }
                  }}
                  className={cn(
                    !reference && "group/record transition-colors hover:bg-hover",
                    active && "bg-selected",
                    onRowAction && focus,
                  )}
                >
                  {onReorder && (
                    <td className="p-(--ds-space-1)">
                      <Button
                        type="button"
                        variant="neutral"
                        mode="ghost"
                        size="small"
                        iconOnly
                        aria-label={"Move " + rowLabel(row)}
                        aria-pressed={drag?.from === index}
                        disabled={locked || !!order}
                        draggable={!locked && !order}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", key);
                          grab({ from: index, to: index });
                        }}
                        onDragEnd={() => grab(null)}
                        onBlur={() => {
                          if (drag?.from === index) grab(null);
                        }}
                        onClick={() => {
                          if (drag?.from === index) reorder(index, drag.to);
                          else {
                            grab({ from: index, to: index });
                            announce("Use arrows to move, Enter to drop or Escape to cancel");
                          }
                        }}
                        onKeyDown={(e) => {
                          if (drag?.from !== index) return;
                          if (e.key === "Escape") {
                            grab(null);
                            announce("Move cancelled");
                            return;
                          }
                          const step = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
                          if (!step) return;
                          e.preventDefault();
                          let to = drag.to + step;
                          while (ordered[to] && disabled.has(rowKey(ordered[to]))) to += step;
                          if (ordered[to]) {
                            grab({ from: index, to });
                            announce("Position " + (to + 1) + " of " + ordered.length);
                          }
                        }}
                      >
                        <GripVertical />
                      </Button>
                    </td>
                  )}
                  {renderDetails && (
                    <td className="p-(--ds-space-1)">
                      <Button
                        type="button"
                        variant="neutral"
                        mode="ghost"
                        size="small"
                        iconOnly
                        disabled={locked}
                        aria-label={"Details for " + rowLabel(row)}
                        aria-expanded={open}
                        onClick={() => expand(open ? expanded.filter((x) => x !== key) : [...expanded, key])}
                      >
                        <Arrow />
                      </Button>
                    </td>
                  )}
                  {onSelectionChange && (
                    <td className="p-(--ds-space-2)">
                      <Checkbox
                        aria-label={"Select " + rowLabel(row)}
                        disabled={locked}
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
                        style={pin(col)}
                        data-pin={col.pinned}
                        className={cn(
                          "py-(--ds-space-3) font-[inherit]",
                          pin(col) && "sticky z-1 bg-surface",
                          pin(col) && active && "bg-selected",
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
                {renderDetails && open && (
                  <tr data-detail="">
                    <td colSpan={span} className="bg-subtle p-(--ds-space-3)">
                      {renderDetails(row)}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
          {after > 0 && (
            <tr aria-hidden>
              <td colSpan={span} style={{ height: after }} />
            </tr>
          )}
        </tbody>
      </table>
      {loading || loadingMore ? (
        <Spinner label="Loading rows" showLabel />
      ) : (
        !rows.length && <EmptyState title={emptyText} />
      )}
      {onLoadMore && !loading && !loadingMore && (
        <Button type="button" variant="neutral" mode="outline" size="small" onClick={onLoadMore}>
          Load more
        </Button>
      )}
      {footer}
    </div>
  );
}

type GridProps<T> = TableProps<T> & {
  searchText: (row: T) => string;
  selectionActions?: React.ReactNode;
  pageSize?: number;
  query?: string;
  onQueryChange?: (text: string) => void;
};

function DataGrid<T>({
  searchText,
  selectionActions,
  pageSize = 5,
  query,
  onQueryChange,
  rows,
  columns,
  sort,
  defaultSort,
  onSortChange,
  onSortClear,
  ...props
}: GridProps<T>) {
  const defaults = useComponentClass("Data grid");
  const [filter, search] = useControlState(query, "", onQueryChange);
  const [order, change] = useControlState<SortOrder | null>(sort, defaultSort ?? null, (next) => {
    if (next) onSortChange?.(next);
    else onSortClear?.();
  });
  const [page, go] = React.useState(1);
  const filtered = React.useMemo(() => {
    const q = filter.trim().toLowerCase();
    return sorted(q ? rows.filter((row) => searchText(row).toLowerCase().includes(q)) : rows, columns, order);
  }, [filter, searchText, rows, columns, order]);
  const size = props.virtualized || props.onLoadMore ? Math.max(1, filtered.length) : Math.max(1, Math.floor(pageSize));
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
      {selectionActions && props.onSelectionChange && (
        <ActionBar
          label={props.label + " selection"}
          count={props.selection?.length ?? 0}
          onClear={() => props.onSelectionChange?.([])}
        >
          {selectionActions}
        </ActionBar>
      )}
      <Table
        {...props}
        columns={columns}
        rows={windowRows}
        onReorder={
          props.onReorder &&
          ((next) => {
            const visible = new Set(windowRows.map(props.rowKey));
            let i = 0;
            props.onReorder?.(rows.map((row) => (visible.has(props.rowKey(row)) ? next[i++] : row)));
          })
        }
        sort={order}
        onSortClear={
          sort === undefined || onSortClear
            ? () => {
                change(null);
                go(1);
              }
            : undefined
        }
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
