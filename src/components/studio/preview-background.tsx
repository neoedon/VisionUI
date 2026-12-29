"use client";

import * as React from "react";
import { Contrast } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, focus } from "@/lib/utils";
import { ColorSwatch } from "@/components/ui/color-swatch";
import { Card } from "@/components/ui/card";
import { componentSamples } from "./component-samples";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ComponentName } from "@/design-system/component-docs";
import { semanticTokens, type TokenMap } from "@/design-system/tokens";
import { useTheme } from "./theme-provider";

export function SampleHost({ name, children }: React.PropsWithChildren<{ name: ComponentName }>) {
  const { host: Host } = componentSamples[name];
  return Host ? <Host>{children}</Host> : children;
}

export function Preview({ name, compact = false }: { name: ComponentName; compact?: boolean }) {
  const { usage, wide } = componentSamples[name];
  return (
    <div className={cn("flex min-w-0 flex-1 items-center justify-center text-body-sm",
      compact ? "py-(--ds-space-2)" : "py-(--ds-space-8)")}>
      <div className={cn("min-w-0", wide && "w-full", wide === true && !compact && "@xl/stage:w-2/3 @3xl/stage:w-1/2")}>
        {compact ? <SampleHost name={name}>{usage}</SampleHost> : usage}
      </div>
    </div>
  );
}

export function Specimen({ label, children, className, bodyClassName, backdrop }: {
  label?: string; children: React.ReactNode; className?: string; bodyClassName?: string; backdrop?: React.ReactNode;
}) {
  const content = <div className={cn("min-w-0 overflow-x-auto p-(--ds-space-5)", bodyClassName)}>{children}</div>;
  return (
    <Card className={cn("min-w-0 overflow-hidden", className)}>
      {label && (
        <div className="px-(--ds-space-5) py-(--ds-space-4) text-ui-sm text-fg-muted">{label}</div>
      )}
      {backdrop ? <div className="relative isolate min-w-0">{backdrop}{content}</div> : content}
    </Card>
  );
}

// Keep the named container when the example is mounted without the Studio shell.
export function PreviewStage({ children, workspace }: React.PropsWithChildren<{ workspace?: boolean }>) {
  return <div data-preview-stage="" className={workspace
    ? "fixed inset-0 @container/viewport bg-canvas"
    : "@container/stage grid min-w-0 grid-cols-1 self-start gap-(--ds-space-5)"}>{children}</div>;
}

const choices = {
  theme: "Follow theme",
  light: "Light",
  dark: "Dark",
  "light-grid": "Light grid",
  "dark-grid": "Dark grid",
};
type Background = keyof typeof choices;

function isBackground(value: string | null): value is Background {
  return value !== null && Object.hasOwn(choices, value);
}

const Palette = React.createContext<{ light: TokenMap; dark: TokenMap } | null>(null);

export function PreviewBackgrounds({ children }: React.PropsWithChildren) {
  const { config, theme } = useTheme();
  const palette = React.useMemo(() => ({
    light: semanticTokens(config, "light"),
    dark: semanticTokens(config, "dark"),
  }), [config]);
  return <Palette key={theme.id} value={palette}>{children}</Palette>;
}

// A preview changes only the backdrop. The sample keeps its real theme and component settings.
function Paint({ value, swatch = false }: { value: Background; swatch?: boolean }) {
  const palette = React.useContext(Palette);
  if (value === "theme") return swatch ? <Contrast aria-hidden className="size-(--ds-icon-size)" /> : null;
  if (!palette) throw Error("Preview backgrounds require a preview palette.");
  const colors = value.startsWith("dark") ? palette.dark : palette.light;
  const grid = value.endsWith("-grid");
  const image = grid ? `repeating-conic-gradient(${colors.canvas} 0 25%, transparent 25% 50%)` : undefined;
  if (swatch) {
    return <ColorSwatch value={colors.surface} image={image} className="size-(--ds-icon-size) rounded-xs" />;
  }
  return (
    <span aria-hidden data-preview-background={value}
      className="pointer-events-none absolute inset-0 -z-10 bg-size-[var(--ds-space-4)_var(--ds-space-4)]"
      style={{ backgroundColor: colors.surface, backgroundImage: image }} />
  );
}

