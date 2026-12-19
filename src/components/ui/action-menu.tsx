"use client";

import * as React from "react";
import { DropdownMenu, ContextMenu as Context } from "radix-ui";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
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
};

type ActionMenuProps = {
  label: string;
  children?: React.ReactElement;
  items: readonly Action[];
  disabled?: boolean;
  onAction?: (key: string) => void;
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
  const Item = context ? Context.Item : DropdownMenu.Item;
  return (
    <MenuSurfaceList>
      {items.map(({ value, label, description, separate, icon, shortcut, disabled }, index) => (
        <React.Fragment key={value}>
          {index !== 0 && separate && <Separator />}
          <Item
            disabled={disabled}
            textValue={label}
            onSelect={() => onAction?.(value)}
            className={cn(menuItemStyles, defaults, menuItemCorners, "[&>svg]:size-(--ds-icon-size) [&>svg]:shrink-0")}
          >
            {icon}
            <span className="grid min-w-0 flex-1 gap-(--ds-space-1)">
              {label}
              {description && <span className="text-body-xs text-fg-muted">{description}</span>}
            </span>
            {shortcut && <Kbd>{shortcut}</Kbd>}
          </Item>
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
  onOpenChange,
  align = "start",
}: ActionMenuProps & {
  align?: "start" | "center" | "end";
}) {
  const defaults = useComponentClass("Dropdown");
  const placement = useLayerPlacement("Dropdown");
  return (
    <DropdownMenu.Root onOpenChange={onOpenChange}>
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

function ContextMenu({ label, children, items, disabled, onAction, onOpenChange }: ActionMenuProps) {
  const defaults = useComponentClass("Context menu");
  const { collisionPadding } = useLayerPlacement("Context menu");
  return (
    <Context.Root onOpenChange={onOpenChange}>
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

function InlineSelect({
  label,
  items,
  placeholder = "Choose",
  ...props
}: Pick<ActionMenuProps, "label" | "items" | "disabled"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (key: string) => void;
  name?: string;
  placeholder?: string;
}) {
  const defaults = useComponentClass("Inline select");
  return (
    <span data-slot="inline-select" className={cn("inline-flex min-w-0 max-w-full align-middle", defaults)}>
      <Select {...props}>
        <SelectTrigger aria-label={label} size="xsmall">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} disabled={item.disabled} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </span>
  );
}

export { Dropdown, ContextMenu, InlineSelect };
export type { Action, ActionMenuProps };
