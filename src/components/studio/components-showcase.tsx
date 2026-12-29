"use client";

import * as React from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Link2 } from "lucide-react";
import { Kbd } from "@/components/ui/misc";
import { EmptyState, Surface, Typography } from "@/components/ui/surface";
import { Badge } from "@/components/ui/badge";
import { MorphTabs } from "@/components/ui/touch";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Input, Textarea } from "@/components/ui/input";
import { Link } from "@/components/ui/navigation";
import { SearchField } from "@/components/ui/field-controls";
import { fields } from "@/lib/component-options";
import { guidance } from "@/design-system/docs/guidance";
import { primaryContrastExample } from "@/design-system/guidelines";
import { templateParts, templates } from "@/design-system/template-catalog";
import { Table } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { aiContract, validatePlan } from "@/design-system/ai-policy";
import {
  componentAnatomy, componentDocs, componentGroups, componentIndex, componentNames, componentPrompt,
  isComponentName, type ComponentName,
} from "@/design-system/component-docs";
import { cn, focus } from "@/lib/utils";
import { componentSamples } from "./component-samples";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ButtonGroup, ToggleButton, ToggleButtonGroup } from "@/components/ui/button-group";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { alignmentSamples, alignmentSizes, type AlignmentSize } from "./samples/alignment";
import { CodeBlock } from "@/components/ui/writing";
import { CopyButton } from "./copy-button";
import { slug, type Navigate, type View } from "./navigation";
import { AlignmentGuides, GuideRuler, Preview, PreviewBackgrounds, SampleHost, usePreviewBackground } from "./preview-background";
import { WorkspaceSearch, Specimen, workspaceBody, workspaceRows } from "./section";
import { useTheme } from "./theme-provider";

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

function ApiTable({ name, rows }: { name: ComponentName; rows: (typeof componentDocs)[ComponentName]["api"] }) {
  return (
    <Specimen bodyClassName="py-(--ds-space-3)">
      <Table layout="reference" label={name + " React props"} rows={rows}
        rowKey={([prop]) => prop} columns={[
          { key: "prop", header: "Prop", cell: ([prop]) => prop },
          { key: "type", header: "Type / values", cell: ([, type]) => type },
          { key: "initial", header: "Default", cell: ([, , initial]) => initial },
        ]} />
    </Specimen>
  );
}

const guideTabs = ["Overview", "Properties", "Accessibility"] as const;
type GuideTab = (typeof guideTabs)[number];

function activeGuideTab(topic?: string): GuideTab {
  if (topic?.startsWith("preview-example-")) return "Properties";
  if (["properties", "api-reference", "live-preview", "ai-plan-support", "active-settings"].includes(topic ?? "")) return "Properties";
  if (["accessibility", "try-it", "manual-checks", "contrast-and-focus"].includes(topic ?? "")) return "Accessibility";
  return "Overview";
}

function GuidePanel({ topic, children }: React.PropsWithChildren<{ topic?: string }>) {
  const panel = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const content = panel.current;
    const port = content?.closest("[data-preview-scroll]");
    if (!content || !port) return;
    const target = Array.from(content.querySelectorAll<HTMLElement>("[data-topic]")).find(el => el.dataset.topic === topic);
    if (!target) {
      port.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const bar = content.closest('[data-slot="morph-tabs"]')?.querySelector("[data-sticky-tab-bar]");
    const inset = (bar?.getBoundingClientRect().height ?? 0) + parseFloat(getComputedStyle(target).scrollMarginTop);
    const top = port.scrollTop + target.getBoundingClientRect().top - port.getBoundingClientRect().top - inset;
    port.scrollTo({ top, behavior: "instant" });
  }, [topic]);
  return <Surface flow="group" ref={panel}>{children}</Surface>;
}

function GuideTabs({ active, change, topic, children }: React.PropsWithChildren<{
  active: GuideTab; topic?: string; change: (next: GuideTab) => void;
}>) {
  // Text-only items keep all three labels visible in the shared Segmented control.
  return (
    <MorphTabs
      label="Component documentation"
      stickyList
      fitContent
      value={active}
      onValueChange={value => {
        const tab = guideTabs.find(item => item === value);
        if (tab) change(tab);
      }}
      items={guideTabs.map(tab => ({
        value: tab, label: tab,
        content: tab === active ? <GuidePanel topic={topic}>{children}</GuidePanel> : null,
      }))}
    />
  );
}

