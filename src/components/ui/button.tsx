"use client";

import * as React from "react";
import { X } from "lucide-react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, focus } from "@/lib/utils";
import { Tooltip } from "./tooltip";
import { secondarySurfaces, useComponentPreset, useControlFocus, useComponentClass, usePillButtons } from "./component-defaults";

// The white button: raised off whatever it sits on by a fine ring and a crisp drop, not a border or a grey fill.
const secondary = "bg-control text-fg shadow-button not-disabled:[&_svg]:text-fg-subtle hover:bg-control-hover";

// A faded light button still glows like a live one in dark mode, so it goes solid grey instead.
const solidDisabledDark = "dark:disabled:bg-control dark:disabled:text-fg-disabled dark:disabled:opacity-100 dark:disabled:shadow-none";

const buttonBase = cva(
  [
    // Rest, selection and hover share the same geometry, including nested toggles.
    "group relative inline-flex min-h-min shrink-0 items-center justify-center py-(--ds-space-1) whitespace-nowrap",
    focus,
    "transition-[color,background-color,box-shadow,filter,scale] duration-(--ds-duration-fast) ease-tactile",
    "[&_svg]:pointer-events-none [&_svg]:size-(--ds-icon-size) [&_svg]:shrink-0 [&_svg]:[stroke-width:var(--ds-icon-stroke)]",
    "disabled:pointer-events-none disabled:opacity-60 disabled:active:scale-100",
  ],
  {
    variants: {
      variant: { primary: "", neutral: "", danger: "", link: "" },
      mode: { solid: "", outline: "", soft: "", ghost: "", raised: secondary },
      size: {
        medium: "h-(--ds-size-control) gap-(--ds-space-3) rounded-button px-4 text-ui-sm has-[>svg:first-child]:pl-3 max-md:h-(--ds-size-touch)",
        small: "h-(--ds-size-sm) gap-(--ds-space-2) rounded-button-sm px-4 text-ui-sm has-[>svg:first-child]:pl-3",
        xsmall: "h-(--ds-size-xs) gap-(--ds-space-2) rounded-button-sm px-2 text-ui-sm",
        xxsmall: "h-(--ds-size-2xs) gap-(--ds-space-2) rounded-button-sm px-2 text-ui-sm",
      },
      // The squeeze gets deeper as the target gets smaller.
      flat: { true: "", false: "" },
      iconOnly: { true: "min-w-min px-(--ds-space-1) not-disabled:[&_svg]:text-fg-muted has-[>svg:first-child]:pl-(--ds-space-1) active:scale-(--ds-icon-press-scale) disabled:opacity-40", false: "active:scale-(--ds-press-scale)" },
    },
    compoundVariants: [
      // primary
      { variant: "primary", mode: "solid", class: cn("bg-primary-action text-primary-foreground shadow-primary hover:bg-primary-action-hover", solidDisabledDark) },
      { variant: ["primary", "neutral", "danger"], mode: "solid", iconOnly: true, class: "not-disabled:[&_svg]:text-inherit" },
      { variant: "primary", mode: ["outline", "soft"], class: "bg-control text-primary shadow-button hover:bg-control-hover" },
      { variant: "primary", mode: "ghost", class: "bg-transparent text-primary hover:bg-primary-subtle" },
      // neutral
      { variant: "neutral", mode: "solid", class: cn("bg-inverse text-fg-inverse shadow-inverse hover:bg-inverse-hover", solidDisabledDark) },
      { variant: "neutral", mode: ["outline", "soft"], class: secondary },
      { variant: "neutral", mode: ["outline", "soft", "raised"], iconOnly: true, class: "not-disabled:[&_svg]:text-fg-muted" },
      { variant: "neutral", mode: "ghost", class: "bg-transparent text-fg-muted hover:bg-hover hover:text-fg" },
      // danger: solid is the final confirm, outline the softer trigger that opens it
      { variant: "danger", mode: "solid", class: "bg-danger text-white shadow-danger hover:shadow-md" },
      { variant: "danger", mode: "outline", class: "bg-control text-danger-fg shadow-button hover:bg-danger-subtle" },
      { variant: "danger", mode: "soft", class: "bg-danger-subtle text-danger-fg ring-1 ring-inset ring-danger-line hover:bg-danger-line" },
      { variant: "danger", mode: "ghost", class: "bg-transparent text-danger-fg hover:bg-danger-subtle" },
      // text link
      { variant: "link", class: "bg-transparent text-primary underline-offset-4 hover:underline" },
      // icon-only squares
      { iconOnly: true, size: "medium", class: "w-(--ds-size-control) max-md:w-(--ds-size-touch)" },
      { iconOnly: true, size: "small", class: "w-(--ds-size-sm)" },
      { iconOnly: true, size: "xsmall", class: "w-(--ds-size-xs)" },
      { iconOnly: true, size: "xxsmall", class: "w-(--ds-size-2xs)" },
      // flat: no shadow and no squeeze. White buttons take a plain 1px line for their edge instead.
      { flat: true, class: "shadow-none active:scale-100" },
      { flat: true, mode: "raised", class: "ring-1 ring-inset ring-line hover:ring-line-strong" },
      { flat: true, variant: ["primary", "neutral"], mode: ["outline", "soft"], class: "ring-1 ring-inset ring-line hover:ring-line-strong" },
      { flat: true, variant: "danger", mode: "outline", class: "ring-1 ring-inset ring-line hover:ring-line-strong" },
    ],
    defaultVariants: { variant: "primary", mode: "solid", size: "medium", iconOnly: false, flat: false },
  },
);

