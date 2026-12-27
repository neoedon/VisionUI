"use client";

import * as React from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Link2 } from "lucide-react";
import { Kbd } from "@/components/ui/misc";
import { EmptyState } from "@/components/ui/surface";
import { Table } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { aiContract } from "@/design-system/ai-policy";
import {
  componentAnatomy, componentDocs, componentGroups, componentIndex, componentNames, componentPrompt,
  isComponentName, type ComponentName,
} from "@/design-system/component-docs";
import { cn, focus } from "@/lib/utils";
import { componentSamples } from "./component-samples";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleButton, ToggleButtonGroup } from "@/components/ui/button-group";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { alignmentSamples, alignmentSizes, type AlignmentSize } from "./samples/alignment";
import { CodeBlock } from "@/components/ui/writing";
import { CopyButton } from "./copy-button";
import { slug, type Navigate, type View } from "./navigation";
import { AlignmentGuides, GuideRuler, PreviewBackgrounds, usePreviewBackground } from "./preview-background";
import { WorkspaceSearch, Specimen, workspaceBody, workspaceRows } from "./section";
import { useTheme } from "./theme-provider";

function SampleHost({ name, children }: React.PropsWithChildren<{ name: ComponentName }>) {
  const { host: Host } = componentSamples[name];
  return Host ? <Host>{children}</Host> : children;
}

