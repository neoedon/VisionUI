"use client";

import * as React from "react";
import { ConcentricCorners } from "@/components/studio/concentric-corners";
import { BrandImage } from "./brand-image";
import appIcon from "@/app/apple-icon.png";
import vectorMark from "@/app/icon.svg";
import {
  ArrowUpRight, Bell, BookOpen, Calendar, Check, Copy, Download, File, Folder, Heart,
  House, Layers, Lock, Mail, MessageCircle, Pencil, RotateCcw, Search, Settings, Star, Upload, User,
} from "lucide-react";
import { AiSummary, ExportDialog, PolicyDialog } from "@/components/foundations/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { FieldMessage, Label } from "@/components/ui/label";
import { brandFields, brandText, brandTextLimit, type BrandField } from "@/design-system/brand-copy";
import { basePath } from "@/lib/studio-path";
import { alignmentRule, coloredContentRule, labelRowRule, primaryContrastExample, repoUrl, systemMark, systemName } from "@/design-system/guidelines";
import { brandFilename } from "@/design-system/theme-export";
import { themeNameLimit } from "@/design-system/theme-library";
import { semanticTokens } from "@/design-system/tokens";
import { logoAccept, logoLimitMB, readLogoFile } from "@/lib/logo-file";
import { cn } from "@/lib/utils";
import { useCopy } from "./copy-button";
import { workspaceBody, workspaceRows } from "./section";
import { Credits } from "./credits";
import { brandSections, type BrandTab, type Navigate } from "./navigation";
import { PromptDialog } from "./prompt-dialog";
import { useTheme } from "./theme-provider";

function Group({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section data-anchor={title} className="grid min-w-0 scroll-mt-(--ds-space-4) gap-(--ds-space-3)">
      <div className="flex items-center justify-between gap-(--ds-space-2)">
        <h2 className="text-heading-6">{title}</h2>{action}
      </div>
      {children}
    </section>
  );
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card><CardContent className="grid gap-(--ds-space-2)">
      <CardTitle>{title}</CardTitle>
      <CardDescription>{children}</CardDescription>
    </CardContent></Card>
  );
}

function Inspect({ label, onClick }: { label: string; onClick: () => void }) {
  return <Button variant="neutral" mode="ghost" size="xsmall" onClick={onClick}>{label}<ArrowUpRight /></Button>;
}

function BrandColors() {
  const { config } = useTheme();
  const colors = semanticTokens(config, config.mode);
  const { copy, copied } = useCopy();
  const [last, setLast] = React.useState("");
  const tile = (key: string, title: string, tone: string, hint?: string) => (
    <Button type="button" variant="neutral" mode="ghost" layout="stack" size="small" tooltip={`Copy var(--${key})`} onClick={() => { setLast(key); copy(`var(--${key})`); }}
      className="flex-1">
      <span className={cn("flex min-w-0 flex-1 flex-col justify-between gap-(--ds-space-6) rounded-concentric-1 p-(--ds-space-4)", tone)}>
        <span className="flex w-full items-start justify-between gap-(--ds-space-1)">
          <span className="grid gap-(--ds-space-1)">{title}{hint && <span className="text-body-xs">{hint}</span>}</span>
          {copied && last === key ? <Check /> : <Copy className="invisible group-hover:visible group-focus-visible:visible" />}
        </span>
        <span className="grid w-full gap-(--ds-space-1) font-mono text-body-xs">
          <span>--{key}</span>
          <span>{copied && last === key ? "Copied" : colors[key]}</span>
        </span>
      </span>
    </Button>
  );
  return (
    <div className="grid grid-cols-2 gap-(--ds-space-3) @xl/stage:grid-cols-3">
      {tile("primary-action", "Accent", "bg-primary-action text-primary-foreground", "Primary action")}
      <div className="flex min-w-0 flex-col gap-(--ds-space-3)">
        {tile("primary-subtle", "Accent soft", "bg-primary-subtle text-fg")}
        {tile("control", "Control", "bg-control text-fg")}
      </div>
      <div className="col-span-2 flex min-w-0 flex-col gap-(--ds-space-3) @xl/stage:col-span-1">
        {tile("surface", "Surface", "bg-surface text-fg")}
        {tile("subtle", "Subtle", "bg-subtle text-fg")}
      </div>
    </div>
  );
}

