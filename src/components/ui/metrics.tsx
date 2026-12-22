"use client";

import * as React from "react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "./badge";
import { Card, CardContent } from "./card";
import { useComponentClass } from "./component-defaults";
import { Progress } from "./misc";
import { Typography } from "./surface";

type NumberProps = {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  value: number;
  locale?: string;
  format?: Intl.NumberFormatOptions;
  animated?: boolean;
};

type Place = { key: string; type: string; text: string; digit: boolean };

// The units column stays the units column when grouping changes. Keep the
// localized glyphs from Intl, including non-Latin digits and accounting signs.
function numberPlaces(parts: Intl.NumberFormatPart[]): Place[] {
  const counts = new Map<string, number>();
  const places: Place[] = [];
  for (const { type, value } of parts.slice().reverse()) {
    const digit = type === "integer" || type === "fraction";
    const glyphs = digit ? Array.from(value) : [value];
    for (let i = glyphs.length - 1; i >= 0; i--) {
      const position = counts.get(type) ?? 0;
      counts.set(type, position + 1);
      places.push({ key: type + (type === "fraction" ? i : position), type, text: glyphs[i], digit });
    }
  }
  return places.reverse();
}

type Column = Place & { from?: string; flipped?: boolean; entering?: boolean; leaving?: boolean; up?: boolean };
function changePlaces(before: Column[], next: Place[], up: boolean): Column[] {
  const prior = new Map(before.map((place) => [place.key, place]));
  const columns: Column[] = next.map((place) => {
    const old = prior.get(place.key);
    if (!old) return { ...place, entering: true, up };
    if (old.text === place.text) return old.leaving ? { ...old, leaving: false } : old;
    if (!place.digit) return place;
    // A continuous drag retargets the incoming face. Reversing direction
    // swaps the two faces, so CSS can reverse the transition in flight.
    const continuing = old.up === up && old.from !== undefined;
    return {
      ...place, up,
      from: continuing ? old.from : old.text,
      flipped: continuing ? old.flipped : !old.flipped,
    };
  });
  // Keep removed places beside their original neighbours until their tracks close.
  const indices = new Map(next.map((place, i) => [place.key, i]));
  let index = columns.length;
  for (let i = before.length - 1; i >= 0; i--) {
    const place = before[i];
    const position = indices.get(place.key);
    if (position !== undefined) index = position;
    else columns.splice(index, 0, { ...place, leaving: true, entering: false });
  }
  return columns;
}

// Each place settles independently. A late carry must not stall the next
// turn of the units column while someone continues to drag the slider.
const NumberColumn = React.memo(function NumberColumn({
  column, settle,
}: { column: Column; settle: (key: string) => void }) {
  const { key, type, text, digit, from, flipped, entering, leaving, up } = column;
  const root = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    if (!root.current || (!entering && !leaving && from === undefined)) return;
    let current = true;
    const animations = root.current.getAnimations({ subtree: true });
    // With reduced motion or zero duration there are no transitions to await.
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (current) settle(key);
    });
    return () => { current = false; };
  }, [key, from, flipped, entering, leaving, settle]);

  return (
    <span
      ref={root}
      data-number-part={type}
      className={cn(
        "grid shrink-0 motion-safe:transition-all motion-safe:duration-(--ds-duration-normal) motion-safe:ease-tactile",
        leaving ? "grid-cols-[minmax(0,0fr)] opacity-0" : "grid-cols-[minmax(0,1fr)]",
        entering && "motion-safe:starting:grid-cols-[minmax(0,0fr)] motion-safe:starting:opacity-0",
      )}
    >
      <span className={cn("grid min-w-0 overflow-hidden", digit && (from !== undefined || entering) && "mask-t-from-80% mask-b-from-80%")}>
        {from !== undefined && (
          <span
            key={flipped ? "a" : "b"}
            className={cn(
              "col-start-1 row-start-1 opacity-0 motion-safe:transition motion-safe:duration-(--ds-duration-normal) motion-safe:ease-out",
              up ? "-translate-y-full" : "translate-y-full",
            )}
          >
            {from}
          </span>
        )}
        <span
          key={flipped ? "b" : "a"}
          className={cn(
            "col-start-1 row-start-1",
            digit && "motion-safe:transition motion-safe:duration-(--ds-duration-normal) motion-safe:ease-out",
            digit && (from !== undefined || entering) &&
              (up ? "motion-safe:starting:translate-y-full" : "motion-safe:starting:-translate-y-full"),
          )}
        >
          {text}
        </span>
      </span>
    </span>
  );
});

