"use client";

import * as React from "react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "./badge";
import { Card, CardContent } from "./card";
import { useComponentClass } from "./component-defaults";
import { Progress } from "./misc";
import { RollingNumber } from "./rolling-number";
import { Typography } from "./surface";

type NumberProps = {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  value: number;
  locale?: string;
  format?: Intl.NumberFormatOptions;
  animated?: boolean;
};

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