type BaseProps = VariantProps<typeof buttonBase>;
type StockVariant = "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
type StockSize = "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg";
type ButtonVariantOptions = {
  variant?: BaseProps["variant"] | StockVariant;
  mode?: BaseProps["mode"];
  size?: BaseProps["size"] | StockSize;
  iconOnly?: boolean | null;
  flat?: boolean | null;
  className?: string;
};

const stockVariants: Record<StockVariant, { variant: NonNullable<BaseProps["variant"]>; mode?: BaseProps["mode"] }> = {
  default: { variant: "primary", mode: "solid" },
  destructive: { variant: "danger", mode: "solid" },
  outline: { variant: "neutral", mode: "outline" },
  secondary: { variant: "neutral", mode: "soft" },
  ghost: { variant: "neutral", mode: "ghost" },
  link: { variant: "link" },
};

const stockSizes: Record<StockSize, { size: NonNullable<BaseProps["size"]>; iconOnly?: boolean }> = {
  default: { size: "medium" },
  lg: { size: "medium" },
  sm: { size: "small" },
  xs: { size: "xxsmall" },
  icon: { size: "medium", iconOnly: true },
  "icon-lg": { size: "medium", iconOnly: true },
  "icon-sm": { size: "small", iconOnly: true },
  "icon-xs": { size: "xxsmall", iconOnly: true },
};

function resolveButton({ variant, mode, size, iconOnly, flat }: ButtonVariantOptions) {
  const v = variant && variant in stockVariants ? stockVariants[variant as StockVariant] : undefined;
  const s = size && size in stockSizes ? stockSizes[size as StockSize] : undefined;
  return {
    variant: v ? v.variant : (variant as BaseProps["variant"]),
    mode: mode ?? v?.mode,
    size: s ? s.size : (size as BaseProps["size"]),
    iconOnly: iconOnly ?? s?.iconOnly,
    flat,
  };
}

/** Supports VisionUI and shadcn props. Layout rows keep their own geometry. */
function buttonVariants(options: ButtonVariantOptions = {}, preset?: string, pill = false) {
  const { className } = options;
  const resolved = resolveButton(options);
  const { variant = "primary", mode = "solid", size = "medium", iconOnly, flat } = resolved;
  const secondaryMode = mode === "outline" || mode === "soft";
  const label = !iconOnly && (mode === "solid" || secondaryMode);
  const appearance = preset && variant !== "link" && cn(
    !pill && preset === "astryx:neutral" && "rounded-xl",
    !pill && preset === "astryx:gothic" && "rounded-2xl",
    !pill && preset === "astryx:butter" && "rounded-sm",
    label && (size === "medium" || size === "small") && preset === "astryx:matcha" && "px-(--ds-space-5)",
    label && size === "medium" && preset === "astryx:butter" && "text-ui-md",
    !flat && secondaryMode && variant === "neutral" && secondarySurfaces[preset],
    !flat && secondaryMode && variant === "primary" && [
      preset === "astryx:butter" && "shadow-primary",
      (preset === "astryx:stone" || preset === "astryx:y2k") && "shadow-none ring-(length:--ds-stroke) ring-inset ring-line-strong",
      (preset === "astryx:gothic" || preset === "astryx:matcha") && "shadow-none",
    ],
    !flat && variant === "primary" && mode === "solid" && [
      preset === "astryx:stone" && "shadow-xs",
      preset === "astryx:matcha" && "shadow-sm",
      (preset === "astryx:gothic" || preset === "astryx:y2k") && "shadow-none",
      "enabled:active:shadow-none",
    ],
    variant === "danger" && mode === "ghost" && "text-danger-fg",
    variant === "danger" && mode === "solid" && [
      "bg-danger-subtle text-danger-fg shadow-none enabled:active:shadow-none",
      flat ? "hover:shadow-none" : "hover:shadow-control",
      preset === "astryx:y2k" && "ring-(length:--ds-stroke) ring-inset ring-danger-line",
    ],
  );
  return buttonBase({ ...resolved, class: [appearance, className] });
}