function RollingNumber({ value, parts }: { value: number; parts: Intl.NumberFormatPart[] }) {
  const text = parts.map((part) => part.value).join("");
  const [frame, setFrame] = React.useState<{ value: number; text: string; columns: Column[] }>(
    () => ({ value, text, columns: numberPlaces(parts) }),
  );
  if (frame.text !== text) {
    const next = numberPlaces(parts);
    setFrame({
      value, text,
      columns: frame.value === value ? next : changePlaces(frame.columns, next, value > frame.value),
    });
  }
  const settle = React.useCallback((key: string) => {
    setFrame((prev) => ({
      ...prev,
      columns: prev.columns.flatMap((place) => {
        if (place.key !== key) return place;
        if (place.leaving) return [];
        const { type, text, digit, flipped } = place;
        return { key, type, text, digit, flipped };
      }),
    }));
  }, []);

  return (
    <span className="relative inline-block">
      <span aria-hidden dir="ltr" data-slot="number-roll" className="pointer-events-none inline-flex whitespace-pre-wrap select-none forced-colors:invisible">
        {frame.columns.map((column) => <NumberColumn key={column.key} column={column} settle={settle} />)}
      </span>
      {/* Keep a single, selectable localized string for copy and assistive technology. */}
      <span className="absolute inset-0 text-transparent whitespace-nowrap forced-colors:text-fg">{text}</span>
    </span>
  );
}

function NumberValue({ value, locale = "en-US", format, prefix, suffix, animated = false }: NumberProps) {
  const defaults = useComponentClass("Number value");
  const parts = Number.isFinite(value) ? new Intl.NumberFormat(locale, format).formatToParts(value) : null;
  return (
    <span data-slot="number-value" className={cn("tabular-nums", defaults)}>
      {prefix}
      {!parts ? "—" : animated ? <RollingNumber value={value} parts={parts} /> : parts.map((part, i) => (
        <span data-number-part={part.type} key={i}>{part.value}</span>
      ))}
      {suffix}
    </span>
  );
}

function TrendChip({
  change,
  lowerIsBetter = false,
  locale,
  prefix,
  suffix,
  indicator,
}: {
  change: number;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  indicator?: React.ReactNode;
  lowerIsBetter?: boolean;
  locale?: string;
}) {
  const defaults = useComponentClass("Trend chip");
  const up = change > 0;
  const Icon = change === 0 ? Minus : up ? TrendingUp : TrendingDown;
  return (
    <Badge
      data-slot="trend-chip"
      status={change === 0 ? "neutral" : up !== lowerIsBetter ? "success" : "danger"}
      className={defaults}
    >
      {indicator ?? <Icon aria-hidden />}
      <NumberValue
        locale={locale}
        value={change}
        prefix={prefix}
        suffix={suffix}
        format={{ style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }}
      />
    </Badge>
  );
}

