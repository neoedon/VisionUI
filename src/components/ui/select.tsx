"use client";

import * as React from "react";
import { Select as SelectPrimitive } from "radix-ui";
import { ChevronDownIcon, ChevronUpIcon, type LucideIcon } from "lucide-react";
import { cn, focus, menuFocus } from "@/lib/utils";
import { Separator } from "./separator";
import { secondarySurfaces, useComponentPreset, useControlFocus, useComponentClass, useLayerPlacement } from "./component-defaults";

const Select = SelectPrimitive.Root;
const SelectValue = SelectPrimitive.Value;
const SelectGroup = SelectPrimitive.Group;

const stockSizes = { default: "medium", sm: "small" } as const;

// Select and ColorField share the same perimeter at every stroke setting.
const menuTriggerStyles = cn(
  "bg-control shadow-control ring-(length:--ds-stroke) ring-inset ring-line outline-none",
  "hover:ring-line-strong focus-visible:not-data-pointer-focus:ring-line-focus data-[state=open]:ring-line-focus",
);

function SelectTrigger({ className, children, indicator: Indicator = ChevronDownIcon, size: sizeProp = "medium", ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "medium" | "small" | "xsmall" | "default" | "sm";
  indicator?: LucideIcon;
}) {
  useControlFocus();
  const defaults = useComponentClass("Select");
  const preset = useComponentPreset();
  const invalid = props["aria-invalid"] === true || props["aria-invalid"] === "true";
  const size = sizeProp in stockSizes ? stockSizes[sizeProp as keyof typeof stockSizes] : sizeProp;
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-vision-focus=""
      className={cn(
        menuTriggerStyles,
        "group flex min-h-min w-full items-center gap-2 py-(--ds-space-1) text-left text-body-sm text-fg",
        focus,
        "data-pointer-focus:focus-visible:outline-none",
        // Radix opens on mouse down and measures this trigger for the menu.
        // Stop scaling before it measures, even while the pointer is held.
        "transition-[color,background-color,box-shadow] duration-(--ds-duration-fast) ease-tactile [&_svg]:size-(--ds-icon-size) [&_svg]:shrink-0 [&_svg]:[stroke-width:var(--ds-icon-stroke)]",
        "motion-safe:data-[state=closed]:transition-[color,background-color,box-shadow,scale] motion-safe:data-[state=closed]:active:scale-(--ds-press-scale)",
        "disabled:pointer-events-none disabled:active:scale-100",
        "data-placeholder:text-fg-muted [&>span:not(:last-child)]:min-w-0 [&>span:not(:last-child)]:flex-1 [&>span:not(:last-child)]:truncate aria-invalid:ring-danger",
        size === "medium" && "h-(--ds-size-control) rounded-lg pr-3 pl-3 max-md:h-(--ds-size-touch)",
        size === "small" && "h-(--ds-size-sm) rounded-md pr-3 pl-3",
        size === "xsmall" && "h-(--ds-size-xs) rounded-md pr-3 pl-2",
        !invalid && !props.disabled && secondarySurfaces[preset],
        preset && "disabled:bg-subtle disabled:text-fg-disabled disabled:shadow-none",
        preset === "astryx:butter" && "rounded-sm",
        // Butter's medium action uses the larger UI line box. Keep the field's
        // body type while allowing its row to grow on the same vertical rhythm.
        preset === "astryx:butter" && size === "medium" && "leading-(--ds-text-ui-md--line-height)",
        preset === "astryx:gothic" && "rounded-2xl",
        className,
        defaults,
      )}
      {...props}
    >
      {children}
      {/* Keep a stable slot while the chevron turns, including rapid reopen. */}
      <SelectPrimitive.Icon className="grid shrink-0 place-items-center">
        <Indicator aria-hidden className="size-(--ds-icon-size)! text-fg-muted transition-[color,rotate] duration-(--ds-duration-fast) ease-tactile group-data-[state=open]:rotate-180 group-hover:text-fg-muted" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

// The menu shadow includes the full outline in both themes.
const menuFrame = "z-50 rounded-parent-2xl bg-floating shadow-menu";
const menuContentStyles = cn(
  menuFrame,
  "animate-menu-in data-[state=closed]:animate-menu-out motion-reduce:animate-menu-fade-in motion-reduce:data-[state=closed]:animate-menu-fade-out",
);
// Select aligns its width with its trigger. Preserve option hit boxes from the first frame.
const anchoredMenuStyles = cn(menuFrame, "animate-menu-fade-in data-[state=closed]:animate-menu-fade-out");

// All menu viewports share one spacing step. Two steps can exceed the 8px
// ceiling at relaxed densities. The menu shadow occupies no layout space.
const menuViewportStyles = "scroll-p-1 p-1";
const menuItemStyles = cn(
  "relative flex min-w-0 cursor-pointer items-center gap-2 p-2 text-body-sm text-fg-muted wrap-anywhere select-none transition-colors duration-(--ds-duration-fast) ease-tactile not-first:mt-1",
  "data-highlighted:bg-hover data-highlighted:text-fg data-[state=checked]:bg-selected data-[state=checked]:text-fg data-disabled:pointer-events-none data-disabled:text-fg-disabled",
  menuFocus,
);
const menuItemCorners = "rounded-concentric-1";

// Browsers shrink radii when the opposing curves cannot fit a short row.
// Step the parent down through approved sizes before that happens. CSS owns
// the radius and the concentric inset, even when an item wraps or resizes.
const menuCorners = ["rounded-parent-2xl", "rounded-parent-xl", "rounded-parent-lg", "rounded-parent-md"] as const;

function MenuSurface({ className, ref, anchored, ...props }: React.ComponentProps<"div"> & { anchored?: boolean }) {
  const host = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => host.current!, []);
  const [index, setIndex] = React.useState(0);
  React.useLayoutEffect(() => {
    const root = host.current;
    if (!root || index === menuCorners.length - 1) return;
    const check = () => {
      const items = root.querySelectorAll<HTMLElement>('[role=option], [role^=menuitem], [data-slot=menu-viewport] > [role=status]');
      for (const item of items) {
        if (!item.offsetHeight) continue;
        const css = getComputedStyle(item);
        const radius = parseFloat(css.borderTopLeftRadius);
        // Tall multiline options can fit the diameter while their text still crosses the curve.
        const x = Math.max(0, radius - parseFloat(css.paddingLeft));
        const y = Math.max(0, radius - parseFloat(css.paddingTop));
        if (radius * 2 > Math.min(parseFloat(css.height), parseFloat(css.width)) || Math.hypot(x, y) > radius) {
          setIndex(index + 1);
          return;
        }
      }
    };
    check();
    const resize = new ResizeObserver(check);
    resize.observe(root);
    const content = new MutationObserver(check);
    content.observe(root, { childList: true, subtree: true });
    return () => { resize.disconnect(); content.disconnect(); };
  }, [index]);
  return <div {...props} ref={host} className={cn(anchored ? anchoredMenuStyles : menuContentStyles, className, "p-0", menuCorners[index])} />;
}

function SelectContent({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Content>) {
  const placement = useLayerPlacement("Select");
  const menu = useComponentClass("Select menu");
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        {...placement}
        {...props}
        asChild
      >
        <MenuSurface anchored className={cn(
          "max-h-[min(var(--radix-select-content-available-height),var(--ds-select-max-height-md))] w-(--radix-select-trigger-width) min-w-40 overflow-hidden",
          className,
          menu,
        )}>
          <SelectPrimitive.Viewport data-slot="menu-viewport" className={menuViewportStyles}>{children}</SelectPrimitive.Viewport>
        </MenuSurface>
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
        menuItemStyles,
        // Let the icon and label inside Radix ItemText share the option's gap.
        "[&>span]:contents",
        className,
        defaults,
        // The trigger owns its radius. Options follow the inset of the menu.
        menuItemCorners,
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
  MenuSurface,
  menuViewportStyles,
  menuItemStyles,
  menuItemCorners,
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