export function usePreviewBackground(name: ComponentName) {
  const { theme, config } = useTheme();
  const key = `visionui:preview:${theme.id}:${name}`;
  const [value, setValue] = React.useState<Background>(() => {
    try {
      const saved = sessionStorage.getItem(key);
      if (isBackground(saved)) return saved;
    } catch { /* Storage may be disabled. */ }
    return "theme";
  });

  function choose(next: string) {
    if (!isBackground(next)) return;
    setValue(next);
    try {
      if (next === "theme") sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, next);
    } catch { /* Keep the current preview usable without storage. */ }
  }

  const control = (
    <Select value={value} onValueChange={choose}>
      <SelectTrigger size="small" className="w-fit" aria-label={name + " preview background"} aria-description={choices[value]}>
        <SelectValue><Paint value={value} swatch /></SelectValue>
      </SelectTrigger>
      <SelectContent align="end" className="w-max">
        {Object.entries(choices).map(([id, label]) => isBackground(id) && (
          <SelectItem key={id} value={id} textValue={label}>
            <Paint value={id} swatch />{label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
  const backdrop = value === "theme" ? (config.mode === "dark" ? "dark-grid" : "light-grid") : value;
  return { control, backdrop: <Paint value={backdrop} /> };
}

// The pitch is measurement data in CSS pixels. SVG user units keep the ruler
// independent of theme density, typography and component spacing.
export function AlignmentGuides({ pitch, scale, vertical, inverse, opacity }: { pitch: number; scale: number; vertical: boolean; inverse: boolean; opacity: number }) {
  const id = React.useId();
  const { config } = useTheme();
  const screenPitch = pitch * scale;
  const opposite = React.useMemo(() => inverse ? semanticTokens(config, config.mode === "dark" ? "light" : "dark") : undefined, [config, inverse]);
  return <svg aria-hidden className="pointer-events-none absolute inset-0 -z-10 size-full">
    {pitch > 0 && <>
      <defs><pattern id={id} width={pitch} height={pitch} patternUnits="userSpaceOnUse"
        viewBox={`0 0 ${screenPitch} ${screenPitch}`}>
        {/* A single half-stroke sits inside each tile. Screen-space units keep its ink fine at every zoom. */}
        <path d={`M0 ${screenPitch}V0H${screenPitch}`} fill="none" stroke={opposite?.fg}
          className={opposite ? undefined : "stroke-fg"} strokeWidth="var(--ds-stroke)" />
      </pattern></defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} fillOpacity={opacity} />
    </>}
    <line data-alignment-axis="" x1={vertical ? "50%" : 0} y1={vertical ? 0 : "50%"}
      x2={vertical ? "50%" : "100%"} y2={vertical ? "100%" : "50%"} vectorEffect="non-scaling-stroke"
      className={opposite ? undefined : "stroke-fg-muted"} stroke={opposite?.["fg-muted"]} strokeWidth="var(--ds-stroke)" />
  </svg>;
}

type Guide = { id: number; vertical: boolean; offset: number };
type GuideDrag = { guide: Guide; sign: number; pointer: number; start: number; grab: number; fresh: boolean };
const signed = (n: number) => (n > 0 ? "+" : "") + n + " px";

type RulerScaleProps = {
  vertical: boolean; length: number; origin: number; scale: number; markers: number[];
};

function RulerScale({ vertical, length, origin, scale, markers }: RulerScaleProps) {
  // Labels use round document units. Only the visible divisions are drawn.
  const majorStep = scale >= 3 ? 20 : scale >= 1.5 ? 50 : 100;
  const minorStep = majorStep / 10;
  const pitch = minorStep * scale;
  const first = Math.ceil(-origin / pitch);
  const last = Math.floor((length - origin) / pitch);
  const divisions = [];
  for (let i = first; i <= last; i++) {
    const position = origin + i * pitch;
    const major = i % 10 === 0;
    const tick = major ? "45%" : i % 5 === 0 ? "65%" : "82%";
    divisions.push(<g key={i}>
      <line x1={vertical ? tick : position} x2={vertical ? "100%" : position}
        y1={vertical ? position : tick} y2={vertical ? position : "100%"}
        className={major ? "stroke-fg-muted" : "stroke-fg-subtle"} strokeWidth="var(--ds-stroke)" />
      {major && <text data-ruler-value={i * minorStep}
        transform={vertical ? `translate(0 ${position}) rotate(90)` : `translate(${position} 0)`}
        x="0.22em" y={vertical ? "-0.22em" : "1em"}>{i * minorStep}</text>}
    </g>);
  }
  return <svg aria-hidden data-ruler-axis={vertical ? "y" : "x"}
    className="pointer-events-none absolute inset-0 size-full fill-current font-mono text-body-xs text-fg-muted tabular-nums">
    {divisions}
    {markers.map(marker => <line key={marker} data-ruler-indicator="" stroke="currentColor" className="text-danger-fg"
      x1={vertical ? 0 : marker} x2={vertical ? "100%" : marker}
      y1={vertical ? marker : 0} y2={vertical ? marker : "100%"} strokeWidth="var(--ds-stroke)" />)}
  </svg>;
}

export function GuideRuler({ track, viewport, scale, measurement, vertical, inverse, children }: React.PropsWithChildren<{
  track: React.RefObject<HTMLDivElement | null>; viewport: React.RefObject<HTMLDivElement | null>;
  scale: number; measurement: string; vertical: boolean; inverse: boolean;
}>) {
  const frame = React.useRef<HTMLDivElement>(null);
  const ruler = React.useRef<HTMLButtonElement>(null);
  const { config } = useTheme();
  const inverseInk = React.useMemo(() => inverse ? semanticTokens(config, config.mode === "dark" ? "light" : "dark")["danger-fg"] : undefined, [config, inverse]);
  const nextId = React.useRef(0);
  const focusNewHandle = React.useRef<number | null>(null);
  const [guides, setGuides] = React.useState<Guide[]>([]);
  const [drag, setDrag] = React.useState<GuideDrag | null>(null);
  const [selected, select] = React.useState<number>();
  const [axis, setAxis] = React.useState({ center: 0, half: 0, alongOrigin: 0, width: 0, height: 0, border: 0 });
  const direction = vertical ? "vertical" : "horizontal";
  const current = guides.filter(g => g.vertical === vertical).map(g => drag?.guide.id === g.id ? drag.guide : g);
  if (drag?.fresh && drag.guide.vertical === vertical) current.push(drag.guide);
  const active = current.find(g => g.id === selected);
  React.useLayoutEffect(() => {
    const rail = track.current, port = viewport.current, host = frame.current;
    if (!rail || !port || !host) return;
    const measure = () => {
      const rect = rail.getBoundingClientRect(), box = host.getBoundingClientRect();
      const half = (vertical ? rect.width : rect.height) / 2;
      const center = half + (vertical ? rect.left - box.left : rect.top - box.top);
      const alongOrigin = vertical ? rect.top - box.top : rect.left - box.left;
      const { width, height } = box;
      const border = port.clientLeft;
      setAxis(previous => previous.center === center && previous.half === half && previous.alongOrigin === alongOrigin &&
        previous.width === width && previous.height === height && previous.border === border ? previous : { center, half, alongOrigin, width, height, border });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    observer.observe(host);
    port.addEventListener("scroll", measure, { passive: true });
    return () => { observer.disconnect(); port.removeEventListener("scroll", measure); };
  }, [track, viewport, vertical, scale]);
  React.useLayoutEffect(() => {
    if (focusNewHandle.current === null) return;
    frame.current?.querySelector<SVGElement>(`[data-guide-handle="${focusNewHandle.current}"]`)?.focus({ preventScroll: true });
    focusNewHandle.current = null;
  }, [guides]);
  const limit = Math.max(0, Math.floor(axis.half / scale));
  const minimum = -limit;
  const clamp = (n: number) => Math.max(-limit, Math.min(limit, Math.round(n)));
  const lines = current.flatMap(guide => {
    const offset = clamp(guide.offset);
    const original = { guide, offset, sign: 1 };
    return offset === 0 ? [original] : [original, { guide, offset: -offset, sign: -1 }];
  });
  const coordinate = (e: React.PointerEvent) => vertical ? e.clientX : e.clientY;
  function offsetAt(e: React.PointerEvent) {
    const rect = frame.current!.getBoundingClientRect();
    return (coordinate(e) - (vertical ? rect.left : rect.top) - axis.center) / scale;
  }
  function save(guide: Guide) {
    setGuides(all => all.some(g => g.id === guide.id) ? all.map(g => g.id === guide.id ? guide : g) : [...all, guide]);
    select(guide.id);
  }
  function remove(id: number) {
    setGuides(all => all.filter(g => g.id !== id));
    ruler.current?.focus({ preventScroll: true });
  }
  function start(e: React.PointerEvent, existing?: Guide, sign = 1) {
    if (e.button !== 0 || !e.isPrimary || drag) return;
    if (e.currentTarget !== ruler.current) e.preventDefault();
    const guide = existing ?? { id: ++nextId.current, vertical, offset: 0 };
    const capture = e.currentTarget instanceof SVGElement ? e.currentTarget.ownerSVGElement : e.currentTarget;
    capture?.setPointerCapture(e.pointerId);
    if (existing && e.currentTarget instanceof SVGElement) e.currentTarget.focus({ preventScroll: true });
    select(guide.id);
    setDrag({ guide, sign, pointer: e.pointerId, start: coordinate(e), fresh: !existing,
      grab: existing ? offsetAt(e) - sign * clamp(existing.offset) : 0 });
  }
  function move(e: React.PointerEvent) {
    if (!drag || drag.pointer !== e.pointerId) return;
    setDrag({ ...drag, guide: { ...drag.guide, offset: drag.sign * clamp(offsetAt(e) - drag.grab) } });
  }
  function finish(e: React.PointerEvent) {
    if (!drag || drag.pointer !== e.pointerId) return;
    const distance = Math.abs(coordinate(e) - drag.start);
    const box = frame.current!.getBoundingClientRect();
    const before = vertical ? e.clientX < box.left : e.clientY < box.top;
    if (distance > 2 && before) remove(drag.guide.id);
    else save({ ...drag.guide, offset: distance <= 2 ? (drag.fresh ? 0 : drag.guide.offset) : drag.sign * clamp(offsetAt(e) - drag.grab) });
    setDrag(null);
  }
  function keys(e: React.KeyboardEvent, guide: Guide, sign: number) {
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(guide.id); return; }
    const delta = e.shiftKey ? 10 : 1;
    const steps: Record<string, number> = vertical ? { ArrowLeft: -delta, ArrowRight: delta } : { ArrowUp: -delta, ArrowDown: delta };
    if (Object.hasOwn(steps, e.key)) {
      e.preventDefault();
      const offset = clamp(clamp(guide.offset) + sign * steps[e.key]);
      if (offset === 0 && sign < 0) focusNewHandle.current = guide.id;
      save({ ...guide, offset });
    }
  }
  const strip = "relative min-h-0 min-w-0 overflow-hidden rounded-sm border-(length:--ds-stroke) border-line bg-subtle";
  function scaleStrip(isVertical: boolean) {
    const length = isVertical ? axis.height : axis.width;
    const source = isVertical === vertical;
    // Both the canvas and ruler have the same border. SVG coordinates start inside it.
    const origin = (source ? axis.alongOrigin : axis.center) - axis.border;
    const markers = source ? [] : lines.filter(line => line.guide.id === selected).map(line => origin + line.offset * scale);
    const ticks = <RulerScale vertical={isVertical} length={length} origin={origin} scale={scale} markers={markers} />;
    if (!source) return <div aria-hidden className={strip}>{ticks}</div>;
    return <button ref={ruler} type="button" aria-label={`Add ${direction} guide`}
      title={`Drag out a ${direction} guide, or press Enter to add one at the center`}
      className={cn(strip, "touch-none select-none hover:bg-control-hover", vertical ? "cursor-col-resize" : "cursor-row-resize",
        focus, "focus-visible:-outline-offset-(length:--ds-focus-offset)")}
      onPointerDown={e => start(e)} onClick={e => {
        if (e.detail !== 0) return;
        const id = ++nextId.current;
        focusNewHandle.current = id;
        save({ id, vertical, offset: 0 });
      }}>{ticks}</button>;
  }

  return <div className="flex min-h-1/3 min-w-0 flex-1 flex-col gap-(--ds-space-2)">
    <div className="grid min-h-0 min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)]"
      onPointerMove={move} onPointerUp={finish} onPointerCancel={() => setDrag(null)}
      onLostPointerCapture={() => setDrag(null)}>
      <span aria-hidden className="grid min-h-(--ds-size-xs) min-w-(--ds-size-xs) place-items-center rounded-sm border-(length:--ds-stroke) border-line bg-subtle p-(--ds-space-1) font-mono text-body-xs text-fg-muted">px</span>
      {scaleStrip(false)}
      {scaleStrip(true)}
      <div ref={frame} className="relative min-h-0 min-w-0 flex-1" onPointerDown={e => {
        if (e.defaultPrevented || (e.target as Element).closest("[data-axis-sample],[role=slider]")) return;
        const offset = offsetAt(e);
        const near = lines.reduce<(typeof lines)[number] | undefined>((best, line) =>
          !best || Math.abs(line.offset - offset) < Math.abs(best.offset - offset) ? line : best, undefined);
        if (near && Math.abs(near.offset - offset) * scale <= 4) start(e, near.guide, near.sign);
      }}>
        {children}
        <svg aria-label={`${direction} guides`} className="pointer-events-none absolute inset-0 size-full touch-none text-danger-fg">
          {lines.map(({ guide: g, sign, offset }) => {
            const position = axis.center + offset * scale;
            const mirrored = sign < 0;
            return <g key={g.id + ":" + sign}>
              <line data-manual-guide={mirrored ? undefined : g.id} data-mirror-guide={mirrored ? g.id : undefined} x1={vertical ? position : 0} x2={vertical ? position : "100%"}
                y1={vertical ? 0 : position} y2={vertical ? "100%" : position} strokeWidth="var(--ds-stroke)"
                stroke={inverseInk ?? "currentColor"} />
              <g transform={vertical ? `translate(${position} 0)` : `translate(0 ${position})`}>
                  <g data-guide-handle={mirrored ? undefined : g.id} data-mirror-handle={mirrored ? g.id : undefined}
                    role="slider" tabIndex={0} aria-label={`${mirrored ? "Mirrored " : ""}${direction} guide ${g.id}`}
                    aria-orientation={vertical ? "horizontal" : "vertical"} aria-valuemin={minimum} aria-valuemax={limit}
                    aria-valuenow={offset} aria-valuetext={signed(offset) + " from center"}
                    onPointerDown={e => start(e, g, sign)} onFocus={() => select(g.id)} onKeyDown={e => keys(e, g, sign)}
                    className={cn("pointer-events-auto touch-none", vertical ? "cursor-col-resize" : "cursor-row-resize", focus)}>
                    <title>{signed(offset)} · Drag to move · Delete to remove pair</title>
                    <rect x={vertical ? -12 : 0} y={vertical ? 0 : -12} width="24" height="24" fill="transparent" />
                  </g>
                {drag?.guide.id === g.id && <text aria-hidden
                  x={vertical ? 0 : 18} y={vertical ? 28 : -4} textAnchor={vertical ? "middle" : "start"}
                  className="text-ui-xs tabular-nums" fill={inverseInk ?? "currentColor"}>{signed(offset)}</text>}
              </g>
            </g>;
          })}
        </svg>
      </div>
    </div>
    <div className="flex shrink-0 items-center justify-between gap-(--ds-space-2)">
      <span className="min-w-0 truncate text-body-xs text-fg-muted tabular-nums">{measurement}
        {active && ` · Guide ${active.id} · ±${Math.abs(clamp(active.offset))} px from center`}</span>
      <Button size="xsmall" variant="neutral" mode="ghost" disabled={!current.length} onClick={() => {
        setGuides(all => all.filter(g => g.vertical !== vertical)); ruler.current?.focus();
      }}>Clear guides</Button>
    </div>
  </div>;
}
