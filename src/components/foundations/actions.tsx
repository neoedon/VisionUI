"use client";

import { Card } from "@/components/ui/card";
import * as React from "react";
import { Download, LockKeyhole, ShieldCheck } from "lucide-react";
import { examples, inspectPlan, formatDiagnostic, aiContract } from "@/design-system/ai-policy";
import { themeFilename, themeJson } from "@/design-system/theme-export";
import { alignmentRule, coloredContentRule, concentricRule, labelRowRule } from "@/design-system/guidelines";
import { generateMaintainerReference, generatePrompt } from "@/design-system/prompt";
import { tailwindTheme } from "@/design-system/theme";
import { generateThemeCss } from "@/design-system/tokens";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTrigger } from "@/components/ui/dialog";
import { SegmentedList, SegmentedTrigger, Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/input";
import { CopyButton } from "@/components/studio/copy-button";
import { useTheme } from "@/components/studio/theme-provider";
import { installedComponents } from "@/design-system/component-install";
import { themePreset } from "@/design-system/theme-library";
import { Surface, Typography } from "@/components/ui/surface";
import { save } from "@/lib/download";
import { Alert } from "@/components/ui/alert";
import { muted } from "./controls";

const formats = ["CSS", "Tailwind", "JSON", "AI rules"] as const;
function StandaloneExport() {
  const { theme } = useTheme();
  const [status, setStatus] = React.useState<"ready" | "pending" | "error">("ready");
  async function download() {
    setStatus("pending");
    try {
      const { standaloneZip } = await import("@/design-system/standalone");
      const data = await standaloneZip(theme);
      save(new Blob([new Uint8Array(data)], { type: "application/zip" }), themeFilename(theme.name, theme.brandName) + ".zip");
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }
  return (
    <Surface flow="field">
      <Button size="small" disabled={status === "pending"} onClick={download}>
        <Download /> {status === "pending" ? "Preparing project…" : "Download standalone ZIP"}
      </Button>
      <Typography variant="caption">Next.js project with {themePreset(theme)?.name ?? "default"} component styles,
        your overrides, both modes, font links and a theme backup. Includes brand text and logos.</Typography>
      {status === "error" && <Typography role="alert">Could not prepare the project. Check your connection and retry.</Typography>}
    </Surface>
  );
}

function ExportBody() {
  const { theme } = useTheme();
  const { config, components } = theme;
  const [format, setFormat] = React.useState<string>("CSS");
  const filename = themeFilename(theme.name, theme.brandName);
  const css = generateThemeCss(config);
  const [text, file, description] = format === "JSON"
    ? [themeJson(theme), filename + ".json", "Studio backup with brand, preset and overrides. Components JSON is for the matching installed library."]
    : format === "Tailwind" ? [`@import "tailwindcss";\n\n${css}\n\n${tailwindTheme}`, filename + ".theme.css", "Variables and Tailwind v4 bindings only. Use ZIP for component styles."]
    : format === "AI rules" ? [generatePrompt(config, components, undefined, themePreset(theme)?.id), filename + "-ai.md", "Read-only component settings, allowed properties and component plans."]
    : [css, filename + ".css", "Light and dark variables only. Use ZIP for component styles."];
  return (
    <>
      <DialogBody className="min-h-0 space-y-3 overflow-auto">
        <StandaloneExport key={theme.id} />
        <Tabs value={format} onValueChange={setFormat}>
          <SegmentedList aria-label="Format">
            {formats.map((f) => <SegmentedTrigger key={f} value={f}>{f}</SegmentedTrigger>)}
          </SegmentedList>
        </Tabs>
        <p className={muted}>{description}</p>
        {format === "JSON" && (
          <Button size="small" variant="neutral" mode="raised"
            onClick={() => save(JSON.stringify(installedComponents(config, components, themePreset(theme)?.id), null, 2), "visionui-components.json")}>
            <Download /> Components JSON
          </Button>
        )}
        <pre key={format} tabIndex={0} className="h-[40dvh] overflow-auto rounded-xl bg-subtle p-4 font-mono text-body-xs text-fg">{text}</pre>
      </DialogBody>
      <DialogFooter className="flex-wrap">
        {format !== "AI rules" && <Button size="small" variant="neutral" mode="ghost" className="sm:mr-auto" onClick={() => save(generateMaintainerReference(config, components), filename + "-reference.md")}>Reference .md</Button>}
        <Button variant="neutral" mode="raised" size="small" onClick={() => save(text, file)}><Download /> Download</Button>
        <CopyButton key={file} text={text} size="small" label={`Copy ${format}`} />
      </DialogFooter>
    </>
  );
}

export function ExportDialog() {
  const { theme } = useTheme();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="small" aria-label="Export" className="max-sm:w-8 max-sm:px-0!"><Download /><span className="max-sm:sr-only">Export</span></Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] max-w-2xl flex-col">
        <DialogHeader title="Export design system" description={<><strong className="wrap-anywhere">{theme.name}</strong> · Choose ZIP for a working project or a single file below.</>} />
        <ExportBody />
      </DialogContent>
    </Dialog>
  );
}

