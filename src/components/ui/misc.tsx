"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Separator } from "./separator";
import { useComponentClass } from "./component-defaults";

function Divider({ className, label, ...props }: React.ComponentProps<"div"> & { label?: React.ReactNode }) {
  const defaults = useComponentClass("Divider");
  if (!label) return <Separator decorative={false} className={cn(className, defaults)} {...props} />;
  return (
    <div
      data-slot="divider"
      role="separator"
      className={cn("flex items-center gap-3 text-overline-2xs text-fg-subtle", className, defaults)}
      {...props}
    >
      <Separator className="flex-1" />
      {label}
      <Separator className="flex-1" />
    </div>
  );
}

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  const defaults = useComponentClass("Kbd");
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex items-center justify-center rounded-xs bg-surface px-(--ds-space-2) py-(--ds-space-1) font-sans text-ui-xs text-fg-muted ring-1 ring-inset ring-line",
        className,
        defaults,
      )}
      {...props}
    />
  );
}

function Progress({
  value,
  marker,
  ticks,
  className,
  status = "primary",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  value: number;
  marker?: React.ReactNode;
  ticks?: number;
  status?: "primary" | "success" | "warning" | "danger";
}) {
  const defaults = useComponentClass("Progress");
  const percent = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  const fill = { primary: "bg-primary", success: "bg-success", warning: "bg-warning", danger: "bg-danger" }[status];
  if (ticks && Number.isInteger(ticks) && ticks > 1 && ticks <= 100) {
    const active = Math.round((percent / 100) * (ticks - 1));
    return (
      <div
        {...props}
        data-slot="progress"
        role="meter"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn("flex items-center justify-between", defaults)}
      >
        {Array.from({ length: ticks }, (_, i) => (
          <span key={i} className={cn("w-0.5 rounded-full", i === active ? ["h-6", fill] : "h-3 bg-track-strong")} />
        ))}
      </div>
    );
  }
  const bar = (
    <div
      {...props}
      data-slot="progress"
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("flex h-2 w-full overflow-hidden rounded-full bg-track", className, defaults)}
    >
      {children ?? (
        <div
          className={cn("h-full rounded-full transition-all duration-(--ds-duration-normal)", fill)}
          style={{ width: `${percent}%` }}
        />
      )}
    </div>
  );
  if (!marker) return bar;
  return (
    <div className="relative flex min-w-0 items-center py-(--ds-space-3)">
      {bar}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 flex items-center justify-end"
        style={{ width: `${percent}%` }}
      >
        <span className="inline-flex translate-x-1/2 rounded-full bg-surface p-(--ds-space-1) text-primary rtl:-translate-x-1/2 [&_svg]:size-(--ds-icon-field)">
          {marker}
        </span>
      </div>
    </div>
  );
}

export { Divider, Kbd, Progress };
