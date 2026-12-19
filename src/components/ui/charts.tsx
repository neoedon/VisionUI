"use client";

import * as React from "react";
import { cn, focus } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Card, CardContent, CardHeader } from "./card";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { Button } from "./button";
import { EmptyState, Typography } from "./surface";
import { Progress } from "./misc";

type Datum = { label: string; value: number; compare?: number; colorIndex?: number };
type ChartProps = {
  label: string;
  data: readonly Datum[];
  format?: (value: number) => string;
  series?: readonly [string, string];
  max?: number;
  onInspect?: (item: Datum) => void;
};
type Cartesian = ChartProps & { compact?: boolean };
type Point = { x: number; y: number };
const formatValue = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 2 });
// Use the theme's five chart colors, then two distinct slots for a full week.
const categoryColors = [
  "text-chart-1",
  "text-chart-2",
  "text-chart-3",
  "text-chart-4",
  "text-chart-5",
  "text-neutral",
  "text-caution",
];

function categoryColor({ colorIndex }: Datum, position: number) {
  const index = colorIndex !== undefined && Number.isInteger(colorIndex) && colorIndex >= 0 ? colorIndex : position;
  return categoryColors[index % categoryColors.length];
}

function LegendDot({ color, column }: { color: string; column?: boolean }) {
  return <span aria-hidden data-slot="chart-legend-dot"
    className={cn("size-2 shrink-0 bg-current", color, column ? "rounded-t-xs" : "rounded-full")} />;
}

const clamp = (x: number, max: number) => Math.max(0, Math.min(max, x));

function Widget({
  title,
  description,
  action,
  children,
}: React.PropsWithChildren<{
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
}>) {
  const defaults = useComponentClass("Widget");
  return (
    <Card role="group" aria-label={title} className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3) p-5", defaults)}>
      <CardHeader className="flex-wrap items-center p-0" title={title} description={description} action={action} />
      <CardContent data-slot="widget" className="grid min-w-0 grid-cols-1 gap-[inherit] p-0">
        {children}
      </CardContent>
    </Card>
  );
}

function ChartIndicator({ x, y, secondary = false }: Point & { secondary?: boolean }) {
  const defaults = useComponentClass("Chart indicator");
  return (
    <span
      aria-hidden
      data-slot="chart-indicator"
      className={cn(
        "pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-surface",
        secondary ? "bg-current text-fg" : "bg-primary-action",
        defaults,
      )}
      style={{ left: x + "%", top: y + "%" }}
    />
  );
}
function ChartCrosshair({ x, y }: { x: number; y?: number }) {
  const defaults = useComponentClass("Chart crosshair");
  return (
    <span
      aria-hidden
      data-slot="chart-crosshair"
      className={cn("pointer-events-none absolute inset-0 text-fg-subtle", defaults)}
    >
      <span className="absolute inset-y-0 w-px bg-current" style={{ left: x + "%" }} />
      {y !== undefined && <span className="absolute inset-x-0 h-px bg-current" style={{ top: y + "%" }} />}
    </span>
  );
}
function ChartTooltip({
  x,
  y,
  title,
  values,
  onDismiss,
}: Point & { title: string; values: string[]; onDismiss?: () => void }) {
  const defaults = useComponentClass("Chart tooltip");
  return (
    <Tooltip open disableHoverableContent>
      <TooltipTrigger asChild>
        <span aria-hidden className="pointer-events-none absolute" style={{ left: x + "%", top: y + "%" }} />
      </TooltipTrigger>
      <TooltipContent
        updatePositionStrategy="always"
        className={cn("pointer-events-none grid gap-(--ds-space-1)", defaults)}
        onEscapeKeyDown={onDismiss}
      >
        <span>{title}</span>
        {values.map((s, i) => (
          <span key={i}>{s}</span>
        ))}
      </TooltipContent>
    </Tooltip>
  );
}

