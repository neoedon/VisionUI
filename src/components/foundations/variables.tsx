"use client";

import { Accordion, AccordionColumns, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import { Card } from "@/components/ui/card";
import { ColorSwatch } from "@/components/color-swatch";
import * as React from "react";
import { Check, Copy, CornerDownRight, LockKeyhole, SearchX } from "lucide-react";
import { copyText, displayValue, type Entry, type Section } from "@/design-system/catalog";
import { metrics, typeMetrics } from "@/design-system/foundation-values";
import { semanticTokens } from "@/design-system/tokens";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/studio/theme-provider";
import { useCopy } from "@/components/studio/copy-button";
import { cn } from "@/lib/utils";
import { canEdit, ColorControls, MetricControl, muted } from "./controls";

export function Palette({ onPick }: { onPick: (name: string) => void }) {
  const { config } = useTheme();
  const colors = semanticTokens(config, config.mode);
  return (
    <div className="grid grid-cols-3 gap-3 @xl/stage:grid-cols-6">
      {["danger", "warning", "caution", "success", "info", "highlight"].map((key) => (
        <Button key={key} variant="neutral" mode="ghost" size="small" layout="stack" onClick={() => onPick(key)} tooltip={`Inspect --${key}`}>
          <span className="flex h-24 flex-col overflow-hidden rounded-concentric-1">
            <span className="flex-1" style={{ background: colors[key] }} />
            <span className="flex h-6">{["subtle", "line", "fg"].map((suffix) =>
              <span key={suffix} className="flex-1" style={{ background: colors[key + "-" + suffix] }} />)}</span>
          </span>
          <span className="truncate capitalize">{key}</span>
        </Button>
      ))}
    </div>
  );
}

function Value({ value, section }: { value: string; section: Section }) {
  const isColor = /^(#|rgb\(|transparent)/.test(value);
  return (
    <span className="flex min-w-0 items-center gap-(--ds-space-2)">
      {isColor && <ColorSwatch value={value} className="size-5 rounded-md" />}
      {section === "Radius" && <span className="size-6 shrink-0 bg-track-strong" style={{ borderRadius: value }} />}
      {section === "Elevation" && <span className="size-6 shrink-0 rounded-md bg-surface" style={{ boxShadow: value }} />}
      {section === "Spacing" && <span className="h-2 max-w-1/2 shrink-0 rounded-xs bg-fg" style={{ width: value }} />}
      <Tooltip content={value}><span className="truncate text-fg-muted">{value}</span></Tooltip>
    </span>
  );
}

export function Inspector({ entry, go }: { entry: Entry; go: (name: string) => void }) {
  const { key, section, light, dark, label, source, binding } = entry;
  const uses = entry.uses;
  const { config } = useTheme();
  const { copy, copied } = useCopy();
  const [modeCopied, setModeCopied] = React.useState("");
  const tw = section === "Tailwind";
  const linked = [source, binding].filter((s): s is string => !!s);
  return (
    <div className="space-y-4 px-4 pb-4">
      {label && <p className={muted}>{label}</p>}
      <Card className="grid gap-3 p-3">
        {(light === dark ? ["light"] as const : ["light", "dark"] as const).map((mode) => (
          <div key={mode} className="space-y-1">
            <div className={muted}>{tw ? "Tailwind declaration" : light === dark ? "Both modes" : mode === "light" ? "Light" : "Dark"}</div>
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 text-body-xs break-all">{entry[mode]}</code>
              <Button tooltip="Copy value" aria-label={`Copy ${mode} value`} variant="neutral" mode="ghost" size="xxsmall" iconOnly onClick={() => { setModeCopied(mode); copy(entry[mode]); }}>{copied && modeCopied === mode ? <Check /> : <Copy />}</Button>
            </div>
          </div>
        ))}
        {linked.map((k) => (
          <Button key={k} variant="neutral" mode="ghost" size="xsmall" layout="row" onClick={() => go(k)}>
            <CornerDownRight /><span>{k === binding ? "Tailwind" : "Source"}</span><span className="min-w-0 flex-1 break-all">--{k}</span>
          </Button>
        ))}
      </Card>
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn(muted, "inline-flex items-center gap-(--ds-space-2)")}><LockKeyhole className="size-3" /> AI use</span>
        {uses.length ? uses.map((use) => <Badge key={use} variant="soft" asChild><code>{use}</code></Badge>) : <span className={muted}>No direct binding</span>}
      </div>
      {canEdit(key) && (key in typeMetrics || key in metrics
        ? <MetricControl name={key} />
        : <ColorControls name={key} />)}
      {key in typeMetrics && typeMetrics[key].unit === "px" && <p className={muted}>Base value before type scale. Rendered at {displayValue(key, config)} with a 16px root.</p>}
    </div>
  );
}

function Columns({ name, value, modes }: { name: React.ReactNode; value: React.ReactNode; modes?: React.ReactNode[] }) {
  return (
    <>
      <span className="flex min-w-0 flex-1 items-center gap-(--ds-space-2)">{name}</span>
      <span className={cn("w-1/3 min-w-0", modes && "@lg:hidden")}>{value}</span>
      {modes?.map((content, i) => <span key={i} className="hidden w-1/4 min-w-0 @lg:block">{content}</span>)}
    </>
  );
}

function Row({ entry, go, paired }: {
  entry: Entry; go: (name: string) => void; paired: boolean;
}) {
  const { config } = useTheme();
  const { copied, copy } = useCopy();
  const { key, section } = entry;
  const tw = section === "Tailwind";
  const copyLabel = tw ? "Copy declaration" : "Copy CSS variable";
  return (
    <AccordionItem id={`variable-${key}`} value={key} className="scroll-mt-24">
      <AccordionTrigger action={
        <Button variant="neutral" mode="ghost" size="small" iconOnly tooltip={copied ? "Copied" : copyText(entry)}
          aria-label={`${copyLabel} --${key}`} onClick={() => copy(copyText(entry))}>{copied ? <Check /> : <Copy />}</Button>
      }>
        <Columns
          name={<>
            <span className="min-w-0 break-all">--{key}</span>
            {entry.modified && <Tooltip content="Modified"><span aria-label="Modified" role="img" className="size-1 shrink-0 rounded-full bg-fg" /></Tooltip>}
          </>}
          value={<Value section={section} value={displayValue(key, config) ?? entry[config.mode]} />}
          modes={paired ? [<Value key="light" section={section} value={entry.light} />, <Value key="dark" section={section} value={entry.dark} />] : undefined}
        />
      </AccordionTrigger>
      <AccordionContent><Inspector entry={entry} go={go} /></AccordionContent>
    </AccordionItem>
  );
}

function ApprovedRow({ entry }: { entry: Entry }) {
  const { copied, copy } = useCopy();
  return (
    <Button type="button" variant="neutral" mode="ghost" layout="row" size="small"
      tooltip={`Copy --${entry.key}`} onClick={() => copy("--" + entry.key)}>
      <span className="min-w-0 flex-1 break-all">--{entry.key}</span>
      <span>{copied ? "Copied" : entry.section}</span>
      {copied ? <Check /> : <Copy />}
    </Button>
  );
}

type VariableListProps = {
  entries: Entry[];
  active: string;
  setActive: (key: string) => void;
  go: (key: string) => void;
  showSection: boolean;
  byUse: boolean;
  empty: string;
};

export function VariableList({ entries, active, setActive, go, showSection, byUse, empty }: VariableListProps) {
  const { config, brandName } = useTheme();
  const groups = new Map<string, Entry[]>();
  for (const entry of entries) {
    const name = byUse ? entry.uses.join(" · ") : [showSection && entry.section, entry.group].filter(Boolean).join(" / ");
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(entry);
  }
  if (!entries.length) return (
    <Card className="flex flex-col items-center gap-3 px-4 py-12 text-body-sm text-fg-muted">
      <SearchX className="size-6" />{empty}
    </Card>
  );
  return (
    <div className="space-y-4">
      {Array.from(groups, ([title, rows]) => {
        if (byUse) return (
          <Card className="p-2" key={title}>
            <h3 className="flex items-center gap-2 px-3 py-2 text-ui-sm">
              <LockKeyhole className="size-4 text-fg-muted" />{title}<span className={muted}>{rows.length}</span>
            </h3>
            {rows.map((e) => <ApprovedRow entry={e} key={e.key} />)}
          </Card>
        );
        const { section, group } = rows[0];
        const paired = ["Color", "Elevation", "Material", "shadcn/ui"].includes(section);
        return (
          <Card key={title} className="@container p-2">
            <AccordionColumns action={<span aria-hidden className="w-(--ds-size-sm) shrink-0" />}>
              <Columns
                name={<span role="heading" aria-level={3} className="min-w-0 truncate">{title}</span>}
                value={<span className={muted}>{paired ? (config.mode === "light" ? "Light" : "Dark") : section === "Tailwind" ? "Mapping" : "Value"}</span>}
                modes={paired ? [<span key="light" className={muted}>Light</span>, <span key="dark" className={muted}>Dark</span>] : undefined}
              />
            </AccordionColumns>
            {section === "Typography" && group.startsWith("text-") && (
              <div className="overflow-hidden px-3 py-2">
                <div className={cn(group, "truncate")}>
                  {brandName} Studio
                </div>
              </div>
            )}
            <Accordion type="single" collapsible value={active} onValueChange={setActive}>
              {rows.map((e) => <Row key={e.key} entry={e} paired={paired} go={go} />)}
            </Accordion>
          </Card>
        );
      })}
    </div>
  );
}
