"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useControlState, useRows } from "@/lib/control-state";
import { useComponentClass } from "./component-defaults";
import { MenuSurface, menuItemCorners, menuItemStyles, menuViewportStyles } from "./select";
import { Description } from "./form";
import { PopoverContent } from "./popover";
import type { Action } from "./action-menu";

type ListProps = {
  label: string;
  items: readonly Action[];
  emptyText?: string;
  virtualized?: boolean;
  disabled?: boolean;
};

type Values<T> = { value?: T; defaultValue?: T; onValueChange?: (value: T) => void };
type ListBoxProps = ListProps & (({ multiple?: false } & Values<string>) | ({ multiple: true } & Values<string[]>));

function moveOption(items: readonly Action[], current: string, key: string) {
  const enabled = items.filter((item) => !item.disabled);
  const index = enabled.findIndex((item) => item.value === current);
  if (key === "Home") return enabled[0]?.value;
  if (key === "End") return enabled.at(-1)?.value;
  if (key === "ArrowUp") return enabled[index < 0 ? enabled.length - 1 : Math.max(0, index - 1)]?.value;
  if (key === "ArrowDown") return enabled[Math.min(enabled.length - 1, index + 1)]?.value;
}

function Options({
  id,
  label,
  items,
  multiple,
  disabled,
  emptyText = "No results",
  selected,
  active,
  onHighlight,
  onChoose,
  onKeyDown,
  managed = false,
  preview,
  previewId,
  virtualized,
}: ListProps & {
  id: string;
  multiple?: boolean;
  selected: string[];
  active?: string;
  onHighlight: (key: string) => void;
  onChoose: (key: string) => void;
  managed?: boolean;
  // The search field owns focus and the caller displays descriptions below the list.
  preview?: "pointer" | "keyboard";
  previewId?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
}) {
  const defaults = useComponentClass("List box");
  const activeIndex = items.findIndex((item) => item.value === active && !item.disabled);
  const activeId = activeIndex < 0 ? undefined : id + "-" + activeIndex;
  const { host, start, end, before, after, offsets } = useRows(items, (item) => item.value, virtualized, "list");
  const cursor = React.useRef<string | null>(null);
  React.useLayoutEffect(() => {
    if (!activeId) return;
    const row = document.getElementById(activeId);
    const list = host.current;
    if (!list) return;
    if (virtualized && cursor.current === activeId) return;
    if (!row) {
      if (virtualized && offsets[activeIndex] !== undefined) list.scrollTo({ top: offsets[activeIndex] });
      return;
    }
    cursor.current = activeId;
    function reveal() {
      if (!row || !list) return;
      const top = row.offsetParent === list
        ? row.offsetTop - list.scrollTop
        : row.getBoundingClientRect().top - list.getBoundingClientRect().top;
      const inset = parseFloat(getComputedStyle(list).paddingTop);
      if (top < inset) list.scrollBy({ top: top - inset });
      else if (top + row.offsetHeight + inset > list.clientHeight)
        list.scrollBy({ top: top + row.offsetHeight + inset - list.clientHeight });
    }
    reveal();
    // Popover placement can reduce the viewport after the first layout.
    if (!preview) return;
    const observer = new ResizeObserver(reveal);
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeId, items, offsets, activeIndex, virtualized, start, end, host, preview]);
  return (
    <div
      data-slot="menu-viewport"
      ref={host}
      role="listbox"
      id={id}
      aria-label={label}
      aria-activedescendant={managed || activeIndex < start || activeIndex >= end ? undefined : activeId}
      aria-disabled={disabled}
      aria-multiselectable={multiple}
      tabIndex={disabled || managed ? -1 : 0}
      onKeyDown={onKeyDown}
      className={cn(
        menuViewportStyles,
        "group/options min-h-0 min-w-0 overflow-y-auto overscroll-contain outline-none",
        preview ? "relative max-h-96" : "max-h-64",
      )}
    >
      {!items.length && <Description role="status" className={cn("p-2", menuItemCorners)}>{emptyText}</Description>}
      {before > 0 && <div aria-hidden style={{ height: before }} />}
      {items.slice(start, end).map((item, offset) => {
        const index = start + offset;
        const off = disabled || item.disabled;
        const checked = selected.includes(item.value);
        const highlighted = activeIndex === index && !off;
        return (
          <div
            id={id + "-" + index}
            key={item.value}
            role="option"
            data-row={virtualized ? item.value : undefined}
            aria-setsize={virtualized ? items.length : undefined}
            aria-posinset={virtualized ? index + 1 : undefined}
            aria-disabled={off}
            aria-selected={checked}
            aria-describedby={highlighted ? previewId : undefined}
            data-disabled={off ? "" : undefined}
            data-state={checked ? "checked" : "unchecked"}
            data-highlighted={highlighted ? "" : undefined}
            className={cn(
              menuItemStyles, defaults, menuItemCorners, "[&>svg]:size-(--ds-icon-size) [&>svg]:shrink-0",
              preview && "isolate data-highlighted:bg-transparent data-[state=checked]:bg-transparent",
            )}
            onPointerMove={(e) => {
              if (!off && e.pointerType === "mouse") onHighlight(item.value);
            }}
            onMouseDown={(e) => {
              if (managed) e.preventDefault();
            }}
            onClick={() => {
              if (off) return;
              if (!managed) host.current?.focus({ preventScroll: true });
              onHighlight(item.value);
              onChoose(item.value);
            }}
          >
            {preview && activeIndex >= 0 && (
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute inset-0 -z-1 rounded-[inherit] motion-safe:transition motion-safe:duration-(--ds-duration-fast) motion-safe:ease-tactile",
                  checked ? "bg-selected" : "bg-hover",
                  !highlighted && "opacity-0",
                  index < activeIndex && "motion-safe:translate-y-1/2",
                  index > activeIndex && "motion-safe:-translate-y-1/2",
                )}
              />
            )}
            {item.icon}
            <span className={cn("grid min-w-0 gap-(--ds-space-1)", preview && "flex-1")}>
              {item.label}
              {!preview && item.description && <span className="text-body-xs text-fg-muted">{item.description}</span>}
            </span>
            {preview && checked && <Check aria-hidden />}
            {preview === "keyboard" && highlighted && (
              <span aria-hidden className="pointer-events-none absolute inset-1 rounded-concentric-2 outline-solid outline-(length:--ds-focus-width) outline-line-focus" />
            )}
          </div>
        );
      })}
      {after > 0 && <div aria-hidden style={{ height: after }} />}
    </div>
  );
}