export function AiSummary() {
  const { config, components } = useTheme();
  return (
    <Card className="space-y-4 p-5">
      <h2 className="flex items-center gap-2 text-ui-md"><LockKeyhole className="size-4" /> Read-only access</h2>
      <div className="space-y-2">
        <h3 className="text-ui-sm">Components</h3>
        <p className="text-body-sm text-fg-muted">Bind by property. Values cannot be created, edited or used across properties.</p>
      </div>
      <div className="space-y-2">
        <h3 className="text-ui-sm">Pages & patterns</h3>
        <p className="text-body-sm text-fg-muted">Only compose the {Object.keys(aiContract.components).length} approved components. No direct styling.</p>
      </div>
      <div className="space-y-2">
        <h3 className="text-ui-sm">Required geometry</h3>
        <p className="text-body-sm text-fg-muted">{labelRowRule}</p>
        <p className="text-body-sm text-fg-muted">{coloredContentRule}</p>
        <p className="text-body-sm text-fg-muted">{alignmentRule}</p>
        <p className="text-body-sm text-fg-muted">{concentricRule} Check the rendered component after changing radius or spacing.</p>
      </div>
      <CopyButton text={() => generatePrompt(config, components)} className="w-full" label="Copy AI rules" />
    </Card>
  );
}

const tests = { page: "Page", component: "Component", mismatch: "Wrong token", override: "Raw edit" } as const;

export function PolicyDialog() {
  const { config, components } = useTheme();
  const [plan, setPlan] = React.useState(JSON.stringify(examples.mismatch, null, 2));
  const [selected, select] = React.useState<string>("mismatch");
  let errors: string[];
  try {
    const report = inspectPlan(JSON.parse(plan));
    errors = report.diagnostics.map(formatDiagnostic);
    if (report.truncated) errors.push("Fix these issues to see the remaining errors.");
  } catch (e) {
    errors = [e instanceof Error ? e.message : "Invalid plan."];
  }
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="neutral" mode="ghost" size="small" className="px-2 max-sm:w-8 max-sm:px-0!" aria-label="AI rules" tooltip="Check AI rules">
          <ShieldCheck /><span className="max-md:sr-only">AI rules</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] max-w-2xl flex-col">
        <DialogHeader title="AI permissions" icon={<ShieldCheck />} description="Validate a JSON plan without executing it or editing your theme." />
        <DialogBody className="min-h-0 space-y-4 overflow-auto">
          <div className="hidden gap-3 sm:grid sm:grid-cols-3">
            {["Foundations", "Components", "Pages & patterns"].map((s, i) => (
              <div key={s} className="space-y-1">
                <h3 className="text-ui-sm">{s}</h3>
                <p className={muted}>{["Read only. No raw edits.", "Existing tokens. Exact slot only.", "Registered components only."][i]}</p>
              </div>
            ))}
          </div>
          <p className={muted}>The plan check covers permissions, token use, nested buttons and Select structure. Verify layout, focus and contrast in the rendered UI.</p>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {Object.entries(tests).map(([k, label]) => (
              <Button key={k} variant="neutral" size="xsmall" aria-pressed={selected === k} mode={selected === k ? "solid" : "raised"} onClick={() => {
                setPlan(JSON.stringify(examples[k as keyof typeof tests], null, 2));
                select(k);
              }}>{label}</Button>
            ))}
          </div>
          <Textarea aria-label="AI plan" spellCheck={false} value={plan} onChange={(e) => { setPlan(e.target.value); select(""); }}
            className="h-[24dvh] max-sm:max-h-36" />
          <Alert status={errors.length ? "danger" : "success"} role="status">
            {errors.length ? errors.map((error, index) =>
              <Typography key={index} variant="muted">{index === 0 ? "Blocked · " : ""}{error}</Typography>
            ) : "Allowed by the current contract"}
          </Alert>
        </DialogBody>
        <DialogFooter className="flex-wrap max-sm:gap-2">
          <Button size="small" mode="raised" variant="neutral" onClick={() => save(JSON.stringify(aiContract, null, 2), "visionui-contract.json")}><Download /> Contract</Button>
          <CopyButton text={() => generatePrompt(config, components)} label="Copy AI rules" size="small" />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