function Preview({ name, compact = false }: { name: ComponentName; compact?: boolean }) {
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

function PreviewCard({ name, navigate }: { name: ComponentName; navigate: Navigate }) {
  const { control, backdrop } = usePreviewBackground(name);
  return (
    <Card className="flex min-w-0 flex-col overflow-hidden">
      <CardHeader className="items-center py-(--ds-space-3)">
        <CardTitle role="heading" aria-level={4} className="[overflow-wrap:anywhere]">{name}</CardTitle>
        <CardAction className="row-span-1 flex items-center gap-(--ds-space-2) self-center">
          {control}
          <Button type="button" size="small" mode="ghost" variant="neutral" iconOnly
            aria-label={`Open ${name} details`} onClick={() => navigate("Components", name)}>
            <ArrowUpRight aria-hidden />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="relative isolate flex min-w-0 flex-1">
        {backdrop}
        <Preview name={name} compact />
      </CardContent>
    </Card>
  );
}

function ComponentIndex({ navigate }: { navigate: Navigate }) {
  const [query, change]=React.useState("");
  const normalize=(s:string)=>s.toLowerCase().replace(/[\s_-]+/g,"");
  const key=normalize(query.trim());
  const groups=Object.entries(componentGroups).map(([group,items])=>({
    group, names:items.filter(name=>[name,group,...componentDocs[name].parts].some(s=>normalize(s).includes(key)))
  })).filter(({names})=>names.length);
  const matches=groups.flatMap(g=>g.names);
  return (
    <section id="components" className={workspaceRows}>
      <WorkspaceSearch title="Components" count={matches.length} label="Search components"
        query={query} onChange={change} shortcut={<Kbd>/</Kbd>}
        onSearch={()=>{const first=matches.find(n=>normalize(n)===key)??matches[0];if(key&&first)navigate("Components",first);}}/>
      <div className={cn(workspaceBody,"gap-(--ds-space-5) pt-(--ds-space-5)")}>
        {!key&&<div className="flex flex-wrap items-center justify-between gap-(--ds-space-3)"><p className="text-body-md text-fg-muted">Choose a preview or compare controls side by side.</p><Button size="small" variant="neutral" mode="outline" onClick={() => navigate("Overview", "Alignment lab")}>Alignment lab<ArrowRight /></Button></div>}
        {!matches.length&&<EmptyState title="No matching components" description="Try a component or category name."
          action={<Button variant="neutral" size="small" mode="outline" onClick={()=>change("")}>Show all components</Button>}/>}
        {groups.map(({group,names})=>(
          <section key={group} className="grid min-w-0 gap-(--ds-space-3)">
            <h3 className="text-heading-6">{group}</h3>
            <div className="grid min-w-0 grid-cols-1 gap-(--ds-space-4) @2xl/stage:grid-cols-2">
              {names.map((name) => <PreviewCard key={name} name={name} navigate={navigate} />)}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

function Pager({ name, navigate, compact = false }: { name: ComponentName; navigate: Navigate; compact?: boolean }) {
  const index = componentNames.indexOf(name);
  const before = componentNames[index - 1] ?? componentIndex;
  const after = componentNames[index + 1] ?? componentIndex;
  const choices = [
    { label: "Previous", target: before, Icon: compact ? ChevronLeft : ArrowLeft },
    { label: "Next", target: after, Icon: compact ? ChevronRight : ArrowRight },
  ];
  return (
    <nav aria-label={compact ? "Component navigation" : "More components"}
      className={cn("flex items-center", compact ? "gap-(--ds-space-2)" : "flex-wrap justify-between gap-(--ds-space-3)")}>
      {choices.map(({ label, target, Icon }) => (
        <Button key={label} size="small" variant="neutral" mode="ghost" iconOnly={compact}
          tooltip={label + " · " + target} aria-label={label + " · " + target}
          onClick={() => navigate("Components", target)}
          className={cn(label === "Next" && "flex-row-reverse", !compact && "h-auto min-w-0 max-w-full gap-(--ds-space-3) py-(--ds-space-2)")}>
          <Icon />
          {!compact && <span className={cn("grid gap-(--ds-space-2) whitespace-normal", label === "Next" ? "text-right" : "text-left")}>
            <span className="text-body-xs text-fg-muted">{label}</span>
            <span>{target}</span>
          </span>}
        </Button>
      ))}
    </nav>
  );
}

function Topic({ title, path, action, children }: {
  title: string; path: string; action?: React.ReactNode; children: React.ReactNode;
}) {
  const key = slug(title);
  return (
    <section data-topic={key} className="grid min-w-0 scroll-mt-(--ds-space-5) grid-cols-1 gap-(--ds-space-3)">
      <div className="flex flex-wrap items-center justify-between gap-(--ds-space-2)">
        <h3 className="text-heading-6">
          <a href={path + "/" + key}
            className={cn(focus, "group inline-flex items-center gap-(--ds-space-2) rounded-sm")}>
            {title}
            <Link2 aria-hidden className="size-(--ds-icon-size) text-fg-muted opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />
          </a>
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function ApiTable({ name }: { name: ComponentName }) {
  return (
    <Specimen bodyClassName="py-(--ds-space-3)">
      <Table layout="reference" label={name + " React props"} rows={componentDocs[name].api}
        rowKey={([prop]) => prop} columns={[
          { key: "prop", header: "Prop", cell: ([prop]) => prop },
          { key: "type", header: "Type / values", cell: ([, type]) => type },
          { key: "initial", header: "Default", cell: ([, , initial]) => initial },
        ]} />
    </Specimen>
  );
}

function ComponentGuide({ name, navigate, view }: { name: ComponentName; navigate: Navigate; view: View }) {
  const { config, components } = useTheme();
  const { control, backdrop } = usePreviewBackground(name);
  const doc = componentDocs[name];
  const snippet = componentAnatomy(name);
  const path = "#components/" + slug(name) + (view.native ? "/native" : "");
  const previewOnly = !Object.hasOwn(aiContract.components, doc.parts[0]);
  const guide = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    const sections = guide.current?.querySelectorAll<HTMLElement>("[data-topic]");
    const active = Array.from(sections ?? []).find((s) => s.dataset.topic === view.topic);
    if (active) active.scrollIntoView({ block: "start", behavior: "instant" });
    else guide.current?.closest("[data-preview-scroll]")?.scrollTo({ top: 0, behavior: "instant" });
  }, [view.topic, view.native]);
  return (
    <article ref={guide} className={workspaceRows}>
      <header className="flex flex-wrap items-center justify-between gap-(--ds-space-3) self-center lg:group-data-[platform=web]/stage:flex-nowrap">
        <h2 className="min-w-0 text-heading-4 [overflow-wrap:anywhere]">{name}</h2>
        <div className="flex flex-wrap items-center gap-(--ds-space-2) max-md:grow max-md:justify-between">
          <Pager name={name} navigate={navigate} compact />
          <CopyButton variant="neutral" mode="raised" size="small" label="Copy prompt"
            tooltip={previewOnly ? "Copy a maintainer brief for " + name : "Copy a VisionUI AI prompt for " + name}
            text={() => componentPrompt(name, config.mode, view.native, components)} />
        </div>
      </header>
      <div className={cn(workspaceBody, "gap-(--ds-space-8) pt-(--ds-space-3)")}>
        <p className="text-body-md text-fg-muted">{doc.description}</p>
        <Topic title="Usage" path={path} action={control}>
          <Specimen backdrop={backdrop}><Preview name={name} /></Specimen>
        </Topic>
        <Topic title="Anatomy" path={path}
          action={<CopyButton text={snippet} label="Copy code" size="small" variant="neutral" mode="ghost" />}>
          <p className="text-body-sm text-fg-muted">{doc.anatomy}</p>
          <Specimen>
            <CodeBlock code={snippet} copy={false}/>
          </Specimen>
        </Topic>
        <Topic title="Examples" path={path}>
          {componentSamples[name].examples.map(({ label, content }) => (
            <Specimen label={label} key={label} backdrop={backdrop} bodyClassName="text-body-sm">{content}</Specimen>
          ))}
        </Topic>
        <Topic title="Customization" path={path}>
          <p className="text-body-sm text-fg-muted">{doc.customize}</p>
          <div className="flex flex-wrap gap-(--ds-space-2)">
            {doc.foundations.map((section) => (
              <Button key={section} variant="neutral" mode="outline" size="small"
                tooltip={"Foundations · " + section} onClick={() => navigate("Foundations", section)}>
                {section} <ArrowUpRight />
              </Button>
            ))}
          </div>
        </Topic>
        <Topic title="API Reference" path={path}>
          <ApiTable name={name} />
          <p className="text-body-xs text-fg-muted">
            {previewOnly ? "Copy prompt prepares a maintainer brief. This component is outside the AI plan allowlist."
              : "Copy prompt includes current settings as read-only context and the parts and props approved for AI plans."}
          </p>
        </Topic>
        <Topic title="Related Components" path={path}>
          <div className="flex flex-wrap gap-(--ds-space-2)">
            {doc.related.map((other) => (
              <Button key={other} size="small" variant="neutral" mode="raised" onClick={() => navigate("Components", other)}>{other}<ArrowRight /></Button>
            ))}
          </div>
        </Topic>
        <Pager name={name} navigate={navigate} />
      </div>
    </article>
  );
}

export function ComponentsShowcase({ view, navigate }: { view: View; navigate: Navigate }) {
  return (
    <PreviewBackgrounds>
      {isComponentName(view.item)
        ? <SampleHost key={view.item} name={view.item}><ComponentGuide name={view.item} navigate={navigate} view={view} /></SampleHost>
        : <ComponentIndex navigate={navigate} />}
    </PreviewBackgrounds>
  );
}

function LabChoice<T extends string>({ label, choices, value, change }: {
  label: string; choices: Record<T, string>; value: T; change: (value: T) => void;
}) {
  const id = React.useId();
  return <div className="grid gap-(--ds-space-2)">
    <Label htmlFor={id}>{label}</Label>
    <Select value={value} onValueChange={next => { if (Object.hasOwn(choices, next)) change(next as T); }}>
      <SelectTrigger id={id} size="small"><SelectValue /></SelectTrigger>
      <SelectContent>{Object.entries<string>(choices).map(([key, text]) =>
        <SelectItem key={key} value={key}>{text}</SelectItem>)}</SelectContent>
    </Select>
  </div>;
}

const labBackgrounds = { canvas: "Canvas", surface: "Surface", subtle: "Subtle", inverse: "Inverse" };
const labPaint = { canvas: "bg-canvas", surface: "bg-surface", subtle: "bg-subtle", inverse: "bg-inverse" };
const pitches = { off: "Off", "4": "4 px", "8": "8 px", "16": "16 px" };
const zoomLevels = { "100": "100%", "150": "150%", "200": "200%", "300": "300%", "400": "400%" };
const heightRanges = { "0": "Exact height", "4": "± 4 px", "8": "± 8 px" };
type Bounds = { width: number; height: number };

export function AlignmentLab() {
  const [size, setSize] = React.useState<AlignmentSize>("small");
  const [direction, setDirection] = React.useState("horizontal");
  const [background, setBackground] = React.useState<keyof typeof labBackgrounds>("canvas");
  const [grid, setGrid] = React.useState<keyof typeof pitches>("4");
  const [gridOpacity, setGridOpacity] = React.useState(70);
  const [range, setRange] = React.useState<keyof typeof heightRanges>("8");
  const [zoom, setZoom] = React.useState<keyof typeof zoomLevels>("100");
  const scale = Number(zoom) / 100;
  const [active, setActive] = React.useState("Button");
  const [gap, setGap] = React.useState("");
  const [bounds, setBounds] = React.useState<Record<string, Bounds>>({});
  const track = React.useRef<HTMLDivElement>(null);
  const viewport = React.useRef<HTMLDivElement>(null);
  const [viewportSize, setViewportSize] = React.useState<Bounds>({ width: 1, height: 1 });
  const [extent, setExtent] = React.useState<Bounds>({ width: 1, height: 1 });
  const scrollAnchor = React.useRef<{ along: number; fromAxis: number } | null>(null);
  const samples = React.useMemo(() => alignmentSamples(size), [size]);
  const vertical = direction === "vertical";
  React.useLayoutEffect(() => {
    const rail = track.current;
    const port = viewport.current;
    if (!rail || !port) return;
    const items = Array.from(rail.querySelectorAll<HTMLElement>("[data-axis-sample]"));
    const measure = () => {
      setViewportSize({ width: port.clientWidth, height: port.clientHeight });
      const rect = rail.getBoundingClientRect();
      setExtent({ width: rect.width / scale, height: rect.height / scale });
      setGap(getComputedStyle(rail).columnGap);
      setBounds(Object.fromEntries(items.map(el => {
        const { width, height } = el.getBoundingClientRect();
        return [el.dataset.axisSample!, { width: width / scale, height: height / scale }];
      })));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    observer.observe(port);
    items.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [samples, scale]);
  React.useLayoutEffect(() => {
    scrollAnchor.current = { along: 0, fromAxis: 0 };
  }, [size, range, direction]);
  function changeZoom(next: keyof typeof zoomLevels) {
    const port = viewport.current;
    const rail = track.current;
    if (!port || !rail || next === zoom) return;
    const rect = rail.getBoundingClientRect();
    const fromAxis = vertical
      ? port.scrollLeft + (port.clientWidth - rect.width) / 2
      : port.scrollTop + (port.clientHeight - rect.height) / 2;
    scrollAnchor.current = { along: (vertical ? port.scrollTop : port.scrollLeft) / scale, fromAxis: fromAxis / scale };
    setZoom(next);
  }
  React.useLayoutEffect(() => {
    const anchor = scrollAnchor.current, port = viewport.current;
    const rect = track.current?.getBoundingClientRect();
    if (!anchor || !port || !rect) return;
    // Wait for the scrollable SVG to have its new bounds before restoring the view.
    if (Math.abs(rect.width - extent.width * scale) > 0.1 || Math.abs(rect.height - extent.height * scale) > 0.1) return;
    const across = anchor.fromAxis * scale + (vertical ? rect.width - port.clientWidth : rect.height - port.clientHeight) / 2;
    port.scrollTo(vertical ? across : anchor.along * scale, vertical ? anchor.along * scale : across);
    scrollAnchor.current = null;
  }, [extent, scale, vertical, size, range]);
  const reference = bounds.Button?.height;
  const visible = (name: string) => reference === undefined || !bounds[name] ||
    Math.abs(bounds[name].height - reference) <= Number(range);
  const count = samples.filter(s => visible(s.name)).length;
  const selected = visible(active) && samples.some(s => s.name === active) ? active : "Button";
  const reading = bounds[selected];
  const measurement = reading ? `${selected} · ${Math.round(reading.width)} × ${Math.round(reading.height)} px` : selected;

  return <div id="alignment-lab" className="flex h-full min-h-0 min-w-0 flex-col gap-(--ds-space-4) overflow-auto py-(--ds-space-3)">
    <div className="flex flex-wrap items-end gap-(--ds-space-4)">
      <LabChoice label="Size" choices={alignmentSizes} value={size} change={setSize} />
      <LabChoice label="Height range" choices={heightRanges} value={range} change={setRange} />
      <div className="grid gap-(--ds-space-2)">
        <Label textOnly>Direction</Label>
        <ToggleButtonGroup type="single" aria-label="Direction" value={direction} onValueChange={next => { if (next) setDirection(next); }}>
          <ToggleButton value="horizontal" iconOnly aria-label="Horizontal" tooltip="Horizontal"><ArrowRight /></ToggleButton>
          <ToggleButton value="vertical" iconOnly aria-label="Vertical" tooltip="Vertical"><ArrowDown /></ToggleButton>
        </ToggleButtonGroup>
      </div>
      <LabChoice label="Background" choices={labBackgrounds} value={background} change={setBackground} />
      <LabChoice label="Grid" choices={pitches} value={grid} change={setGrid} />
      {grid !== "off" && <div className="grid w-36 max-w-full gap-(--ds-space-2)">
        <Label textOnly className="justify-between">Grid opacity <span className="tabular-nums text-fg-muted">{gridOpacity}%</span></Label>
        <Slider aria-label="Grid opacity" className="h-(--ds-size-sm)" min={0} max={100} step={1}
          value={[gridOpacity]} onValueChange={([value]) => setGridOpacity(value)} />
      </div>}
      <LabChoice label="Zoom" choices={zoomLevels} value={zoom} change={changeZoom} />
    </div>
    <div className="flex flex-wrap items-baseline justify-between gap-(--ds-space-2) text-body-sm text-fg-muted">
      <span>{alignmentSizes[size]} · {reference === undefined ? "Measuring…" : `Button ${reference} px · Gap ${gap}`}</span>
      <span>{count} controls</span>
    </div>
    <GuideRuler track={track} viewport={viewport} scale={scale} measurement={measurement} vertical={vertical} inverse={background === "inverse"}>
      <div ref={viewport} role="region" aria-label="Aligned controls" tabIndex={0}
        className={cn("absolute inset-0 min-w-0 overflow-auto rounded-xl border-(length:--ds-stroke) border-line", focus, labPaint[background])}>
        <svg className="block" width={extent.width * scale} height={extent.height * scale}>
          <g transform={`scale(${scale})`}>
            <foreignObject width={viewportSize.width / scale} height={viewportSize.height / scale} overflow="visible">
              <div ref={track} data-direction={direction}
                className={cn("relative isolate flex min-h-full w-max min-w-full items-center gap-(--ds-space-4) px-(--ds-space-8)",
                  vertical ? "flex-col py-(--ds-space-8)" : "flex-nowrap py-(--ds-space-2)")}>
                <AlignmentGuides scale={scale} opacity={gridOpacity / 100} pitch={grid === "off" ? 0 : Number(grid)} vertical={vertical} inverse={background === "inverse"} />
                {samples.map(({ name, content }) => {
                  const shown = visible(name);
                  return <div key={name} data-axis-sample={name} inert={!shown} aria-hidden={!shown || undefined}
                    className={cn("inline-flex w-max shrink-0 items-center", !shown && "invisible absolute left-0 top-0")}
                    onPointerDown={() => setActive(name)} onPointerEnter={() => setActive(name)} onFocusCapture={() => setActive(name)}>
                    {content}
                  </div>;
                })}
              </div>
            </foreignObject>
          </g>
        </svg>
      </div>
    </GuideRuler>
  </div>;
}