function useInspection({ data, label, onInspect }: ChartProps) {
  const [index, set] = React.useState<number | null>(null);
  const current = index === null || !data.length ? null : clamp(index, data.length - 1);
  const clear = () => set(null);
  const inspect = (i: number) => {
    const next = clamp(i, data.length - 1);
    if (next === index || !data[next]) return;
    set(next);
    onInspect?.(data[next]);
  };
  const bind = {
    tabIndex: 0,
    role: "group",
    "aria-label": label + " · Use arrow keys to inspect",
    onFocus: () => inspect(current ?? 0),
    onBlur: clear,
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") clear();
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        clear();
        return;
      }
      const next: Record<string, number> = {
        Home: 0,
        End: data.length - 1,
        ArrowLeft: (current ?? 1) - 1,
        ArrowRight: (current ?? -1) + 1,
        ArrowDown: (current ?? 1) - 1,
        ArrowUp: (current ?? -1) + 1,
      };
      if (Object.hasOwn(next, e.key)) {
        e.preventDefault();
        inspect(next[e.key]);
      }
    },
  };
  return { current, inspect, clear, bind };
}

function PlotLayer({ children }: React.PropsWithChildren) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      {children}
    </svg>
  );
}

function Plot({
  mode,
  defaults,
  ...props
}: Cartesian & { mode: "line" | "area" | "bar" | "composed"; defaults?: string }) {
  const { data, label, compact, max = 0, format = formatValue, series = ["Current", "Previous"] } = props;
  const { current, inspect, clear, bind } = useInspection(props);
  if (!data.length) return <EmptyState title={"No data for " + label} />;
  const bars = mode === "bar" || mode === "composed";
  const showComparisonPoints = mode === "composed" && !compact;
  const values = data.flatMap((d) => (d.compare === undefined ? [d.value] : [d.value, d.compare]));
  const compare = data.some((d) => d.compare !== undefined);
  const lo = compact ? Math.min(...values) : Math.min(...values, 0);
  const peak = Math.max(max, ...values);
  const hi = !compact && peak === lo ? lo + 1 : peak;
  const span = hi - lo || 1;
  const n = data.length;
  const x = (i: number) => (n === 1 ? 50 : bars ? ((i + 0.5) * 100) / n : (i * 100) / (n - 1));
  const y = (v: number) => (hi === lo ? 50 : ((hi - v) * 100) / span);
  const baseline = y(0);
  const lines = (second: boolean) => {
    const points = data.map((d, i) => {
      const v = second ? d.compare : d.value;
      return v === undefined ? null : x(i) + "," + y(v);
    });
    const segments = points
      .join(" ")
      .split(/ {2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    return segments.map((points, i) => (
      <g key={i} fill="none" strokeLinejoin="round" strokeLinecap="round"
        strokeDasharray={second && mode !== "composed" ? "4 4" : undefined}>
        {/* Separate the trace from columns even when the primary and foreground match. */}
        {second && bars && (
          <polyline points={points} vectorEffect="non-scaling-stroke" strokeWidth="4" className="stroke-line-inverse" />
        )}
        <polyline
          points={points}
          vectorEffect="non-scaling-stroke"
          strokeWidth="2"
          className={second ? "stroke-fg" : "stroke-primary-action"}
        />
      </g>
    ));
  };
  const selected = current === null ? null : data[current];
  const describe = (d: Datum) => [
    format(d.value) + (compare ? " " + series[0] : ""),
    ...(d.compare === undefined ? [] : [format(d.compare) + " " + series[1]]),
  ];
  const point = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect(),
      fraction = (e.clientX - rect.left) / rect.width;
    inspect(bars ? Math.floor(fraction * n) : Math.round(fraction * (n - 1)));
  };
  const ticks = Array.from({ length: 5 }, (_, i) => hi - (span * i) / 4);
  return (
    <div
      data-slot={mode + "-chart"}
      className={cn(
        "grid min-w-0 gap-(--ds-space-2) text-body-xs text-fg-muted",
        compact && "w-16 shrink-0",
        bars && "[&_[data-bar]]:w-(--ds-chart-bar-width-md)",
        defaults,
      )}
    >
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-(--ds-space-2)">
          <Typography variant="label">{label}</Typography>
          {compare && (
            <span className="flex flex-wrap gap-(--ds-space-3)">
              <span className="inline-flex items-center gap-(--ds-space-1)">
                <LegendDot color="text-primary-action" column={bars} />
                {series[0]}
              </span>
              <span className="inline-flex items-center gap-(--ds-space-1)">
                <LegendDot color="text-fg" />
                {series[1]}
              </span>
            </span>
          )}
        </div>
      )}
      <div
        className={
          compact
            ? "flex min-w-0"
            : "grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-(--ds-space-2)"
        }
      >
        {!compact && (
          <div
            aria-hidden
            className="my-(--ds-space-2) flex min-w-0 flex-col items-end justify-between text-right tabular-nums"
          >
            {ticks.map((value, i) => (
              <span key={i} className="block h-0">
                <span data-tick="" className="block -translate-y-1/2">
                  {format(value)}
                </span>
              </span>
            ))}
          </div>
        )}
        <div
          data-analytics-plot={compare && !bars ? "" : undefined}
          {...bind}
          onPointerMove={point}
          onPointerDown={point}
          className={cn(
            "relative min-w-0 flex-1 touch-pan-y rounded-sm",
            compact ? "h-8" : "my-(--ds-space-2) h-44",
            focus,
          )}
        >
          <PlotLayer>
            {!compact &&
              ticks.map((_, i) => (
                <line
                  key={i}
                  x1="0"
                  x2="100"
                  y1={(i * 100) / (ticks.length - 1)}
                  y2={(i * 100) / (ticks.length - 1)}
                  vectorEffect="non-scaling-stroke"
                  className="stroke-line"
                />
              ))}
            {mode === "area" && (
              <polygon
                points={
                  x(0) +
                  "," +
                  baseline +
                  " " +
                  data.map((d, i) => x(i) + "," + y(d.value)).join(" ") +
                  " " +
                  x(n - 1) +
                  "," +
                  baseline
                }
                className="fill-primary-subtle-stronger"
              />
            )}
            {!bars && lines(false)}
          </PlotLayer>
          {/* CSS corners stay circular outside the stretched SVG. Keep the comparison above the bars. */}
          {bars && (
            <div aria-hidden className="absolute inset-0 flex">
              {data.map((d, i) => (
                <div key={i} className="relative min-w-0 flex-1">
                  <span
                    data-bar=""
                    style={{
                      top: Math.min(baseline, y(d.value)) + "%",
                      height: Math.abs(y(d.value) - baseline) + "%",
                    }}
                    className={cn(
                      "absolute inset-x-0 mx-auto rounded-t-lg",
                      mode === "composed" || i === (current ?? n - 1) ? "bg-primary-action" : "bg-track-strong",
                    )}
                  />
                </div>
              ))}
            </div>
          )}
          {compare && <PlotLayer>{lines(true)}</PlotLayer>}
          {showComparisonPoints &&
            data.map((d, i) => d.compare !== undefined && (
              <ChartIndicator key={i} x={x(i)} y={y(d.compare)} secondary />
            ))}
          {n === 1 && !bars && <ChartIndicator x={x(0)} y={y(data[0].value)} />}
          {current !== null && selected && (
            <>
              <ChartCrosshair x={x(current)} />
              {!bars && n !== 1 && <ChartIndicator x={x(current)} y={y(selected.value)} />}
              {selected.compare !== undefined && !showComparisonPoints && (
                <ChartIndicator x={x(current)} y={y(selected.compare)} secondary />
              )}
              <ChartTooltip
                x={x(current)}
                y={y(selected.value)}
                title={selected.label}
                values={describe(selected)}
                onDismiss={clear}
              />
            </>
          )}
          <span className="sr-only" aria-live="polite">
            {selected && [selected.label, ...describe(selected)].join(", ")}
          </span>
        </div>
        {!compact && (
          <div
            aria-hidden
            className="col-start-2 grid min-w-0"
            style={{ gridTemplateColumns: "repeat(" + (bars ? n : 3) + ", minmax(0,1fr))" }}
          >
            {data.map((d, i) => {
              if (bars)
                return (
                  <span key={i} data-bar-label="" className="min-w-0 truncate text-center">
                    {d.label}
                  </span>
                );
              if (i === (n - 1) / 2)
                return (
                  <span key={i} className="col-start-2 truncate text-center">
                    {d.label}
                  </span>
                );
              if (i === 0)
                return (
                  <span key={i} className="col-start-1 truncate">
                    {d.label}
                  </span>
                );
              if (i === n - 1)
                return (
                  <span key={i} className="col-start-3 truncate text-right">
                    {d.label}
                  </span>
                );
              return null;
            })}
          </div>
        )}
      </div>
    </div>
  );
}
function AreaChart(props: Cartesian) {
  return <Plot mode="area" {...props} defaults={useComponentClass("Area chart")} />;
}
function BarChart(props: Cartesian) {
  return <Plot mode="bar" {...props} defaults={useComponentClass("Bar chart")} />;
}
function LineChart(props: Cartesian) {
  return <Plot mode="line" {...props} defaults={useComponentClass("Line chart")} />;
}
function ComposedChart(props: Cartesian) {
  return <Plot mode="composed" {...props} defaults={useComponentClass("Composed chart")} />;
}

