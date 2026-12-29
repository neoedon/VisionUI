"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import { FieldMessage, Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Surface } from "@/components/ui/surface";
import { ColorSwatch } from "@/components/ui/color-swatch";
import { primaryFor } from "@/design-system/tokens";
import { presetById, themePresets } from "@/design-system/theme-presets";
import { Tooltip } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/field-controls";
import { SegmentedList, SegmentedTrigger, Tabs } from "@/components/ui/tabs";
import { ComponentSettings } from "@/components/studio/component-settings";
import type { ComponentName } from "@/design-system/component-docs";
import { useTheme } from "@/components/studio/theme-provider";
import { sections, displayValue, type Entry, type Section } from "@/design-system/catalog";
import { cn } from "@/lib/utils";
import { Controls, canEdit, muted } from "./controls";
import { Inspector } from "./variables";
import { ExportDialog, PolicyDialog } from "./actions";

const styleSections: Section[] = ["Color", "Typography", "Radius", ...sections.filter((s) =>
  !["Color", "Typography", "Radius", "shadcn/ui", "Tailwind"].includes(s))];

function VariablePanel({ entries }: { entries: Entry[] }) {
  const { config } = useTheme();
  const [query, setQuery] = React.useState("");
  const [editable, setEditable] = React.useState(false);
  const [selected, setSelected] = React.useState("");
  const list = React.useRef<HTMLDivElement>(null);
  const q = query.trim().toLowerCase().replace(/^var\(/, "").replace(/\)$/, "");
  const groups = new Map<Section, Entry[]>();
  let total = 0;
  for (const entry of entries) {
    if (editable && !canEdit(entry.key)) continue;
    if (q && ![`--${entry.key}`, entry.section, entry.group, entry.label, ...entry.uses].join(" ").toLowerCase().includes(q)) continue;
    if (!groups.has(entry.section)) groups.set(entry.section, []);
    groups.get(entry.section)!.push(entry);
    total++;
  }
  function go(key: string) {
    setQuery("");
    setEditable(false);
    setSelected(key);
    requestAnimationFrame(() => list.current?.querySelector('[data-slot="accordion-item"][data-state="open"]')?.scrollIntoView({ block: "center" }));
  }
  return (
    <>
      <div className="grid gap-(--ds-space-2) p-(--ds-space-1)">
        <SearchField size="small" aria-label="Find a variable" placeholder="Find a variable" value={query}
          onValueChange={setQuery} clearLabel="Clear filter" />
        <div className="flex items-center justify-between gap-(--ds-space-2)">
          <span className={muted} aria-live="polite">{total} variables</span>
          <Button type="button" variant="neutral" mode="ghost" size="xxsmall"
            aria-pressed={editable} onClick={() => setEditable(!editable)}>{editable && <Check />}Editable only</Button>
        </div>
      </div>
      <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-(--ds-space-1)">
        {total === 0 && <p className={muted}>No matching variables</p>}
        <Accordion type="single" collapsible value={selected} onValueChange={setSelected}>
          {Array.from(groups, ([name, rows]) => (
            <section key={name} className="mb-(--ds-space-5)">
              <h3 className="mb-(--ds-space-2) text-ui-sm">{name}</h3>
              <div className="grid gap-(--ds-space-2)">
                {rows.map((e) => (
                  <Card key={e.key} className="min-w-0">
                    <AccordionItem value={e.key}>
                      <AccordionTrigger>
                        <Tooltip content={`--${e.key}`}>
                          <span className="min-w-0 flex-1 truncate">--{e.key}</span>
                        </Tooltip>
                        <span className="max-w-1/3 truncate text-fg-muted">{displayValue(e.key, config) ?? e[config.mode]}</span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <Inspector entry={e} go={go} />
                      </AccordionContent>
                    </AccordionItem>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </Accordion>
      </div>
    </>
  );
}

function ThemePresetSelect() {
  const { theme, themes, selectTheme } = useTheme();
  const id = React.useId();
  const local = themes.filter(item => !presetById(item.id));
  return (
    <Surface flow="list">
      <Surface flow="field">
        <Label htmlFor={id}>Theme preset</Label>
        <Select value={theme.id} onValueChange={selectTheme}>
          <SelectTrigger id={id} size="small"><SelectValue>{theme.name}</SelectValue></SelectTrigger>
          <SelectContent>
            {local.length > 0 && <SelectGroup>
              <SelectLabel>My themes</SelectLabel>
              {local.map(item => <SelectItem key={item.id} value={item.id}>
                <ColorSwatch value={primaryFor(item.config, item.config.mode)} />{item.name}
              </SelectItem>)}
            </SelectGroup>}
            <SelectGroup>
              <SelectLabel>Astryx</SelectLabel>
              {themePresets.map(preset => {
                const draft = themes.find(item => item.id === preset.id);
                const config = draft?.config ?? preset.config;
                return <SelectItem key={preset.id} value={preset.id}>
                  <ColorSwatch value={primaryFor(config, config.mode)} />
                  {draft && draft.name !== preset.name ? preset.name + " · " + draft.name : preset.name}
                </SelectItem>;
              })}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Surface>
    </Surface>
  );
}

export function SettingsPanel({ entries, section, visible, component }: { component?: ComponentName; entries: Entry[]; section?: string; visible: boolean }) {
  const { storageError } = useTheme();
  const [panel, setPanel] = React.useState(component ? "component" : "style");
  const scroll = React.useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = React.useState(["Color", "Typography", "Radius"]);
  React.useEffect(() => {
    if (!visible || panel !== "style" || !section) return;
    const frame = requestAnimationFrame(() => {
      const group = scroll.current?.querySelector<HTMLElement>(`[data-section="${section}"]`);
      if (!group || !scroll.current) return;
      setExpanded((current) => current.includes(section) ? current : [...current, section]);
      if (section === styleSections[0]) scroll.current.scrollTop = 0;
      else scroll.current.scrollTop += group.getBoundingClientRect().top - scroll.current.getBoundingClientRect().top;
    });
    return () => cancelAnimationFrame(frame);
  }, [section, panel, visible]);
  return (
    <>
      <Tabs value={panel} onValueChange={setPanel} className="min-w-0 shrink-0 p-(--ds-space-1) lg:w-screen lg:max-w-full lg:self-center lg:py-0">
        <SegmentedList aria-label={component ? "Component and global controls" : "Global controls"}>
          {component && <SegmentedTrigger value="component">
            <Tooltip content={component}><span className="truncate">{component}</span></Tooltip>
          </SegmentedTrigger>}
          <SegmentedTrigger value="style">Style</SegmentedTrigger>
          <SegmentedTrigger value="variables">Variables</SegmentedTrigger>
        </SegmentedList>
      </Tabs>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:pt-(--ds-space-1)">
        {component && panel === "component" && <ComponentSettings name={component} />}
        <div ref={scroll} className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain p-(--ds-space-1)", panel !== "style" && "hidden")}>
          <ThemePresetSelect />
          <Accordion type="multiple" value={expanded} onValueChange={setExpanded}>
            {styleSections.map((name) => (
              <AccordionItem key={name} value={name} data-section={name} className="mb-(--ds-space-3)">
                <AccordionTrigger>{name}</AccordionTrigger>
                {/* Paint the card outside the accordion's animated height clip. */}
                <Card className="has-[>[hidden]]:hidden">
                  <AccordionContent className="grid-cols-1 gap-(--ds-space-4) p-(--ds-space-3)">
                    <Controls section={name} />
                  </AccordionContent>
                </Card>
              </AccordionItem>
            ))}
          </Accordion>
          <FieldMessage hasError={storageError} className="justify-center py-(--ds-space-3)">
            {storageError ? "Storage unavailable. Export to keep your changes." : <><Check />Saved in this browser</>}
          </FieldMessage>
        </div>
        {panel === "variables" && <VariablePanel entries={entries} />}
        <div className="flex shrink-0 items-center justify-end gap-(--ds-space-2) px-(--ds-space-1) py-(--ds-space-2)">
          <PolicyDialog /><ExportDialog />
        </div>
      </div>
    </>
  );
}