type KPIProps = NumberProps & {
  label: string;
  change?: number;
  lowerIsBetter?: boolean;
  note?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  inlineChart?: React.ReactNode;
  children?: React.ReactNode;
};
function KPI({ label, change, lowerIsBetter, note, children, icon, action, inlineChart, ...number }: KPIProps) {
  const defaults = useComponentClass("KPI");
  return (
    <Card role="group" aria-label={label}>
      <CardContent data-slot="kpi" className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
        <div className="flex flex-wrap items-center gap-(--ds-space-2)">
          {icon}
          <Typography variant="caption">{label}</Typography>
          {action}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-(--ds-space-2)">
          <Typography variant="title">
            <NumberValue animated {...number} />
          </Typography>
          {inlineChart}
          {change !== undefined && <TrendChip change={change} lowerIsBetter={lowerIsBetter} locale={number.locale} />}
        </div>
        {children}
        {note && <Typography variant="caption">{note}</Typography>}
      </CardContent>
    </Card>
  );
}

function KPIGroup({
  items,
  label,
  orientation = "horizontal",
}: {
  items: readonly (KPIProps & { id?: string })[];
  label: string;
  orientation?: "horizontal" | "vertical";
}) {
  const defaults = useComponentClass("KPI group");
  return (
    <div role="group" aria-label={label} className="@container/kpi min-w-0">
      <div
        data-slot="kpi-group"
        className={cn(
          "grid min-w-0 grid-cols-1 gap-(--ds-space-3)",
          orientation === "horizontal" && "@md/kpi:grid-cols-2 @3xl/kpi:grid-cols-3",
          defaults,
        )}
      >
        {items.map(({ id, ...item }) => (
          <KPI key={id ?? item.label} {...item} />
        ))}
      </div>
    </div>
  );
}

type ScaleProps = { label: string; value: number; min?: number; max?: number; hideValue?: boolean };
function scale(value: number, min: number, max: number) {
  const end = max > min ? max : min + 1;
  const bounded = Math.max(min, Math.min(end, Number.isFinite(value) ? value : min));
  return { end, bounded, percent: ((bounded - min) * 100) / (end - min) };
}

function Meter({
  label,
  value,
  min = 0,
  max = 100,
  hideValue,
  low,
  high,
}: ScaleProps & { low?: number; high?: number }) {
  const defaults = useComponentClass("Meter");
  const { bounded, end, percent } = scale(value, min, max);
  const status =
    high !== undefined && bounded >= high ? "danger" : low !== undefined && bounded <= low ? "warning" : "primary";
  return (
    <div
      data-slot="meter"
      role="meter"
      aria-label={label}
      aria-valuenow={bounded}
      aria-valuemin={min}
      aria-valuemax={end}
      className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}
    >
      <div className="flex flex-wrap items-center justify-between gap-(--ds-space-2)">
        <Typography variant="label">{label}</Typography>
        {!hideValue && <NumberValue value={bounded} />}
      </div>
      <Progress aria-hidden value={percent} status={status} />
    </div>
  );
}

function ProgressCircle({
  label,
  value,
  min = 0,
  max = 100,
  hideValue,
  indeterminate,
}: ScaleProps & { indeterminate?: boolean }) {
  const defaults = useComponentClass("Progress circle");
  const { bounded, end, percent } = scale(value, min, max);
  return (
    <span
      data-slot="progress-circle"
      role="progressbar"
      aria-label={label}
      aria-valuenow={indeterminate ? undefined : bounded}
      aria-valuemin={min}
      aria-valuemax={end}
      className={cn("relative inline-grid size-16 place-items-center text-ui-xs text-fg", defaults)}
    >
      <svg
        viewBox="0 0 48 48"
        className={cn("absolute inset-0 size-full -rotate-90", indeterminate && "motion-safe:animate-spin")}
        fill="none"
        aria-hidden
      >
        <circle cx="24" cy="24" r="21" strokeWidth="4" className="stroke-track" />
        {(percent > 0 || indeterminate) && (
          <circle
            cx="24"
            cy="24"
            r="21"
            pathLength="100"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={(indeterminate ? 25 : percent) + " 100"}
            className="stroke-primary"
          />
        )}
      </svg>
      {!hideValue && !indeterminate && Math.round(percent) + "%"}
    </span>
  );
}

export { NumberValue, TrendChip, KPI, KPIGroup, Meter, ProgressCircle };
export type { KPIProps };