function LiveChart({ capacity = 24, ...props }: Cartesian & { capacity?: number }) {
  const defaults = useComponentClass("Live chart");
  const [paused, freeze] = React.useState<readonly Datum[] | null>(null);
  const visible = (paused ?? props.data).slice(-Math.max(1, capacity));
  return (
    <div data-slot="live-chart" className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
      <LineChart {...props} data={visible} />
      <Button
        type="button"
        size="small"
        variant="neutral"
        mode="outline"
        aria-pressed={!!paused}
        onClick={() => freeze(paused ? null : [...visible])}
      >
        {paused ? "Resume feed" : "Pause feed"}
      </Button>
    </div>
  );
}
const turn = 2 * Math.PI;
function polar(angle: number, distance: number): Point {
  return { x: 50 + Math.sin(angle) * distance, y: 50 - Math.cos(angle) * distance };
}

// Adjacent slices share exact endpoints. Wide dashed strokes left a gap at noon.
function PieSlice({ start, end }: { start: number; end: number }) {
  const r = 46;
  if (end <= start) return null;
  if (end - start === 1) return <circle cx={50} cy={50} r={r} fill="currentColor" />;
  const a = polar(start * turn, r);
  const b = polar((end % 1) * turn, r);
  return (
    <path
      fill="currentColor"
      d={`M50 50 L${a.x} ${a.y} A${r} ${r} 0 ${end - start > 0.5 ? 1 : 0} 1 ${b.x} ${b.y} Z`}
    />
  );
}

