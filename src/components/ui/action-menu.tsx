"use client";

import * as React from "react";
import { DropdownMenu, ContextMenu as Context } from "radix-ui";
import { ChevronDown, ChevronRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { useControlState } from "@/lib/control-state";
import { useFormReset } from "./form";
import { Input } from "./input";
import { ListBox, type ListBoxProps } from "./list-box";
import { Popover, PopoverTrigger } from "./popover";
import { useComponentClass, useLayerPlacement } from "./component-defaults";
import { Kbd } from "./misc";
import {
  MenuSurface,
  menuItemCorners,
  menuItemStyles,
  menuViewportStyles,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Separator } from "./separator";

type Action = {
  value: string;
  label: string;
  description?: string;
  shortcut?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  separate?: boolean;
  items?: readonly Action[];
  checked?: boolean;
  keywords?: readonly string[];
};

type ActionMenuProps = {
  label: string;
  children?: React.ReactElement;
  items: readonly Action[];
  disabled?: boolean;
  onAction?: (key: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function MenuActions({
  items,
  onAction,
  context,
  defaults,
}: Pick<ActionMenuProps, "items" | "onAction"> & {
  context?: boolean;
  defaults?: string;
}) {
  const { Item, Sub, SubTrigger, SubContent, Portal, CheckboxItem, ItemIndicator } = context ? Context : DropdownMenu;
  const { collisionPadding } = useLayerPlacement(context ? "Context menu" : "Dropdown");
  const row = cn(menuItemStyles, defaults, menuItemCorners, "[&>svg]:size-(--ds-icon-size) [&>svg]:shrink-0");
  return (
    <MenuSurfaceList>
      {items.map(({ value, label, description, separate, icon, shortcut, disabled, items: sub, checked }, index) => (
        <React.Fragment key={value}>
          {index !== 0 && separate && <Separator />}
          {sub?.length ? (
            <Sub>
              <SubTrigger disabled={disabled} textValue={label} className={row}>
                {icon}
                <span className="min-w-0 flex-1 wrap-anywhere">{label}</span>
                <ChevronRight aria-hidden />
              </SubTrigger>
              <Portal>
                <SubContent asChild aria-label={label} collisionPadding={collisionPadding}>
                  <MenuSurface
                    className={cn(
                      "grid min-w-0 w-max overflow-hidden outline-none",
                      context
                        ? "max-h-(--radix-context-menu-content-available-height) max-w-(--radix-context-menu-content-available-width)"
                        : "max-h-(--radix-dropdown-menu-content-available-height) max-w-(--radix-dropdown-menu-content-available-width)",
                    )}
                  >
                    <MenuActions context={context} defaults={defaults} items={sub} onAction={onAction} />
                  </MenuSurface>
                </SubContent>
              </Portal>
            </Sub>
          ) : checked !== undefined ? (
            <CheckboxItem
              checked={checked}
              disabled={disabled}
              className={row}
              textValue={label}
              onSelect={(e) => e.preventDefault()}
              onCheckedChange={() => onAction?.(value)}
            >
              {icon}
              <span className="min-w-0 flex-1 wrap-anywhere">{label}</span>
              <ItemIndicator>
                <Check className="size-(--ds-icon-size)" aria-hidden />
              </ItemIndicator>
            </CheckboxItem>
          ) : (
            <Item disabled={disabled} textValue={label} onSelect={() => onAction?.(value)} className={row}>
              {icon}
              <span className="grid min-w-0 flex-1 gap-(--ds-space-1)">
                {label}
                {description && <span className="text-body-xs text-fg-muted">{description}</span>}
              </span>
              {shortcut && <Kbd>{shortcut}</Kbd>}
            </Item>
          )}
        </React.Fragment>
      ))}
    </MenuSurfaceList>
  );
}

function MenuSurfaceList({ children }: React.PropsWithChildren) {
  return (
    <div
      data-slot="menu-viewport"
      className={cn(menuViewportStyles, "max-h-72 min-w-0 overflow-y-auto overscroll-contain")}
    >
      {children}
    </div>
  );
}

function Dropdown({
  label,
  children,
  items,
  disabled,
  onAction,
  open,
  onOpenChange,
  align = "start",
}: ActionMenuProps & {
  align?: "start" | "center" | "end";
}) {
  const defaults = useComponentClass("Dropdown");
  const placement = useLayerPlacement("Dropdown");
  return (
    <DropdownMenu.Root open={open} onOpenChange={onOpenChange}>
      <DropdownMenu.Trigger asChild disabled={disabled || !items.length} aria-label={label}>
        {children ?? (
          <Button type="button" variant="neutral" mode="outline">
            {label}
            <ChevronDown />
          </Button>
        )}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content asChild {...placement} align={align} aria-label={label}>
          <MenuSurface className="grid max-h-(--radix-dropdown-menu-content-available-height) min-w-40 max-w-(--radix-dropdown-menu-content-available-width) overflow-hidden outline-none">
            <MenuActions items={items} onAction={onAction} defaults={defaults} />
          </MenuSurface>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function ContextMenu({ label, children, items, disabled, onAction, open, onOpenChange }: ActionMenuProps) {
  const defaults = useComponentClass("Context menu");
  const { collisionPadding } = useLayerPlacement("Context menu");
  return (
    <Context.Root open={open} onOpenChange={onOpenChange}>
      <Context.Trigger asChild disabled={disabled || !items.length}>
        {children ?? (
          <Button type="button" variant="neutral" mode="outline">
            {label}
          </Button>
        )}
      </Context.Trigger>
      <Context.Portal>
        <Context.Content asChild collisionPadding={collisionPadding} aria-label={label}>
          <MenuSurface className="grid max-h-(--radix-context-menu-content-available-height) min-w-40 max-w-(--radix-context-menu-content-available-width) overflow-hidden outline-none">
            <MenuActions context items={items} onAction={onAction} defaults={defaults} />
          </MenuSurface>
        </Context.Content>
      </Context.Portal>
    </Context.Root>
  );
}

type InlineSelectProps = ListBoxProps & {
  renderValue?: (items: readonly Action[]) => React.ReactNode;
  name?: string;
  placeholder?: string;
  side?: "top" | "bottom";
  indicator?: React.ComponentProps<typeof SelectTrigger>["indicator"];
};

function InlineMultiple({
  label,
  items,
  disabled,
  placeholder = "Choose",
  name,
  side,
  emptyText,
  indicator: Indicator = ChevronDown,
  renderValue,
  value,
  defaultValue = [],
  onValueChange,
}: Extract<InlineSelectProps, { multiple: true }>) {
  const [selected, change] = useControlState(value, defaultValue, onValueChange);
  const [open, show] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const id = React.useId();
  const active = items.filter((item) => selected.includes(item.value));
  useFormReset(trigger, () => {
    show(false);
    if (value === undefined) change(defaultValue);
  });
  return (
    <Popover open={open && !disabled} onOpenChange={show}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          ref={trigger}
          variant="neutral"
          mode="outline"
          size="small"
          className="min-w-0 shrink"
          disabled={disabled}
          role="combobox"
          aria-label={label}
          aria-describedby={id + "-summary"}
          aria-haspopup="listbox"
          aria-controls={open ? id : undefined}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              show(true);
            }
          }}
        >
          <span className="min-w-0 truncate">
            {renderValue && active.length
              ? renderValue(active)
              : active.length > 1
                ? active.length + " selected"
                : (active[0]?.label ?? placeholder)}
          </span>
          <Indicator aria-hidden />
        </Button>
      </PopoverTrigger>
      <span hidden id={id + "-summary"}>
        {active.map((item) => item.label).join(", ") || placeholder}
      </span>
      <ListBox
        label={label}
        multiple
        popup={{ id, side }}
        items={items}
        value={selected}
        onValueChange={change}
        emptyText={emptyText}
      />
      {name &&
        active.map((item) => (
          <Input key={item.value} type="hidden" name={name} value={item.value} disabled={disabled || item.disabled} />
        ))}
    </Popover>
  );
}

function InlineSingle({
  label,
  items,
  placeholder = "Choose",
  side,
  indicator,
  renderValue,
  name,
  disabled,
  value,
  defaultValue,
  onValueChange,
}: Extract<InlineSelectProps, { multiple?: false }>) {
  const [selected, set] = useControlState(value, defaultValue ?? "", onValueChange);
  const ref = React.useRef<HTMLButtonElement>(null);
  useFormReset(ref, () => {
    if (value === undefined) set(defaultValue ?? "");
  });
  const item = items.find((option) => option.value === selected);
  return (
    <Select name={name} disabled={disabled} value={selected} onValueChange={set}>
      <SelectTrigger ref={ref} aria-label={label} size="xsmall" indicator={indicator}>
        <SelectValue placeholder={placeholder}>{item && renderValue ? renderValue([item]) : undefined}</SelectValue>
      </SelectTrigger>
      <SelectContent {...(side && { side })}>
        {items.map((item) => (
          <SelectItem key={item.value} disabled={item.disabled} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function InlineSelect(props: InlineSelectProps) {
  const defaults = useComponentClass("Inline select");
  return (
    <span data-slot="inline-select" className={cn("inline-flex min-w-0 max-w-full align-middle", defaults)}>
      {props.multiple ? <InlineMultiple {...props} /> : <InlineSingle {...props} />}
    </span>
  );
}

export { Dropdown, ContextMenu, InlineSelect };
export type { Action, ActionMenuProps, InlineSelectProps };
