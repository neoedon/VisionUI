"use client";

import * as React from "react";
import { Inbox } from "lucide-react";
import { cn, focus } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Button } from "./button";
import { Badge, type Status } from "./badge";

function Surface({
  tone = "surface",
  className,
  ...props
}: React.ComponentProps<"div"> & { tone?: "surface" | "subtle" | "raised" | "floating" }) {
  const defaults = useComponentClass("Surface");
  const background = { surface: "bg-surface", subtle: "bg-subtle", raised: "bg-raised", floating: "bg-floating" };
  return (
    <div
      data-slot="surface"
      {...props}
      className={cn(
        "grid min-w-0 gap-(--ds-space-3) rounded-xl p-(--ds-space-4) text-fg",
        background[tone],
        className,
        defaults,
      )}
    />
  );
}

const typeStyles = {
  title: "text-heading-5 text-fg",
  heading: "text-heading-6 text-fg",
  body: "text-body-sm text-fg",
  caption: "text-body-xs text-fg-muted",
  code: "font-mono text-body-xs text-fg",
  label: "text-ui-sm text-fg",
};
function Typography({
  variant = "body",
  as,
  children,
  ...props
}: {
  variant?: keyof typeof typeStyles;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "code";
  children: React.ReactNode;
} & Pick<React.HTMLAttributes<HTMLElement>, "id" | "role" | "aria-live">) {
  const defaults = useComponentClass("Typography");
  const Element =
    as ??
    (variant === "code"
      ? "code"
      : variant === "heading"
        ? "h4"
        : variant === "title"
          ? "h3"
          : variant === "label"
            ? "span"
            : "p");
  return (
    <Element {...props} data-slot="typography" className={cn("min-w-0 wrap-anywhere", typeStyles[variant], defaults)}>
      {children}
    </Element>
  );
}

function ScrollShadow({
  children,
  label,
  horizontal,
  className,
}: React.PropsWithChildren<{
  label: string;
  horizontal?: boolean;
  className?: string;
}>) {
  const defaults = useComponentClass("Scroll shadow");
  const host = React.useRef<HTMLDivElement>(null);
  const [edges, set] = React.useState({ start: false, end: false });
  React.useLayoutEffect(() => {
    const el = host.current!;
    const read = () => {
      const pos = horizontal ? Math.abs(el.scrollLeft) : el.scrollTop;
      const max = horizontal ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
      const start = pos > 1,
        end = pos < max - 1;
      set((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    const observer = new ResizeObserver(read);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener("scroll", read);
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, [horizontal]);
  return (
    <div
      ref={host}
      data-slot="scroll-shadow"
      data-start={edges.start}
      data-end={edges.end}
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "min-w-0 overflow-auto overscroll-contain rounded-lg",
        focus,
        horizontal
          ? [
              "data-[start=true]:mask-l-from-80% data-[end=true]:mask-r-from-80% rtl:data-[start=true]:mask-r-from-80% rtl:data-[end=true]:mask-l-from-80%",
            ]
          : "max-h-40 data-[start=true]:mask-t-from-80% data-[end=true]:mask-b-from-80%",
        className,
        defaults,
      )}
    >
      <div className={cn("flex gap-(--ds-space-3)", horizontal ? "w-max items-center" : "flex-col")}>{children}</div>
    </div>
  );
}

function EmptyState({
  title,
  description,
  icon,
  action,
  variant = "default",
  fullHeight,
  size = "medium",
  children,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
  variant?: "default" | "outline" | "minimal" | "subtle";
  fullHeight?: boolean;
  size?: "small" | "medium";
}) {
  const defaults = useComponentClass("Empty state");
  return (
    <Surface
      tone={variant === "subtle" ? "subtle" : "surface"}
      className={cn(
        "place-items-center text-center",
        variant === "outline" && "ring-1 ring-line ring-inset",
        variant === "minimal" && "bg-transparent",
        fullHeight && "h-full content-center",
        size === "small" && "gap-(--ds-space-2) p-(--ds-space-2)",
        defaults,
      )}
    >
      {icon ?? (variant !== "minimal" && <Inbox aria-hidden className="size-(--ds-icon-field) text-fg-muted" />)}
      <Typography variant={size === "small" ? "label" : "heading"}>{title}</Typography>
      {description && <Typography variant="caption">{description}</Typography>}
      {children}
      {action}
    </Surface>
  );
}

function ActionBar({
  label,
  count,
  children,
  onClear,
}: React.PropsWithChildren<{ label: string; count: number; onClear?: () => void }>) {
  const defaults = useComponentClass("Action bar");
  if (!count) return null;
  return (
    <Surface
      role="group"
      aria-label={label}
      tone="floating"
      className={cn("flex flex-wrap items-center shadow-menu", defaults)}
    >
      <Badge aria-live="polite">{count} selected</Badge>
      {children}
      {onClear && (
        <Button type="button" size="small" variant="neutral" mode="ghost" onClick={onClear}>
          Clear
        </Button>
      )}
    </Surface>
  );
}

function Timeline({
  label,
  items,
  reverse,
  layout = "list",
}: {
  layout?: "list" | "compact" | "split" | "centered";
  label: string;
  reverse?: boolean;
  items: readonly {
    id: string;
    title: string;
    time: string;
    description?: string;
    status?: Status;
    current?: boolean;
    icon?: React.ReactNode;
    content?: React.ReactNode;
    actions?: React.ReactNode;
  }[];
}) {
  const defaults = useComponentClass("Timeline");
  return (
    <ol
      data-slot="timeline"
      aria-label={label}
      className={cn("grid min-w-0", layout === "compact" ? "gap-(--ds-space-2)" : "gap-(--ds-space-4)", defaults)}
    >
      {(reverse ? [...items].reverse() : items).map((item, index) => (
        <li
          key={item.id}
          aria-current={item.current ? "step" : undefined}
          className={cn(
            "flex flex-wrap items-start gap-(--ds-space-3)",
            layout === "centered" && "flex-col items-center text-center",
            layout === "split" && "grid grid-cols-2",
            layout === "compact" && "gap-(--ds-space-2)",
          )}
        >
          <div
            className={cn(
              "flex min-w-0 flex-wrap items-center gap-(--ds-space-2)",
              layout === "split" && (index % 2 ? "order-last" : "justify-end"),
            )}
          >
            {item.icon}
            <Badge status={item.status} dot>
              {item.time}
            </Badge>
          </div>
          <div
            className={cn(
              "grid min-w-0 flex-1 gap-(--ds-space-1)",
              layout === "split" && index % 2 && "text-end justify-items-end",
              layout === "centered" && "justify-items-center",
            )}
          >
            <Typography variant="label">{item.title}</Typography>
            {item.description && <Typography variant="caption">{item.description}</Typography>}
            {item.content}
            {item.actions}
          </div>
        </li>
      ))}
    </ol>
  );
}

export { Surface, Typography, ScrollShadow, EmptyState, ActionBar, Timeline };