function Orbit({ mode, defaults, ...props }: ChartProps & { mode: "pie" | "radial" | "radar"; defaults?: string }) {
  const { data, label, format = formatValue, max = 0 } = props;
  const { current, bind, inspect, clear } = useInspection(props);
  const n = data.length,
    values = data.map((d) => Math.max(0, d.value));
  const sum = values.reduce((a, b) => a + b, 0);
  if (!n || (!sum && mode === "pie") || (n < 3 && mode === "radar"))
    return <EmptyState title={"Not enough data for " + label} />;
  const peak = Math.max(1, ...values, max);
  const colors = data.map(categoryColor);
  const angle = (i: number) => (i * turn) / n;
  const coords = values.map((value, i) => polar(angle(i), (44 * value) / peak));
  const start: number[] = [];
  let offset = 0;
  for (const value of values) {
    start.push(offset / (sum || 1));
    offset += value;
  }
  const thickness = 36 / n;
  const radius = (i: number) => 45 - thickness * (i + 0.5);
  const locate = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(),
      x = ((e.clientX - r.left) * 100) / r.width - 50,
      y = ((e.clientY - r.top) * 100) / r.height - 50;
    const fraction = (Math.atan2(x, -y) / turn + 1) % 1;
    if (mode === "pie") inspect(start.findLastIndex((offset) => offset <= fraction));
    else if (mode === "radar") inspect(Math.round(fraction * n) % n);
    else inspect(Math.floor((45 - Math.hypot(x, y)) / thickness));
  };
  function anchor(i: number) {
    if (mode === "pie") return polar((start[i] + values[i] / sum / 2) * turn, 30);
    if (mode === "radial") return polar((values[i] / peak) * turn, radius(i));
    return coords[i];
  }
  return (
    <div data-slot={mode + "-chart"} className={cn("grid min-w-0 gap-(--ds-space-3)", defaults)}>
      <Typography variant="label">{label}</Typography>
      <div {...bind} className={cn("relative mx-auto aspect-square w-full max-w-56 rounded-lg", focus)}>
        <svg
          viewBox="0 0 100 100"
          aria-hidden
          className="size-full touch-pan-y overflow-visible"
          onPointerDown={locate}
          onPointerMove={locate}
        >
          {mode === "radar" ? (
            <>
              {[11, 22, 33, 44].map((r) => (
                <polygon
                  key={r}
                  className="stroke-line"
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                  points={values
                    .map((_, i) => polar(angle(i), r))
                    .map((p) => p.x + "," + p.y)
                    .join(" ")}
                />
              ))}
              {values.map((_, i) => {
                const p = polar(angle(i), 44);
                return (
                  <line
                    key={i}
                    x1={50}
                    y1={50}
                    x2={p.x}
                    y2={p.y}
                    vectorEffect="non-scaling-stroke"
                    className="stroke-line"
                  />
                );
              })}
              <polygon
                className="fill-primary-subtle-stronger stroke-primary-action"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                points={coords.map((p) => p.x + "," + p.y).join(" ")}
              />
              {coords.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={i === current ? 3 : 1.5} className="fill-primary-action" />
              ))}
            </>
          ) : (
            values.map((v, i) => {
              const color = cn(colors[i], current !== null && i !== current && "opacity-50");
              if (mode === "pie") {
                return (
                  <g key={i} className={color}>
                    <PieSlice start={start[i]} end={start[i + 1] ?? 1} />
                  </g>
                );
              }
              return (
                <g key={i} transform="rotate(-90 50 50)" className={color}>
                  <circle
                    fill="none"
                    cx={50}
                    cy={50}
                    r={radius(i)}
                    className="stroke-track"
                    strokeWidth={thickness * 0.8}
                  />
                  {v > 0 && (
                    <circle
                      fill="none"
                      cx={50}
                      cy={50}
                      r={radius(i)}
                      pathLength={100}
                      stroke="currentColor"
                      strokeWidth={thickness * 0.8}
                      strokeDasharray={(v / peak) * 100 + " 100"}
                    />
                  )}
                </g>
              );
            })
          )}
        </svg>
        {current !== null && (
          <>
            <ChartTooltip
              {...anchor(current)}
              title={data[current].label}
              values={[format(data[current].value)]}
              onDismiss={clear}
            />
            <span className="sr-only" aria-live="polite">
              {data[current].label} {format(data[current].value)}
            </span>
          </>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-(--ds-space-2)">
        {data.map((d, i) => (
          <Button
            key={i}
            type="button"
            variant="neutral"
            mode={current === i ? "soft" : "ghost"}
            size="xsmall"
            aria-pressed={current === i}
            onClick={() => (current === i ? clear() : inspect(i))}
            onKeyDown={(e) => {
              if (e.key === "Escape") clear();
            }}
          >
            {mode !== "radar" && <LegendDot color={colors[i]} />}
            {d.label} · {format(d.value)}
          </Button>
        ))}
      </div>
    </div>
  );
}

