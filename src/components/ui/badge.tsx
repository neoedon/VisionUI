"use client";

import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { useComponentClass, useComponentPreset } from "./component-defaults";
import { RollingNumber } from "./rolling-number";

type Status = "neutral" | "primary" | "success" | "warning" | "danger" | "info" | "highlight" | "caution";

const tones: Record<Status, Record<"solid" | "tint" | "soft" | "outline", string>> = {
  neutral: { solid: "bg-inverse text-fg-inverse", tint: "bg-neutral-line text-neutral-fg", soft: "bg-control text-fg-muted shadow-button", outline: "text-neutral-fg ring-neutral-line" },
  primary: { solid: "bg-primary-action text-primary-foreground", tint: "bg-primary-subtle-strong text-fg", soft: "bg-primary-subtle text-primary shadow-badge", outline: "text-primary ring-primary-subtle-stronger" },
  success: { solid: "bg-success-subtle text-success-fg ring-inset ring-(length:--ds-stroke) ring-success-line", tint: "bg-success-line text-success-fg", soft: "bg-success-subtle text-success-fg shadow-badge", outline: "text-success-fg ring-success-line" },
  warning: { solid: "bg-warning-subtle text-warning-fg ring-inset ring-(length:--ds-stroke) ring-warning-line", tint: "bg-warning-line text-warning-fg", soft: "bg-warning-subtle text-warning-fg shadow-badge", outline: "text-warning-fg ring-warning-line" },
  danger: { solid: "bg-danger-subtle text-danger-fg ring-inset ring-(length:--ds-stroke) ring-danger-line", tint: "bg-danger-line text-danger-fg", soft: "bg-danger-subtle text-danger-fg shadow-badge", outline: "text-danger-fg ring-danger-line" },
  info: { solid: "bg-info-subtle text-info-fg ring-inset ring-(length:--ds-stroke) ring-info-line", tint: "bg-info-line text-info-fg", soft: "bg-info-subtle text-info-fg shadow-badge", outline: "text-info-fg ring-info-line" },
  highlight: { solid: "bg-highlight-subtle text-highlight-fg ring-inset ring-(length:--ds-stroke) ring-highlight-line", tint: "bg-highlight-line text-highlight-fg", soft: "bg-highlight-subtle text-highlight-fg shadow-badge", outline: "text-highlight-fg ring-highlight-line" },
  caution: { solid: "bg-caution-subtle text-caution-fg ring-inset ring-(length:--ds-stroke) ring-caution-line", tint: "bg-caution-line text-caution-fg", soft: "bg-caution-subtle text-caution-fg shadow-badge", outline: "text-caution-fg ring-caution-line" },
};

const badgeBase = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full whitespace-nowrap tabular-nums transition duration-(--ds-duration-normal) [&_svg]:shrink-0",
  {
    variants: {
      size: {
        small: "gap-(--ds-space-2) px-2 text-overline-2xs [&_svg]:size-3",
        medium: "gap-(--ds-space-2) px-2 text-ui-xs [&_svg]:size-3",
      },
      variant: { solid: "", tint: "", soft: "", outline: "bg-transparent ring-1 ring-inset" },
    },
    defaultVariants: { size: "medium", variant: "tint" },
  },
);

type VisionUIVariant = "solid" | "tint" | "soft" | "outline";
type StockVariant = "default" | "secondary" | "destructive" | "outline" | "ghost" | "link";

const stockVariants: Record<StockVariant, { variant: VisionUIVariant; status: Status; extra?: string }> = {
  default: { variant: "solid", status: "primary" },
  secondary: { variant: "soft", status: "neutral" },
  destructive: { variant: "solid", status: "danger" },
  outline: { variant: "outline", status: "neutral" },
  ghost: { variant: "soft", status: "neutral", extra: "bg-transparent shadow-none" },
  link: { variant: "soft", status: "primary", extra: "bg-transparent shadow-none underline-offset-4 hover:underline" },
};

function resolveBadge(variant: VisionUIVariant | StockVariant | null | undefined, status: Status | undefined) {
  const stock = variant && variant in stockVariants && variant !== "outline" ? stockVariants[variant as StockVariant] : undefined;
  if (variant === "outline") return { variant: "outline" as const, status: status ?? "neutral", extra: undefined };
  if (stock) return { variant: stock.variant, status: status ?? stock.status, extra: stock.extra };
  return { variant: (variant as VisionUIVariant | null | undefined) ?? "tint", status: status ?? "neutral", extra: undefined };
}

type BadgeVariantOptions = {
  size?: VariantProps<typeof badgeBase>["size"];
  variant?: VisionUIVariant | StockVariant | null;
  status?: Status;
  className?: string;
};

/** Accepts the VisionUI variants (solid, tint, soft, outline + status) and the stock shadcn ones (default, secondary, destructive, outline, ghost, link). */
function badgeVariants({ size, variant, status, className }: BadgeVariantOptions = {}) {
  const r = resolveBadge(variant, status);
  return cn(
    badgeBase({ size, variant: r.variant }),
    tones[r.status][r.variant],
    r.extra,
    "py-(--ds-space-1)",
    className,
  );
}

type CountOptions = {
  count?: number;
  max?: number;
  ring?: boolean;
};

const integers = new Intl.NumberFormat("en-US", { useGrouping: false });