function PropChoice({ label, choices, value, change }: {
  label: string; choices: readonly string[]; value: string; change: (next: string) => void;
}) {
  const id = React.useId();
  return (
    <Surface flow="field">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={change}>
        <SelectTrigger id={id} size="small"><SelectValue /></SelectTrigger>
        <SelectContent>{choices.map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
      </Select>
    </Surface>
  );
}

type Editable = "Button" | "Badge" | "Input" | "Calendar";
type SampleButton = React.ComponentProps<typeof Button>;
type SampleBadge = React.ComponentProps<typeof Badge>;

function PropertyEditor({ name, backdrop }: { name: Editable; backdrop: React.ReactNode }) {
  const [values, set] = React.useState<Record<string, string>>({});
  const [revision, reset] = React.useReducer(value => value + 1, 0);
  const [clicks, count] = React.useState(0);
  const doc = componentDocs[name];
  const choices = aiContract.components[name];
  const defaults = Object.fromEntries(doc.api.map(([prop, , initial]) => [prop, initial.split(", ")[0]]));
  const props = Object.fromEntries(Object.entries(choices).map(([key, options]) =>
    [key, values[key] ?? (options.includes(defaults[key]) ? defaults[key] : options[0])]));
  const text = name === "Button" ? "Save changes" : name === "Badge" ? "Review" : undefined;
  // This is the copyable data artifact. The actual controls are explicitly composed below.
  const plan = { kind: "page", children: [text === undefined ? { component: name, props } : { component: name, text, props }] };
  validatePlan(plan);
  return (
    <Surface flow="section">
      <Specimen key={revision} backdrop={backdrop}>
        <Surface flow={name === "Calendar" ? "stack" : "summary"}>
          {name === "Calendar" && <Calendar view={props.view as React.ComponentProps<typeof Calendar>["view"]} />}
          {name === "Button" && <Button type="button" variant={props.variant as SampleButton["variant"]}
            size={props.size as SampleButton["size"]} mode={props.mode as SampleButton["mode"]}
            onClick={() => count(value => value + 1)}>{text}</Button>}
          {name === "Button" && !!clicks && <Typography role="status" variant="caption">Activated {clicks} {clicks === 1 ? "time" : "times"}</Typography>}
          {name === "Badge" && <Badge variant={props.variant as SampleBadge["variant"]} status={props.status as SampleBadge["status"]}>{text}</Badge>}
          {name === "Input" && <Input aria-label="Example email" placeholder="Email" size={props.size as React.ComponentProps<typeof Input>["size"]} />}
        </Surface>
      </Specimen>
      <Surface flow="row">
        {Object.entries(choices).map(([key, options]) =>
          <PropChoice key={key} label={key} value={props[key]} choices={options}
            change={value => set(previous => ({ ...previous, [key]: value }))} />)}
      </Surface>
      <Surface flow="split">
        <Typography variant="caption">These changes only affect this example.</Typography>
        <ButtonGroup>
          <Button size="small" variant="neutral" mode="ghost" onClick={() => { set({}); count(0); reset(); }}>Reset preview</Button>
          <CopyButton label="Copy JSON plan" text={() => JSON.stringify(plan, null, 2)} variant="neutral" mode="outline" size="small" />
        </ButtonGroup>
      </Surface>
    </Surface>
  );
}

function guideExamples(name: ComponentName) {
  const used = new Set<string>();
  return componentSamples[name].examples.map(example => {
    const base = "example-" + (slug(example.label).replace(/^-|-$/g, "") || "sample");
    let target = base;
    for (let n = 2; used.has(target); n++) target = base + "-" + n;
    used.add(target);
    return { ...example, target };
  });
}

type PreviewRoute = { topic?: string; onPreview: (topic: string) => void };

function PropertyPreview({ name, backdrop, topic, onPreview }: PreviewRoute & {
  name: ComponentName; backdrop: React.ReactNode;
}) {
  const examples = guideExamples(name);
  const example = examples.find(item => "preview-" + item.target === topic);
  const editable = name === "Button" || name === "Badge" || name === "Input" || name === "Calendar";
  return (
    <Surface flow="section">
      {examples.length > 0 && <Select value={example?.target ?? "usage"}
        onValueChange={value => onPreview(value === "usage" ? "properties" : "preview-" + value)}>
        <SelectTrigger size="small" aria-label="Preview example"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="usage">{editable ? "Edit properties" : "Default example"}</SelectItem>
          {examples.map(({ label, target }) => <SelectItem key={target} value={target}>{label}</SelectItem>)}
        </SelectContent>
      </Select>}
      {editable && !example ? <PropertyEditor name={name} backdrop={backdrop} />
        : <Specimen key={example?.target} backdrop={backdrop}>{example ? example.content : <Preview name={name} />}</Specimen>}
    </Surface>
  );
}

function PropertyReference({ name, path, control, backdrop, topic, onPreview }: PreviewRoute & {
  name: ComponentName; path: string; control: React.ReactNode; backdrop: React.ReactNode;
}) {
  const { components } = useTheme();
  const [query, search] = React.useState("");
  const doc = componentDocs[name];
  const permitted = doc.parts.filter(part => Object.hasOwn(aiContract.components, part));
  const matches = doc.api.filter(row => row.some(value => value.toLowerCase().includes(query.trim().toLowerCase())));
  return (
    <>
      <Topic title="Live preview" path={path} action={control}>
        <PropertyPreview name={name} backdrop={backdrop} topic={topic} onPreview={onPreview} />
      </Topic>
      <Topic title="API Reference" path={path}>
        <SearchField aria-label="Search properties" placeholder="Find a property, type or default"
          value={query} onValueChange={search} />
        <Typography variant="caption" role="status">{matches.length} of {doc.api.length} React properties · {doc.parts.join(", ")}</Typography>
        {matches.length ? <ApiTable name={name} rows={matches} /> : <EmptyState title="No matching properties"
          description="Try a different property or type." action={<Button size="small" variant="neutral" mode="outline" onClick={() => search("")}>Clear filter</Button>} />}
      </Topic>
      <Topic title="Active settings" path={path}>
        <Typography variant="muted">These settings come from your current theme. Use the component panel to change them throughout the studio.</Typography>
        <Specimen>
          <Table label={name + " active settings"} layout="reference" rows={fields[name]}
            rowKey={field => field.label} columns={[
              { key: "field", header: "Setting", cell: field => field.label },
              { key: "current", header: "Current value", cell: field => components[name]?.[field.label] ?? "Default" },
            ]} />
        </Specimen>
      </Topic>
      <Topic title="AI plan support" path={path}>
        {!permitted.includes(doc.parts[0]) && <Typography>The main component requires a maintainer. Copy prompt prepares a brief for review.</Typography>}
        {permitted.map(part => {
          const options = Object.entries(aiContract.components[part]);
          return <Surface flow="field" key={part}>
            <Typography as="h4" variant="label">{part}</Typography>
            {options.length ? options.map(([key, values]) => <Typography key={key}>{key} · {values.join(", ")}</Typography>)
              : <Typography variant="muted">Available in plans with no configurable props.</Typography>}
          </Surface>;
        })}
      </Topic>
    </>
  );
}

function AccessReview({ name, path, native }: { name: ComponentName; path: string; native: boolean }) {
  const { theme, config } = useTheme();
  const noteId = React.useId();
  const [notes, setNotes] = React.useState("");
  const [, semantics, interaction] = guidance[name];
  const checks = [
    ["Name and meaning", semantics],
    ["Interaction", interaction],
    ["Resize and reflow", "Increase type and spacing, then narrow the preview. Inspect the longest label and any icons for clipping, overlap and lost actions."],
    ["Theme and focus", "Check Light and Dark at rest and in every available hover, pressed and focus state. Make sure keyboard focus is visible and unobscured."],
  ];
  const [checked, setChecked] = React.useState<string[]>([]);
  const report = () => [
    name + " · Manual accessibility review",
    [native ? "Native preview" : "Web", theme.name, config.mode].join(" · "),
    ...checks.map(([label, body]) => `- [${checked.includes(label) ? "x" : " "}] ${label} — ${body}`),
    notes.trim(),
    "Checks indicate review only. WCAG conformance has not been established.",
  ].filter(Boolean).join("\n");
  return (
    <>
      <Topic title="Manual checks" path={path}>
        <Surface flow="split">
          <Typography role="status" variant="muted">{checked.length} of {checks.length} reviewed for this preview</Typography>
          <Button variant="neutral" size="small" mode="ghost" disabled={!checked.length} onClick={() => setChecked([])}>Clear checks</Button>
        </Surface>
        <Typography variant="caption">Copy the review before leaving this tab or changing settings. Checks record manual review only.</Typography>
        {checks.map(([label, body]) => <Surface flow="field" key={label}>
          <Label><Checkbox checked={checked.includes(label)}
            onCheckedChange={value => setChecked(current => value === true ? [...current, label] : current.filter(item => item !== label))} />
            {label}
          </Label>
          <Typography variant="muted">{body}</Typography>
        </Surface>)}
        <Surface flow="field">
          <Label htmlFor={noteId}>Review notes</Label>
          <Textarea id={noteId} value={notes} onChange={event => setNotes(event.target.value)}
            placeholder="Record the steps, what you observed and any follow-up." />
        </Surface>
        <Surface flow="row">
          <CopyButton label="Copy review" text={report} variant="neutral" size="small" mode="outline" />
        </Surface>
      </Topic>
      <Topic title="Contrast and focus" path={path}>
        <Typography>Check normal text at 4.5:1 and large text at 3:1. Essential control boundaries and state indicators need 3:1 against adjacent colors.</Typography>
        <Typography variant="muted">{primaryContrastExample}</Typography>
        <Surface flow="row">
          <Link external href="https://www.w3.org/TR/WCAG22/#contrast-minimum">Text contrast</Link>
          <Link external href="https://www.w3.org/TR/WCAG22/#non-text-contrast">Non-text contrast</Link>
          <Link external href="https://www.w3.org/TR/WCAG22/#focus-visible">Visible focus</Link>
        </Surface>
      </Topic>
    </>
  );
}

function ComponentGuide({ name, navigate, view }: { name: ComponentName; navigate: Navigate; view: View }) {
  const { theme, config, components } = useTheme();
  const { control, backdrop } = usePreviewBackground(name);
  const doc = componentDocs[name];
  const snippet = componentAnatomy(name);
  const tab = activeGuideTab(view.topic);
  const changeTab = (next: GuideTab) => navigate("Components", name, view.native, next === "Overview" ? undefined : slug(next));
  const examples = templates.filter(template => templateParts.get(template.name)?.has(doc.parts[0]));
  const path = "#components/" + slug(name) + (view.native ? "/native" : "");
  const previewOnly = !Object.hasOwn(aiContract.components, doc.parts[0]);
  return (
    <article className={workspaceRows}>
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
        <Surface flow="section">
          <Typography variant="muted">{doc.description}</Typography>
          <GuideTabs active={tab} change={changeTab} topic={view.topic}>
            {tab === "Properties" && <PropertyReference name={name} path={path} control={control} backdrop={backdrop}
              topic={view.topic} onPreview={topic => navigate("Components", name, view.native, topic)} />}
            {tab === "Accessibility" && <>
              <Topic title="Try it" path={path} action={control}>
                <Specimen backdrop={backdrop}><Preview name={name} /></Specimen>
              </Topic>
              <AccessReview key={JSON.stringify([theme.id, config, components[name], view.native])} name={name} path={path} native={view.native} />
            </>}
            {tab === "Overview" && <>
              <Topic title="Usage" path={path} action={control}>
                <Specimen backdrop={backdrop}><Preview name={name} /></Specimen>
              </Topic>
              <Topic title="Best practices" path={path}>
                <Typography>{guidance[name][0]}</Typography>
                <Typography variant="muted">{doc.customize}</Typography>
              </Topic>
              <Topic title="Anatomy" path={path}
                action={<CopyButton text={snippet} label="Copy code" size="small" variant="neutral" mode="ghost" />}>
                <p className="text-body-sm text-fg-muted">{doc.anatomy}</p>
                <Specimen>
                  <CodeBlock code={snippet} copy={false}/>
                </Specimen>
              </Topic>
              <Topic title="Examples" path={path}>
                {guideExamples(name).map(({ label, content, target }) => (
                  <Surface key={target} flow="field" data-topic={target}>
                    <Surface flow="split">
                      <Link href={path + "/" + target}>{label}</Link>
                      <Link href={path + "/preview-" + target} aria-label={"Try " + label + " in Properties"}>Try in Properties</Link>
                    </Surface>
                    <Specimen backdrop={backdrop}>{content}</Specimen>
                  </Surface>
                ))}
              </Topic>
              <Topic title="Customization" path={path}>
                <Typography variant="muted">Inspect the foundations that affect {name}.</Typography>
                <div className="flex flex-wrap gap-(--ds-space-2)">
                  {doc.foundations.map((section) => (
                    <Button key={section} variant="neutral" mode="outline" size="small"
                      tooltip={"Foundations · " + section} onClick={() => navigate("Foundations", section)}>
                      {section} <ArrowUpRight />
                    </Button>
                  ))}
                </div>
              </Topic>
              <Topic title="API Reference" path={path} action={
                <Button size="small" variant="neutral" mode="ghost" onClick={() => changeTab("Properties")}>All properties <ArrowRight /></Button>}>
                <ApiTable name={name} rows={doc.api.slice(0, 3)} />
                <p className="text-body-xs text-fg-muted">
                  {previewOnly ? "Copy prompt prepares a maintainer brief. This component is outside the AI plan allowlist."
                    : "Copy prompt includes current settings as read-only context and the parts and props approved for AI plans."}
                </p>
              </Topic>
              {!!examples.length && <Topic title="Used in templates" path={path}>
                <Surface flow="row">{examples.map(template => <Button key={template.name} variant="neutral" mode="outline"
                  size="small" onClick={() => navigate("Templates", template.name)}>{template.name}<ArrowRight /></Button>)}</Surface>
              </Topic>}
              <Topic title="Related Components" path={path}>
                <div className="flex flex-wrap gap-(--ds-space-2)">
                  {doc.related.map((other) => (
                    <Button key={other} size="small" variant="neutral" mode="raised" onClick={() => navigate("Components", other)}>{other}<ArrowRight /></Button>
                  ))}
                </div>
              </Topic>
            </>}
          </GuideTabs>
        </Surface>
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
