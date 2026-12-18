"use client";

import * as React from "react";
import { Select as SelectPrimitive } from "radix-ui";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { cn, focus } from "@/lib/utils";
import { Separator } from "./separator";
import { useComponentClass } from "./component-defaults";

const Select = SelectPrimitive.Root;
const SelectValue = SelectPrimitive.Value;
const SelectGroup = SelectPrimitive.Group;

const stockSizes = { default: "medium", sm: "small" } as const;

// Select and ColorField share the same perimeter at every stroke setting.
const menuTriggerStyles = cn(
  "bg-control shadow-control ring-(length:--ds-stroke) ring-inset ring-line outline-none",
  "hover:ring-line-strong focus-visible:ring-line-focus data-[state=open]:ring-line-focus",
);

function SelectTrigger({ className, children, size: sizeProp = "medium", ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger> & { size?: "medium" | "small" | "xsmall" | "default" | "sm" }) {
  const defaults = useComponentClass("Select");
  const size = sizeProp in stockSizes ? stockSizes[sizeProp as keyof typeof stockSizes] : sizeProp;
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        menuTriggerStyles,
        "group flex w-full items-center gap-2 text-left text-body-sm text-fg",
        focus,
        "transition-[color,background-color,box-shadow,scale] duration-(--ds-duration-fast) ease-tactile [&_svg]:size-(--ds-icon-size) [&_svg]:shrink-0 [&_svg]:[stroke-width:var(--ds-icon-stroke)]",
        "active:scale-(--ds-press-scale) disabled:pointer-events-none disabled:active:scale-100",
        "data-placeholder:text-fg-subtle [&>span]:min-w-0 [&>span]:flex-1 [&>span]:truncate",
        size === "medium" && "h-(--ds-size-control) rounded-lg pr-3 pl-3 max-md:h-(--ds-size-touch)",
        size === "small" && "h-(--ds-size-sm) rounded-md pr-3 pl-3",
        size === "xsmall" && "h-(--ds-size-xs) rounded-md pr-3 pl-2",
        className,
        defaults,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="size-(--ds-icon-size)! text-fg-muted transition-[color,rotate] duration-(--ds-duration-fast) ease-tactile group-data-[state=open]:rotate-180 group-hover:text-fg-muted" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

// The menu shadow includes the full outline in both themes.
const menuContentStyles = cn(
  "z-50 rounded-parent-2xl bg-floating shadow-menu",
  "animate-menu-in data-[state=closed]:animate-menu-out motion-reduce:animate-menu-fade-in motion-reduce:data-[state=closed]:animate-menu-fade-out",
);

function SelectContent({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        sideOffset={8}
        className={cn(
          menuContentStyles,
          "max-h-[min(var(--radix-select-content-available-height),320px)] w-(--radix-select-trigger-width) min-w-40 overflow-y-auto origin-(--radix-select-content-transform-origin)",
          className,
        )}
        {...props}
      >
        <SelectPrimitive.Viewport className="scroll-p-3 p-3">{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  const defaults = useComponentClass("Select");
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex cursor-pointer items-center gap-2 p-2 text-body-sm text-fg-muted select-none transition-colors duration-(--ds-duration-fast) ease-tactile not-first:mt-1",
        // Let the icon and label inside Radix ItemText share the option's gap.
        "[&>span]:contents",
        // The chosen item carries no tick: its stronger fill and full-ink text say it, and stay a step past a highlight.
        focus,
        "data-highlighted:bg-hover data-highlighted:text-fg data-[state=checked]:bg-selected data-[state=checked]:text-fg data-disabled:pointer-events-none data-disabled:text-fg-disabled",
        className,
        defaults,
        // The trigger owns its radius. Options follow the inset of the menu.
        "rounded-concentric-3",
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return <SelectPrimitive.Label className={cn("px-2 py-1 text-overline-xs text-fg-muted", className)} {...props} />;
}

function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return <SelectPrimitive.Separator asChild {...props}><Separator className={className} /></SelectPrimitive.Separator>;
}

function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton data-slot="select-scroll-up-button" className={cn("flex cursor-default items-center justify-center py-1 text-fg-subtle [&_svg]:size-4", className)} {...props}>
      <ChevronUpIcon />
    </SelectPrimitive.ScrollUpButton>
  );
}

function SelectScrollDownButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton data-slot="select-scroll-down-button" className={cn("flex cursor-default items-center justify-center py-1 text-fg-subtle [&_svg]:size-4", className)} {...props}>
      <ChevronDownIcon />
    </SelectPrimitive.ScrollDownButton>
  );
}

export {
  menuTriggerStyles,
  menuContentStyles,
  Select,
  SelectValue,
  SelectGroup,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
};