function CountBadge({
  count, max = 99, ring, dot, children, className, ...props
}: React.ComponentProps<"span"> & CountOptions & { count: number; dot?: boolean }) {
  const total = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const limit = Number.isFinite(max) && max >= 1 ? Math.floor(max) : 99;
  const anchor = React.useRef<HTMLSpanElement>(null);
  const [frame, setFrame] = React.useState({ total, last: total, phase: "idle" });
  if (frame.total !== total) {
    // Keep the last positive reading through the exit. A burst shares one cue.
    const arrival = ring && total > frame.total;
    setFrame({ total, last: total || frame.last, phase: arrival ? (frame.phase === "idle" ? "ring" : frame.phase) : "idle" });
  }
  React.useLayoutEffect(() => {
    if (frame.phase === "idle" || !anchor.current) return;
    let current = true;
    const motion = anchor.current.getAnimations({ subtree: true })
      .filter((a) => "transitionProperty" in a && a.transitionProperty === "translate");
    Promise.allSettled(motion.map((a) => a.finished)).then(() => {
      if (current) setFrame((prev) => ({ ...prev, phase: motion.length && prev.phase === "ring" ? "return" : "idle" }));
    });
    return () => { current = false; };
  }, [frame.phase]);

  const value = Math.min(frame.last, limit);
  const parts = integers.formatToParts(value);
  if (frame.last > limit) parts.push({ type: "literal", value: "+" });
  const corner = cn(
    "pointer-events-none col-start-3 row-start-1 self-start justify-self-start",
    dot ? "-ms-1 mt-2" : "-ms-2",
  );
  return (
    <span {...props} data-slot="count-badge" className="isolate inline-grid shrink-0 grid-cols-[1fr_auto_1fr] items-center">
      <span
        ref={anchor}
        className={cn(
          "col-start-2 row-start-1 inline-flex py-(--ds-space-3)",
          ring && "motion-safe:[&_svg]:transition-transform motion-safe:[&_svg]:duration-(--ds-duration-fast) motion-safe:[&_svg]:ease-in-out",
          ring && frame.phase === "ring" && "motion-safe:[&_svg]:-translate-x-1 motion-safe:[&_svg]:scale-(--ds-icon-press-scale)",
        )}
      >
        {children}
      </span>
      {/* Measure the widest reading in the actual badge font, padding and density. */}
      <span aria-hidden className={cn(corner, className, !dot && "px-(--ds-space-2)", "invisible")}>{!dot && integers.format(limit) + "+"}</span>
      <span aria-hidden className={cn(corner, "z-1 grid")}>
        {!dot && (
          <span className={cn(className, "invisible col-start-1 row-start-1 aspect-square justify-self-start p-(--ds-space-1)")}>0</span>
        )}
        <span
          data-slot="badge"
          className={cn(
            className, "col-start-1 row-start-1", !dot && (value >= 10 || frame.last > limit) && "px-(--ds-space-2)",
            "transition-[opacity,scale,visibility] ease-tactile motion-reduce:transition-none",
            total ? "duration-(--ds-duration-enter)" : "invisible scale-(--ds-icon-press-scale) opacity-0 duration-(--ds-duration-exit)",
          )}
        >
          {!dot && <RollingNumber key={total ? "visible" : "hidden"} value={value} parts={parts} />}
        </span>
      </span>
      <span role="status" aria-atomic="true" className="sr-only">{total}</span>
    </span>
  );
}

const badgeShapes: Partial<Record<string, string>> = {
  "astryx:neutral": "rounded-xl",
  "astryx:gothic": "rounded-2xl",
  "astryx:y2k": "rounded-sm",
  "astryx:butter": "rounded-sm px-(--ds-space-3)",
};

function Badge({
  className,
  size,
  variant,
  status,
  dot,
  count,
  max,
  ring,
  asChild,
  children,
  ...props
}: React.ComponentProps<"span"> & Omit<BadgeVariantOptions, "className"> & CountOptions & { dot?: boolean; asChild?: boolean }) {
  const defaults = useComponentClass("Badge");
  const shape = badgeShapes[useComponentPreset()];
  if (count !== undefined) {
    const indicator = badgeVariants({
      size: size ?? "small", variant: variant ?? "solid", status,
      className: cn("h-auto min-w-max p-(--ds-space-1)", className, defaults),
    });
    return (
      <CountBadge {...props} count={count} max={max} ring={ring} dot={dot} className={indicator}>
        {children}
      </CountBadge>
    );
  }
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp data-slot="badge" data-variant={variant} className={badgeVariants({ size, variant, status, className: cn(shape, className, defaults) })} {...props}>
      {asChild ? children : (
        <>
          {dot && <span className="size-1 rounded-full bg-current" />}
          {children}
        </>
      )}
    </Comp>
  );
}

/** Sentence-case status pill used in tables and lists. */
function StatusBadge({ className, status = "neutral", ...props }: React.ComponentProps<"span"> & { status?: Status }) {
  const defaults = useComponentClass("Status badge");
  const shape = badgeShapes[useComponentPreset()];
  const dot: Record<Status, string> = {
    neutral: "bg-neutral", primary: "bg-primary", success: "bg-success", warning: "bg-warning",
    danger: "bg-danger", info: "bg-info", highlight: "bg-highlight", caution: "bg-caution",
  };
  return (
    <span
      data-slot="status-badge"
      className={cn("inline-flex items-center gap-2 rounded-full bg-control px-2 py-(--ds-space-1) text-ui-xs text-fg-muted tabular-nums shadow-button", shape, className, defaults)}
      {...props}
    >
      <span className={cn("size-2 rounded-full", dot[status])} />
      {props.children}
    </span>
  );
}

export { Badge, badgeVariants, StatusBadge, type Status };