function TypeSamples() {
  const { config } = useTheme();
  return (
    <div className="grid gap-(--ds-space-3) @xl/stage:grid-cols-2">
      {[["Heading", config.fontDisplay], ["Body", config.fontSans]].map(([role, name]) => (
        <Card key={role} className="min-w-0">
          <CardContent className="grid gap-(--ds-space-5)">
            <span className="text-ui-sm text-fg-muted">{role}</span>
            <p className={cn("truncate text-heading-2", role === "Heading" ? "font-display" : "font-sans")}>Aa Bb Cc</p>
            <span className="text-body-sm text-fg-muted">{name}</span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function BrandTextCard({ field }: { field: BrandField }) {
  const { theme, brandName, brandCopy, setBrandCopy } = useTheme();
  const title = brandFields[field];
  const text = brandText(brandName, brandCopy)[field];
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState<string>();
  const [failed, setFailed] = React.useState(false);
  const toggle = React.useRef<HTMLButtonElement>(null);
  const errorId = React.useId();

  function save(value: string) {
    const saved = setBrandCopy(theme.id, field, value);
    setFailed(!saved);
    // Follow undo/redo unless the user is composing, clearing or retrying text.
    setDraft(saved && value.trim() ? undefined : value);
    return saved;
  }

  function finish(reset = false) {
    if (reset && !save("")) return;
    if (!reset && failed && !save(draft ?? text)) return;
    setDraft(undefined);
    setEditing(false);
    toggle.current?.focus();
  }

  const action = (editing ? "Done editing " : "Edit ") + title;
  return (
    <Card className={cn("min-w-0", field === "description" && "@md/stage:col-span-2")}>
      <CardContent className="grid min-w-0 gap-(--ds-space-2)">
        <div className="flex flex-wrap items-center justify-between gap-(--ds-space-2)">
          <CardTitle>{title}</CardTitle>
          <div className="flex items-center gap-(--ds-space-1)">
            {editing && <Button size="xsmall" variant="neutral" mode="ghost" iconOnly
              aria-label={"Reset " + title} tooltip="Restore default" disabled={!brandCopy[field] && draft === undefined}
              onClick={() => finish(true)}><RotateCcw aria-hidden /></Button>}
            <Button ref={toggle} size="xsmall" variant="neutral" mode="ghost" iconOnly={!editing} aria-label={action} tooltip={action}
              onClick={() => editing ? finish() : setEditing(true)}>
              {editing ? <><Check aria-hidden />Done</> : <Pencil aria-hidden />}
            </Button>
          </div>
        </div>
        {editing ? (
          <Textarea autoFocus aria-label={title} maxLength={brandTextLimit} className="field-sizing-content min-w-0 wrap-anywhere"
            aria-invalid={failed} aria-describedby={failed ? errorId : undefined} value={draft ?? text}
            onChange={(event) => {
              if ((event.nativeEvent as InputEvent).isComposing) setDraft(event.target.value);
              else save(event.target.value);
            }}
            onCompositionEnd={(event) => save(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
                event.preventDefault();
                finish();
              }
            }} />
        ) : (
          <CardDescription className="min-w-0 whitespace-pre-wrap wrap-anywhere">{text}</CardDescription>
        )}
        {failed && <FieldMessage id={errorId} hasError role="alert">
          Couldn’t save this text. Check your browser storage and try again.
        </FieldMessage>}
      </CardContent>
    </Card>
  );
}

function General({ navigate }: { navigate: Navigate }) {
  const { mark, brandName, theme } = useTheme();
  return (
    <>
      <div className="grid gap-(--ds-space-3)">
        <div className="grid gap-(--ds-space-3) @2xl/stage:grid-cols-3">
          <Card className="flex min-w-0 items-center justify-center gap-(--ds-space-3) p-(--ds-space-6) @2xl/stage:flex-col">
            <span className="relative aspect-square w-1/4 shrink-0 @2xl/stage:w-2/5"><BrandImage src={mark} alt="" /></span>
            <h1 className="min-w-0 max-w-full text-center font-display text-heading-3 wrap-anywhere">{brandName}</h1>
          </Card>
          <div key={theme.id} className="grid min-w-0 gap-(--ds-space-3) @md/stage:grid-cols-2 @2xl/stage:col-span-2">
            <BrandTextCard field="description" />
            <BrandTextCard field="audience" />
            <BrandTextCard field="voiceAndTone" />
          </div>
        </div>
      </div>
      <Group title="Colors" action={<Inspect label="Color tokens" onClick={() => navigate("Foundations", "Color")} />}>
        <BrandColors />
      </Group>
      <Group title="Typography" action={<Inspect label="Type scale" onClick={() => navigate("Overview", "Typography")} />}>
        <TypeSamples />
      </Group>
      <Group title="Iconography" action={<Inspect label="Icon tokens" onClick={() => navigate("Foundations", "Icons")} />}>
        <Card><CardContent className="grid gap-(--ds-space-5)">
          <div className="flex flex-wrap items-center justify-between gap-(--ds-space-3)">
            {[House, Search, Folder, File, Layers, Calendar, Bell, MessageCircle, Mail, Star, Heart, User, Lock, Settings, BookOpen, Download].map((Icon, i) =>
              <Icon key={i} className="size-(--ds-icon-field) [stroke-width:var(--ds-icon-stroke)]" />)}
          </div>
          <CardDescription>Lucide · lucide-react</CardDescription>
        </CardContent></Card>
      </Group>
    </>
  );
}

function Guide() {
  return (
    <>
      <div className="grid gap-(--ds-space-3)">
        <div className="grid gap-(--ds-space-3) @xl/stage:grid-cols-2">
          <Note title="Keep one primary action">Name the outcome of a click. Use a quieter button for a secondary action such as Cancel.</Note>
          <Note title="Show state clearly">Pair selection with a full background fill or a checkmark. Keep keyboard focus visible on every control.</Note>
          <Note title="Hug content">{labelRowRule}</Note>
          <Note title="Align across components">{alignmentRule} The toolbar logo and workspace icons share a vertical centerline. The first navigation icon, section title, preview heading and settings tabs share a horizontal centerline on desktop.</Note>
        </div>
      </div>
      <Group title="Concentric corners"><ConcentricCorners titled={false} /><Note title="Native">On supported SwiftUI platforms, use ConcentricRectangle. Its corners follow the enclosing shape, which can be the device edge or a custom container.</Note></Group>
      <Group title="Color usage">
        <div className="grid gap-(--ds-space-3) @xl/stage:grid-cols-2">
          <Note title="Actions and surfaces">{coloredContentRule} Use the action color with its matching foreground. Check contrast again in dark mode and on hover. Click a swatch to copy its variable.</Note>
          <Note title="Primary contrast">{primaryContrastExample}</Note>
        </div>
        <BrandColors />
      </Group>
      <Group title="Type hierarchy">
        <Note title="Use type by role">Use headings to mark sections, body text for explanations and UI styles for short controls. Keep type sizes separate from spacing and corner radii.</Note>
        <TypeSamples />
      </Group>
      <Group title="AI permissions" action={<PolicyDialog />}><AiSummary /></Group>
    </>
  );
}

function BrandNameField() {
  const { theme, brandName, setBrandName } = useTheme();
  const id = React.useId();
  const [draft, setDraft] = React.useState<string>();
  const [failed, setFailed] = React.useState(false);
  function save(value: string) {
    setFailed(!setBrandName(theme.id, value));
  }
  return (
    <Card><CardContent className="grid min-w-0 gap-(--ds-space-2) @md/stage:grid-cols-[auto_minmax(0,1fr)] @md/stage:items-center @md/stage:gap-x-(--ds-space-4)">
      <Label htmlFor={id}>Brand name</Label>
      <div className="flex min-w-0 items-center gap-(--ds-space-2)">
        <Input id={id} size="small" autoComplete="off" maxLength={themeNameLimit} placeholder={systemName}
          value={draft ?? brandName} wrapperClassName="min-w-0" aria-invalid={failed}
          aria-describedby={failed ? id + "-error" : undefined}
          onChange={(event) => {
            const value = event.target.value.replace(/[\u2028\u2029]/gu, " ");
            setDraft(value);
            if (!(event.nativeEvent as InputEvent).isComposing) save(value);
          }}
          onCompositionEnd={(event) => save(event.currentTarget.value)}
          onBlur={() => setDraft(undefined)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) event.currentTarget.blur();
          }} />
        <Button size="small" variant="neutral" mode="ghost" aria-label="Reset brand name" tooltip={"Restore " + systemName}
          disabled={brandName === systemName && !failed} onClick={() => save(systemName)}>
          <RotateCcw aria-hidden />Reset
        </Button>
      </div>
      {failed && <FieldMessage id={id + "-error"} className="@md/stage:col-start-2" hasError role="alert">
        Couldn’t save the brand name. Check your browser storage and try again.
      </FieldMessage>}
    </CardContent></Card>
  );
}

const logos = [
  { slot: "mark", png: basePath + systemMark, svg: vectorMark.src },
  { slot: "appIcon", png: appIcon.src, svg: undefined },
] as const;

function LogoCard({ slot, png, svg }: typeof logos[number]) {
  const { theme, brandName, setLogo } = useTheme();
  const name = slot === "mark" ? brandName + " mark" : "App icon";
  const filename = brandFilename(brandName) + (slot === "mark" ? "" : "-app");
  const picker = React.useRef<HTMLInputElement>(null);
  const upload = React.useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const custom = theme.logos?.[slot];
  const src = custom ?? png;

  function saveLogo(value?: string) {
    if (!setLogo(theme.id, slot, value)) {
      setError("Couldn’t save this image. Check your browser storage and try again.");
      return;
    }
    setError("");
    if (!value) upload.current?.focus();
  }

  async function chooseFile(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (file.size > logoLimitMB * 1024 * 1024) {
      setError("Choose an image up to " + logoLimitMB + " MB.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const data = await readLogoFile(file, slot);
      if (input.isConnected) saveLogo(data);
    } catch {
      setError("Couldn’t open this image. Choose a PNG, JPG, WebP or SVG file.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="min-w-0 @md/stage:row-span-3 @md/stage:grid @md/stage:grid-rows-subgrid">
      <CardContent className="grid min-w-0 gap-(--ds-space-5) @md/stage:row-span-3 @md/stage:grid-rows-subgrid">
        <div className="@container/logo flex min-w-0 items-center justify-between gap-(--ds-space-2)">
          <CardTitle className="min-w-0 wrap-anywhere">{name}</CardTitle>
          <input ref={picker} type="file" hidden accept={logoAccept} aria-label={name + " file"} onChange={chooseFile} />
          <Button ref={upload} size="small" variant="neutral" mode="raised" disabled={busy}
            aria-label={"Upload " + name} tooltip={"Upload " + name} onClick={() => picker.current?.click()}
            className="@max-3xs/logo:w-(--ds-size-sm) @max-3xs/logo:px-0!">
            <Upload aria-hidden /><span className="@max-3xs/logo:sr-only">{busy ? "Saving…" : "Upload"}</span>
          </Button>
        </div>
        <span className="relative mx-auto aspect-square w-1/3">
          <BrandImage src={src} alt={name} />
        </span>
        <div className="flex flex-wrap items-center justify-center gap-(--ds-space-2) self-start">
          {Object.entries({ png: src, svg: custom ? undefined : svg }).map(([format, path]) => path && (
            <Button key={format} variant="neutral" mode="raised" size="small" asChild>
              <a href={path} download={filename + "." + format} aria-label={"Download " + name + " as " + format.toUpperCase()}>
                <Download />{format.toUpperCase()}
              </a>
            </Button>
          ))}
          {custom && <Button variant="neutral" mode="ghost" size="small" aria-label={"Reset " + name}
            disabled={busy} onClick={() => saveLogo()}><RotateCcw aria-hidden />Reset</Button>}
          {error && <FieldMessage className="basis-full" hasError role="alert">{error}</FieldMessage>}
        </div>
      </CardContent>
    </Card>
  );
}

function Assets() {
  const { theme } = useTheme();
  return (
    <>
      <div className="grid gap-(--ds-space-3)">
        <BrandNameField key={theme.id} />
        <div className="grid gap-(--ds-space-3) @md/stage:grid-cols-2">
          {logos.map((logo) => <LogoCard key={theme.id + logo.slot} {...logo} />)}
        </div>
        <FieldMessage>PNG, JPG, WebP or SVG up to {logoLimitMB} MB. Uploads are saved as PNGs in this browser and included in the theme JSON.</FieldMessage>
      </div>
      <Group title="Theme files" action={<ExportDialog />}>
        <Note title="Foundations">Download the standalone ZIP to run your theme and components together. Choose JSON for a Studio backup. CSS and Tailwind files only include styles and bindings.</Note>
      </Group>
      <Group title="Resources">
        <Card><CardContent className="flex flex-wrap gap-(--ds-space-3)">
          <PromptDialog defaultTab="install"><Button size="small">Install {systemName}</Button></PromptDialog>
          <PromptDialog defaultTab="skill"><Button variant="neutral" mode="raised" size="small">Agent skill</Button></PromptDialog>
          <Button variant="neutral" mode="ghost" size="small" asChild><a href={repoUrl} target="_blank" rel="noreferrer">GitHub<ArrowUpRight /></a></Button>
        </CardContent></Card>
        <Credits />
      </Group>
    </>
  );
}

export function Brand({ item, navigate }: { item: BrandTab; navigate: Navigate }) {
  return (
    <div className={workspaceRows}>
      <header data-anchor={brandSections[item][0]} className="flex items-center justify-between gap-(--ds-space-2) self-center">
        <h2 className="text-heading-6">{brandSections[item][0]}</h2>
        {item === "General" && <Inspect label="Assets" onClick={() => navigate("Brand", "Assets")} />}
      </header>
      <div className={cn(workspaceBody, "gap-(--ds-space-8) pt-(--ds-space-3)")}>
        {item === "General" ? <General navigate={navigate} /> : item === "Guide" ? <Guide /> : <Assets />}
      </div>
    </div>
  );
}