function ListBox(props: ListBoxProps & { popup?: { id: string; side?: "top" | "bottom" } }) {
  const id = React.useId();
  const { items, label, disabled, multiple, emptyText } = props;
  const [selected, change] = useControlState<string | string[]>(
    props.value,
    props.defaultValue ?? (multiple ? [] : ""),
    (next) => {
      if (props.multiple && Array.isArray(next)) props.onValueChange?.(next);
      if (!props.multiple && typeof next === "string") props.onValueChange?.(next);
    },
  );
  const values = Array.isArray(selected) ? selected : [selected];
  const [cursor, highlight] = React.useState<string>();
  const active =
    items.find((item) => !item.disabled && item.value === cursor)?.value ??
    items.find((item) => !item.disabled && values.includes(item.value))?.value ??
    items.find((item) => !item.disabled)?.value;
  function choose(key: string) {
    if (disabled) return;
    if (!multiple) change(key);
    else change(values.includes(key) ? values.filter((v) => key !== v) : [...values, key]);
  }
  const menu = (
    <MenuSurface className={cn("grid min-w-0 overflow-hidden", props.popup && "min-w-40")}>
      <Options
        id={props.popup?.id ?? id}
        items={items}
        label={label}
        emptyText={emptyText}
        virtualized={props.virtualized}
        multiple={multiple}
        disabled={disabled}
        selected={values}
        active={active}
        onChoose={choose}
        onHighlight={highlight}
        onKeyDown={(e) => {
          if (disabled || !active) return;
          if ([" ", "Enter"].includes(e.key)) {
            e.preventDefault();
            choose(active);
            return;
          }
          const next = moveOption(items, active, e.key);
          if (next) {
            e.preventDefault();
            highlight(next);
          }
          if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
            const match = items.find(
              (item) => !item.disabled && item.label.toLowerCase().startsWith(e.key.toLowerCase()),
            );
            if (match) highlight(match.value);
          }
        }}
      />
    </MenuSurface>
  );
  if (!props.popup) return menu;
  return (
    <PopoverContent asChild role="presentation" {...(props.popup.side && { side: props.popup.side })}>
      {menu}
    </PopoverContent>
  );
}

export { ListBox, Options, moveOption };
export type { ListBoxProps, ListProps };