function PieChart(props: ChartProps) {
  return <Orbit mode="pie" {...props} defaults={useComponentClass("Pie chart")} />;
}
function RadialChart(props: ChartProps) {
  return <Orbit mode="radial" {...props} defaults={useComponentClass("Radial chart")} />;
}
function RadarChart(props: ChartProps) {
  return <Orbit mode="radar" {...props} defaults={useComponentClass("Radar chart")} />;
}

function StackedMeter({
  label,
  data,
  max = 0,
  format = formatValue,
}: Pick<ChartProps, "label" | "data" | "max" | "format">) {
  const defaults = useComponentClass("Stacked meter");
  const progress = useComponentClass("Progress");
  const items = data.map((d, i) => ({ label: d.label, value: Math.max(0, d.value), color: categoryColor(d, i) }));
  const sum = items.reduce((acc, d) => acc + d.value, 0),
    total = Math.max(sum, max, 1);
  const legend = max > sum ? [...items, { label: "Free", value: max - sum, color: cn("bg-track", progress) }] : items;
  return (
    <div data-slot="stacked-meter" className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
      <Typography variant="label">{label}</Typography>
      <Progress value={(sum * 100) / total} aria-label={label} aria-valuetext={format(sum) + " of " + format(total)}>
        {items.map((d, i) => (
          <span
            key={i}
            className={cn("h-full bg-current", d.color)}
            style={{ width: (100 * d.value) / total + "%" }}
          />
        ))}
      </Progress>
      <div className="flex flex-wrap gap-(--ds-space-3) text-body-xs text-fg-muted">
        {legend.map((d, i) => (
          <span key={i} className="inline-flex items-center gap-(--ds-space-2)">
            <LegendDot color={d.color} />
            {d.label}, {format(d.value)}
          </span>
        ))}
      </div>
    </div>
  );
}
export {
  Widget,
  ChartIndicator,
  ChartCrosshair,
  ChartTooltip,
  AreaChart,
  BarChart,
  LineChart,
  ComposedChart,
  LiveChart,
  PieChart,
  RadialChart,
  RadarChart,
  StackedMeter,
};
export type { Datum, ChartProps };
