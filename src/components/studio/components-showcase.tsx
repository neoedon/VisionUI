"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { aiContract } from "@/design-system/ai-policy";
import {
  componentAnatomy, componentDocs, componentGroups, componentIndex, componentNames, componentPrompt,
  isComponentName, type ComponentName,
} from "@/design-system/component-docs";
import { cn, focus } from "@/lib/utils";
import { componentSamples } from "./component-samples";
import { CopyButton } from "./copy-button";
import { slug, type Navigate, type View } from "./navigation";
import { PreviewBackgrounds, usePreviewBackground } from "./preview-background";
import { DocSection, Specimen, workspaceBody, workspaceRows } from "./section";
import { useTheme } from "./theme-provider";

function Preview({ name, compact = false }: { name: ComponentName; compact?: boolean }) {
  const { usage, wide } = componentSamples[name];
  return (
    <div className={cn("flex min-w-0 flex-1 items-center justify-center text-body-sm",
      compact ? "py-(--ds-space-2)" : "py-(--ds-space-8)")}>
      <div className={cn("min-w-0", wide && "w-full", wide && !compact && "@xl/stage:w-2/3 @3xl/stage:w-1/2")}>
        {usage}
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
  return (
    <DocSection id="components" title="Components" description="The grid follows your theme. Choose a background for each preview or use the arrow to open its details.">
      {Object.entries(componentGroups).map(([group, names]) => (
        <section key={group} className="grid min-w-0 gap-(--ds-space-3)">
          <h3 className="text-heading-6">{group}</h3>
          <div className="grid min-w-0 grid-cols-1 gap-(--ds-space-4) @2xl/stage:grid-cols-2">
            {names.map((name) => <PreviewCard key={name} name={name} navigate={navigate} />)}
          </div>
        </section>
      ))}
    </DocSection>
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
      <table className="w-full table-fixed text-left text-body-sm [overflow-wrap:anywhere]" aria-label={name + " React props"}>
        <thead className="text-fg-muted">
          <tr>
            <th scope="col" className="w-1/3 py-(--ds-space-2) text-ui-xs @md/stage:w-1/4">Prop</th>
            <th scope="col" className="py-(--ds-space-2) text-ui-xs">Type / values</th>
            <th scope="col" className="w-1/4 py-(--ds-space-2) text-ui-xs @md/stage:w-1/5">Default</th>
          </tr>
        </thead>
        <tbody>
          {componentDocs[name].api.map(([prop, type, initial]) => (
            <tr key={prop} className="align-top">
              <th scope="row" className="py-(--ds-space-3) pr-(--ds-space-2) font-mono text-body-xs">{prop}</th>
              <td className="py-(--ds-space-3) pr-(--ds-space-2) text-fg-muted">{type}</td>
              <td className="py-(--ds-space-3) font-mono text-body-xs">{initial}</td>
            </tr>
          ))}
        </tbody>
      </table>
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
        <div className="flex flex-wrap items-center gap-(--ds-space-2)">
          <CopyButton variant="neutral" mode="raised" size="small" label="Copy prompt"
            tooltip={previewOnly ? "Copy a maintainer brief for " + name : "Copy a VisionUI AI prompt for " + name}
            text={() => componentPrompt(name, config.mode, view.native, components)} />
          <Pager name={name} navigate={navigate} compact />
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
            <pre className="font-mono text-body-xs whitespace-pre-wrap [overflow-wrap:anywhere] @lg/stage:text-body-sm">
              <code>{snippet}</code>
            </pre>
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
        ? <ComponentGuide key={view.item} name={view.item} navigate={navigate} view={view} />
        : <ComponentIndex navigate={navigate} />}
    </PreviewBackgrounds>
  );
}