type ButtonProps = React.ComponentProps<"button"> &
  Omit<ButtonVariantOptions, "className"> & {
    asChild?: boolean;
    layout?: "row" | "content" | "stack" | "rail";
    tooltip?: string;
  };

function Button({ className, variant, mode, size, iconOnly, flat, asChild, layout, tooltip, children, ...props }: ButtonProps) {
  useControlFocus();
  const defaults = useComponentClass("Button");
  const preset = useComponentPreset();
  const pill = usePillButtons();
  const Comp = asChild ? Slot.Root : "button";
  // An icon-free label needs the same intrinsic block size as a field with a chevron.
  // Keep the measuring box inside the label so it adds neither width nor an icon gap.
  const plainLabel = !asChild && !layout && !iconOnly && (typeof children === "string" || typeof children === "number");
  const button = (
    <Comp
      data-slot="button"
      data-vision-focus=""
      data-variant={variant}
      data-size={size}
      className={cn(
        buttonVariants({ variant, mode, size, iconOnly, flat }, layout ? undefined : preset, pill),
        "data-pointer-focus:focus-visible:outline-none",
        variant === "neutral" && mode === "ghost" && "aria-pressed:bg-selected",
        layout && layout !== "rail" && "h-auto min-w-0 text-left whitespace-normal [overflow-wrap:anywhere] max-md:h-auto",
        !iconOnly && !layout && (size === "small" || size === "medium" || !size) && "has-[>svg:last-child]:pr-(--ds-space-3)",
        layout === "rail" && "h-auto flex-col rounded-xl px-(--ds-space-2) py-(--ds-space-3) text-ui-xs aria-[current=page]:bg-raised aria-[current=page]:shadow-sm aria-[current=page]:hover:bg-control-hover lg:aspect-square lg:p-0 [&_svg]:size-(--ds-icon-field)",
        layout === "row" && "aria-[current=page]:bg-selected aria-[current=page]:text-fg w-full justify-between rounded-lg p-(--ds-space-2) has-[>svg:first-child]:pl-(--ds-space-2) aria-[current=location]:bg-selected aria-[current=location]:text-fg",
        layout === "content" && "px-0 text-fg has-[>svg:first-child]:pl-0 has-[>svg:last-child]:px-(--ds-space-1)",
        layout === "stack" && "flex-col items-stretch justify-start p-(--ds-space-1) text-fg has-[>svg:first-child]:pl-(--ds-space-1)",
        className,
        defaults,
        // Swatch stacks are inset panels. A pill would put their corner labels outside the fill.
        layout === "stack" && "rounded-parent-2xl",
      )}
      {...props}
    >
      {plainLabel ? <span className="inline-flex items-center before:size-(--ds-icon-size) before:max-w-0">{children}</span> : children}
    </Comp>
  );
  return tooltip ? <Tooltip content={tooltip}>{button}</Tooltip> : button;
}

function CloseButton({ size = "xsmall", className, ...props }: Omit<ButtonProps, "children" | "iconOnly" | "asChild">) {
  const defaults = useComponentClass("Close button");
  return <Button type="button" aria-label="Close" variant="neutral" mode="ghost" data-slot="close-button"
    size={size} iconOnly {...props} className={cn(className, defaults)}><X /></Button>;
}

export { Button, buttonVariants, CloseButton };
