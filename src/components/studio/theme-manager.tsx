"use client";

import * as React from "react";
import { Check, ChevronsUpDown, CloudOff, Download, Pencil, Plus, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { Link } from "@/components/ui/navigation";
import { Table } from "@/components/ui/table";
import { Surface, Typography } from "@/components/ui/surface";
import { presetIndex, presetReferences, type PresetReference } from "@/design-system/preset-references";
import { DocSection } from "./section";
import type { Navigate } from "./navigation";
import { ColorSwatch } from "@/components/color-swatch";
import { Button } from "@/components/ui/button";
import { TemplateExample } from "./template-examples";
import { ToggleButton, ToggleButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import WeeklyReport from "./weekly-report";
import { RevenueCard } from "./pattern-gallery";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTrigger } from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { FieldMessage, Label } from "@/components/ui/label";
import { themeFilename, themeJson } from "@/design-system/theme-export";
import { nameTaken, themeNameLimit, type SavedTheme } from "@/design-system/theme-library";
import { primaryFor } from "@/design-system/tokens";
import { save } from "@/lib/download";
import { cn } from "@/lib/utils";
import { useTheme } from "./theme-provider";

function ThemeEditor({ target, onCreate }: { target?: SavedTheme; onCreate?: () => void }) {
  const { themes, createTheme, renameTheme } = useTheme();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [copy, setCopy] = React.useState(true);
  const id = React.useId();
  const duplicate = nameTaken(themes, name, target?.id);
  const invalid = !name.trim() || duplicate;
  const action = target ? "Rename " + target.name : "New theme";

  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (next) { setName(target?.name ?? ""); setCopy(true); }
      setOpen(next);
    }}>
      <DialogTrigger asChild>
        {target ? (
          <Button size="small" variant="neutral" mode="ghost" iconOnly aria-label={action} tooltip="Rename theme"><Pencil /></Button>
        ) : (
          <Button size="small"><Plus />New theme</Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader title={target ? "Rename theme" : "New theme"} />
        <DialogBody>
          <Form id={id} onValidSubmit={() => {
            if (invalid) return;
            if (target) renameTheme(target.id, name);
            else createTheme(name, copy);
            setOpen(false);
            if (!target) onCreate?.();
          }}>
            <div className="grid min-w-0 gap-(--ds-space-2)">
              <Label htmlFor={id + "-name"}>Theme name</Label>
              <Input id={id + "-name"} required maxLength={themeNameLimit} autoComplete="off" placeholder="Enter a name" value={name}
                aria-invalid={duplicate} aria-describedby={duplicate ? id + "-error" : undefined}
                onChange={(event) => setName(event.target.value)} />
              {duplicate && <FieldMessage id={id + "-error"} hasError role="alert">This name is already in use.</FieldMessage>}
            </div>
            {!target && (
              <div className="grid gap-(--ds-space-2)">
                <Label htmlFor={id + "-copy"}>
                  <Checkbox id={id + "-copy"} checked={copy} onCheckedChange={(checked) => setCopy(checked === true)} />
                  Copy current theme
                </Label>
                <FieldMessage>{copy ? "Includes the brand name, text, logos, styles and component settings." : "Start with VisionUI defaults."}</FieldMessage>
              </div>
            )}
          </Form>
        </DialogBody>
        <DialogFooter className="flex-wrap">
          <DialogClose asChild><Button size="small" variant="neutral" mode="ghost">Cancel</Button></DialogClose>
          <Button type="submit" form={id} size="small" disabled={invalid}>{target ? "Save name" : "Create theme"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ImportTheme({ onImport }: { onImport: () => void }) {
  const { importTheme, themes } = useTheme();
  const picker = React.useRef<HTMLInputElement>(null);
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ error: string } | { added: string }>();
  const added = feedback && "added" in feedback && themes.find((item) => item.id === feedback.added);

  async function readFile(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = ""; // Allow the same backup to be imported again.
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setFeedback({ error: "Choose a theme JSON file up to 1 MB." });
      return;
    }
    setFeedback(undefined);
    setBusy(true);
    try {
      const raw = await file.text();
      if (!input.isConnected) return;
      const result = importTheme(raw, file.name);
      if (result === "invalid") {
        setFeedback({ error: "Choose a full theme JSON exported from VisionUI or Cards." });
      } else if (result === "storage") {
        setFeedback({ error: "Couldn’t save the new theme. Check your browser storage and try again." });
      } else {
        setFeedback({ added: result.id });
        onImport();
      }
    } catch {
      setFeedback({ error: "Couldn’t read the file. Choose another JSON file." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {feedback && "error" in feedback && <FieldMessage className="basis-full" hasError role="alert">{feedback.error}</FieldMessage>}
      {added && <FieldMessage className="min-w-0 basis-full wrap-anywhere" role="status">Imported “{added.name}”. Select it to switch.</FieldMessage>}
      <input ref={picker} type="file" hidden accept=".json,application/json" aria-label="Theme JSON file" onChange={readFile} />
      <Button size="small" variant="neutral" mode="raised" disabled={busy} onClick={() => picker.current?.click()}>
        <Upload aria-hidden />{busy ? "Importing…" : "Import JSON"}
      </Button>
    </>
  );
}

function DeleteTheme({ target, onDelete }: { target: SavedTheme; onDelete: () => void }) {
  const { themes, theme, deleteTheme } = useTheme();
  const next = themes.find((t) => t.id !== target.id);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="small" variant="neutral" mode="ghost" iconOnly aria-label={"Delete " + target.name} tooltip="Delete theme"><Trash2 /></Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader title="Delete theme?" description={
          <>“<strong className="wrap-anywhere">{target.name}</strong>” and its saved settings will be removed from this browser. This cannot be undone.
            {!next ? " VisionUI will start with a fresh default theme." : target.id === theme.id && <> You’ll switch to <strong className="wrap-anywhere">{next.name}</strong>.</>}
          </>
        } />
        <DialogFooter className="flex-wrap">
          <DialogClose asChild><Button size="small" variant="neutral" mode="raised">Cancel</Button></DialogClose>
          <DialogClose asChild>
            <Button size="small" variant="danger" onClick={() => { deleteTheme(target.id); onDelete(); }}>Delete theme</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function swatch({ config }: SavedTheme) {
  return primaryFor(config, config.mode);
}

export function ThemeManager({ className }: { className?: string }) {
  const { theme, themes, selectTheme, storageError } = useTheme();
  const [open, setOpen] = React.useState(false);
  const selected = React.useRef<HTMLButtonElement>(null);
  const lastRow = React.useRef<HTMLDivElement>(null);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="small" variant="neutral" mode="raised" className={cn("min-w-0 shrink px-(--ds-space-3)", className)}
          aria-label={"Themes · " + theme.name} tooltip={storageError ? "Unsaved changes · Export your theme" : "Manage themes · " + theme.name}>
          {storageError ? <CloudOff aria-hidden /> : <ColorSwatch value={swatch(theme)} className="size-(--ds-icon-size) rounded-full @max-3xs/identity:hidden" />}
          <span className="truncate">{theme.name}</span>
          <ChevronsUpDown aria-hidden />
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] max-w-lg flex-col">
        <DialogHeader title="Themes" description={storageError
          ? "Browser storage is unavailable or unreadable. Export your themes before leaving."
          : "Changes are saved automatically in this browser."} />
        <DialogBody className="@container/themes grid min-h-0 grid-cols-1 gap-(--ds-space-2) overflow-y-auto overscroll-contain">
          {themes.map((item, index) => {
            const current = item.id === theme.id;
            return (
              <Card key={item.id} ref={index === themes.length - 1 ? lastRow : undefined}
                className="grid min-w-0 grid-cols-1 items-center gap-(--ds-space-2) p-(--ds-space-2) @sm/themes:grid-cols-[minmax(0,1fr)_auto]">
                <Button size="small" variant="neutral" mode="ghost" aria-pressed={current}
                  ref={current ? selected : undefined} aria-label={"Use " + item.name}
                  layout="row"
                  onClick={() => { selectTheme(item.id); setOpen(false); }}>
                  <ColorSwatch value={swatch(item)} className="size-(--ds-size-sm) rounded-lg" />
                  <span className="grid min-w-0 flex-1 gap-(--ds-space-1) wrap-anywhere">
                    <span>{item.name}</span>
                    <span className="text-body-xs text-fg-muted">{item.config.fontSans} · {item.config.mode === "dark" ? "Dark" : "Light"}</span>
                  </span>
                  {current && <Check aria-hidden />}
                </Button>
                <div className="ml-auto flex items-center gap-(--ds-space-1)">
                  <Button size="small" variant="neutral" mode="ghost" iconOnly aria-label={"Export " + item.name + " as JSON"} tooltip="Export JSON"
                    onClick={() => save(themeJson(item), themeFilename(item.name, item.brandName) + ".json")}><Download /></Button>
                  <ThemeEditor target={item} />
                  <DeleteTheme target={item} onDelete={() => requestAnimationFrame(() => selected.current?.focus())} />
                </div>
              </Card>
            );
          })}
        </DialogBody>
        <DialogFooter className="shrink-0 flex-wrap gap-(--ds-space-2)">
          <DialogClose asChild><Link href="#themes/all-presets">Theme presets</Link></DialogClose>
          <ImportTheme onImport={() => requestAnimationFrame(() => lastRow.current?.scrollIntoView({ block: "nearest" }))} />
          <ThemeEditor onCreate={() => setOpen(false)} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function typePair({ fontDisplay, fontSans }: SavedTheme["config"]) {
  return fontDisplay === fontSans ? fontSans : fontDisplay + " · " + fontSans;
}

const scenes = [
  { label: "Report", template: "" },
  { label: "Sign in", template: "Login card" },
  { label: "Prompts", template: "Prompt library" },
  { label: "Course", template: "Course detail" },
];

// Keep the same mounted example when the user changes the surrounding preset.
function PresetPreview({ preset, navigate }: { preset: PresetReference; navigate: Navigate }) {
  const { theme, config } = useTheme();
  const [scene, changeScene] = React.useState(scenes[0]);
  return (
    <DocSection id="themes" title={preset.name}>
      <Surface flow="split">
        <Surface flow="row">
          <ColorSwatch value={swatch(theme)} label="Primary color" />
          <Typography variant="label">{theme.name} · {config.mode === "dark" ? "Dark" : "Light"}</Typography>
          <Typography variant="muted">{typePair(config)}</Typography>
        </Surface>
        <Button size="small" variant="neutral" mode="outline" onClick={() => navigate("Themes", presetIndex)}>All presets</Button>
      </Surface>
      <Surface flow="split">
        <ToggleButtonGroup type="single" aria-label="Theme preview" value={scene.label}
          onValueChange={label => {
            const next = scenes.find(option => option.label === label);
            if (next) changeScene(next);
          }}>
          {scenes.map(({ label }) => <ToggleButton key={label} value={label}>{label}</ToggleButton>)}
        </ToggleButtonGroup>
        {scene.template && <Button variant="neutral" mode="outline" size="small"
          onClick={() => navigate("Templates", scene.template)}>Open template</Button>}
      </Surface>
      {scene.template ? <TemplateExample name={scene.template} /> : (
        <Surface flow="columns">
          <RevenueCard />
          <WeeklyReport />
        </Surface>
      )}
      <Surface flow="split">
        <Surface flow="row">
          <Button size="small" variant="neutral" mode="outline" onClick={() => navigate("Components", "Button")}>Button</Button>
          <Button size="small" variant="neutral" mode="outline" onClick={() => navigate("Templates", preset.template)}>{preset.template}</Button>
          <Button size="small" variant="neutral" mode="outline" onClick={() => navigate("Templates")}>All templates</Button>
        </Surface>
        <Link external href={"https://astryx.atmeta.com/themes?theme=" + preset.name.toLowerCase()}>View original on Astryx</Link>
      </Surface>
    </DocSection>
  );
}

export function ThemeReferences({ item, navigate, native }: { item: string; navigate: Navigate; native: boolean }) {
  const [compare, choose] = React.useState<string[]>([]);
  const { theme, themes } = useTheme();
  const current = presetReferences.find(preset => preset.name === item);
  if (current) return <PresetPreview preset={current} navigate={navigate} />;
  const comparing = compare.length === 2;
  const shown = comparing ? presetReferences.filter(preset => compare.includes(preset.name)) : presetReferences;
  const settings = (preset: PresetReference) => themes.find(draft => draft.id === preset.id)?.config ?? preset.config;
  return (
    <DocSection id="themes" title="Theme presets">
      <Surface flow="split">
        <Typography variant="muted">{comparing ? "Compare presets" : compare.length ? "Choose one more preset to compare."
          : "Apply an Astryx preset across the studio or select two to compare."}</Typography>
        {compare.length > 0 && <Button size="small" mode="outline" variant="neutral" onClick={() => choose([])}>Clear selection</Button>}
      </Surface>
      <Surface flow="columns">
        {shown.map(preset => {
          const selected = compare.includes(preset.name);
          const active = theme.id === preset.id;
          return (
            <Card key={preset.id}>
              <CardContent>
                <Surface flow="section">
                  <Link action href={"#themes/" + preset.name.toLowerCase() + (native ? "/native" : "")}
                    aria-label={"Apply " + preset.name + " preset"}>
                    <Image src={preset.image} alt="" unoptimized />
                  </Link>
                  <Surface flow="field">
                    <CardTitle role="heading" aria-level={3}>{preset.name}</CardTitle>
                    <Typography variant="caption">{typePair(settings(preset))}</Typography>
                  </Surface>
                  <Surface flow="row">
                    <Button size="small" variant={active ? "primary" : "neutral"} mode={active ? "solid" : "outline"}
                      aria-label={(active ? "Preview " : "Use ") + preset.name} onClick={() => navigate("Themes", preset.name)}>
                      {active ? "Active · Preview" : "Apply preset"}
                    </Button>
                    <Button size="small" mode="ghost" variant="neutral" aria-pressed={selected}
                      aria-label={"Compare " + preset.name}
                      onClick={() => choose(list => selected ? list.filter(name => name !== preset.name) : [...list, preset.name])}>
                      {selected ? "Selected" : "Compare"}
                    </Button>
                  </Surface>
                </Surface>
              </CardContent>
            </Card>
          );
        })}
      </Surface>
      {comparing && <Table layout="reference" label="Compare presets"
        rows={shown} rowKey={preset => preset.name} columns={[
          { key: "theme", header: "Preset", cell: preset => preset.name },
          { key: "fonts", header: "Typefaces", cell: preset => typePair(settings(preset)) },
          { key: "primary", header: "Primary", cell: preset => {
            const config = settings(preset);
            return primaryFor(config, config.mode);
          } },
          { key: "shape", header: "Buttons", cell: preset => settings(preset).buttonShape === "pill" ? "Pill" : "Match radius" },
          { key: "mode", header: "Mode", cell: preset => settings(preset).mode === "dark" ? "Dark" : "Light" },
          { key: "template", header: "Suggested template", cell: preset => preset.template },
        ]} />}
    </DocSection>
  );
}
