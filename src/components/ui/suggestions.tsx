"use client";

import * as React from "react";
import { ChevronDown, Search } from "lucide-react";
import { useControlState } from "@/lib/control-state";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { useComponentClass } from "./component-defaults";
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTrigger } from "./dialog";
import { SearchField } from "./field-controls";
import { Input } from "./input";
import { Label } from "./label";
import { Options, moveOption, type ListProps } from "./list-box";
import { Popover, PopoverAnchor, PopoverContent } from "./popover";
import { MenuSurface } from "./select";

type ComboBoxProps = ListProps & {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  onValueChange?: (value: string) => void;
  onQueryChange?: (query: string) => void;
  loading?: boolean;
};

function useMatches({
  items,
  query,
  selected,
  choose,
  open,
}: {
  items: ListProps["items"];
  query: string;
  selected?: string;
  choose: (key: string) => void;
  open: boolean;
}) {
  const id = React.useId();
  const [cursor, move] = React.useState("");
  const q = query.toLowerCase().trim();
  const terms = q.split(/\s+/);
  const matches = items.filter((item) => {
    const text = [item.label, item.description, ...(item.keywords ?? [])].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  const enabled = matches.filter((item) => !item.disabled);
  const active =
    enabled.find((item) => item.value === cursor)?.value ??
    enabled.find((item) => item.value === selected)?.value ??
    enabled[0]?.value;
  const index = matches.findIndex((item) => item.value === active);
  const inputProps = {
    role: "combobox",
    "aria-expanded": open,
    "aria-autocomplete": "list" as const,
    "aria-controls": open ? id : undefined,
    "aria-activedescendant": open && index !== -1 ? id + "-" + index : undefined,
  };
  function navigate(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing || !open || !active) return;
    if (e.key === "Enter") {
      e.preventDefault();
      choose(active);
      return;
    }
    const next = moveOption(matches, active, e.key);
    if (next) {
      e.preventDefault();
      move(next);
    }
  }
  return {
    inputProps,
    navigate,
    move,
    options: {
      id,
      items: matches,
      managed: true,
      active,
      selected: selected ? [selected] : [],
      onChoose: choose,
      onHighlight: move,
    },
  };
}

function Suggestions({
  value,
  defaultValue = "",
  onValueChange,
  onQueryChange,
  label,
  items,
  disabled,
  loading,
  placeholder,
  emptyText,
  free,
  defaults,
}: ComboBoxProps & { free?: boolean; defaults?: string }) {
  const id = React.useId();
  const [selected, change] = useControlState(value, defaultValue, onValueChange);
  const [draft, edit] = React.useState<string>();
  const [open, show] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);
  const anchor = React.useRef<HTMLDivElement>(null);
  const current = free ? selected : (items.find((item) => item.value === selected)?.label ?? "");
  function choose(key: string) {
    const match = items.find((item) => item.value === key);
    if (!match || match.disabled || disabled) return;
    change(free ? match.label : key);
    finish();
    input.current?.focus({ preventScroll: true });
  }
  const { inputProps, navigate, move, options } = useMatches({
    items: loading ? [] : items,
    query: draft ?? "",
    selected: free ? undefined : selected,
    choose,
    open,
  });
  function finish() {
    show(false);
    edit(undefined);
    move("");
  }
  function start() {
    if (!disabled && !open) show(true);
  }
  return (
    <div className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)} data-slot={free ? "autocomplete" : "combo-box"}>
      <Label htmlFor={id}>{label}</Label>
      <Popover open={open && !disabled} onOpenChange={(next) => (next ? start() : finish())}>
        <PopoverAnchor asChild>
          <div ref={anchor} className="min-w-0">
            <Input
              id={id}
              ref={input}
              {...inputProps}
              aria-busy={loading}
              value={draft ?? current}
              placeholder={placeholder ?? "Start typing…"}
              disabled={disabled}
              autoComplete="off"
              onClick={start}
              onChange={(e) => {
                const text = e.target.value;
                edit(text);
                move("");
                start();
                onQueryChange?.(text);
                if (free || !text) change(text);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "Escape" && open) {
                  e.preventDefault();
                  finish();
                  return;
                }
                if (e.key === "Tab") {
                  finish();
                  return;
                }
                if (!open && ["ArrowDown", "ArrowUp"].includes(e.key)) {
                  e.preventDefault();
                  start();
                  if (e.key === "ArrowUp") move(moveOption(items, "", "End") ?? "");
                  return;
                }
                navigate(e);
              }}
              trailing={
                <Button
                  size="xxsmall"
                  type="button"
                  variant="neutral"
                  mode="ghost"
                  iconOnly
                  aria-label={"Show " + label}
                  aria-expanded={open}
                  disabled={disabled}
                  tabIndex={-1}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    input.current?.focus();
                    if (open) finish();
                    else start();
                  }}
                >
                  <ChevronDown />
                </Button>
              }
            />
          </div>
        </PopoverAnchor>
        <PopoverContent
          asChild
          role="presentation"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (anchor.current?.contains(e.target as Node)) e.preventDefault();
          }}
        >
          <MenuSurface className="grid w-(--radix-popover-trigger-width) min-w-0 overflow-hidden">
            <Options {...options} label={label} emptyText={loading ? "Loading…" : emptyText} />
          </MenuSurface>
        </PopoverContent>
      </Popover>
    </div>
  );
}

function ComboBox(props: ComboBoxProps) {
  const defaults = useComponentClass("Combo box");
  return <Suggestions {...props} defaults={defaults} />;
}

function Autocomplete(props: ComboBoxProps) {
  const defaults = useComponentClass("Autocomplete");
  return <Suggestions {...props} free defaults={defaults} />;
}

function Command({
  label = "Commands",
  items,
  onAction,
  disabled,
  emptyText,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  preview,
  trigger,
}: Omit<ListProps, "label"> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactElement;
  preview?: (item: ListProps["items"][number]) => React.ReactNode;
  label?: string;
  onAction?: (key: string) => void;
}) {
  const defaults = useComponentClass("Command");
  const [open, show] = useControlState(controlled, defaultOpen, onOpenChange);
  const [query, edit] = React.useState("");
  const input = React.useRef<HTMLInputElement>(null);
  function choose(key: string) {
    onAction?.(key);
    show(false);
  }
  const { inputProps, navigate, move, options } = useMatches({ items, query, choose, open });
  const active = items.find((item) => item.value === options.active);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          edit("");
          move("");
        }
        show(next);
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button type="button" variant="neutral" mode="outline" disabled={disabled}>
            <Search />
            {label}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          input.current?.focus();
        }}
      >
        <DialogHeader title={label} description="Filter actions, then press Enter to run one." />
        <DialogBody>
          <div data-slot="command" className={cn("grid min-w-0 gap-(--ds-space-3)", defaults)}>
            <SearchField
              ref={input}
              aria-label="Find command"
              {...inputProps}
              onKeyDown={navigate}
              value={query}
              onValueChange={(q) => {
                edit(q);
                move("");
              }}
            />
            <div className="@container/commands min-w-0">
              <div className={cn("grid min-w-0 gap-(--ds-space-3)", preview && active && "@md/commands:grid-cols-2")}>
                <MenuSurface className="grid min-w-0 overflow-hidden">
                  <Options label={label} emptyText={emptyText} {...options} />
                </MenuSurface>
                {preview && active && preview(active)}
              </div>
            </div>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

export { ComboBox, Autocomplete, Command, useMatches };
export type { ComboBoxProps };
