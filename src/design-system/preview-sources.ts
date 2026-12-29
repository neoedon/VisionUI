import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { componentNames } from "./component-docs";
import { templates } from "./template-catalog";
import { systemMark } from "./guidelines";

// Only ship reviewed sample modules. Never copy the editor, storage or an entire source tree.
const examples = [
  "access-request", "brand-image", "chat", "component-samples", "concentric-corners", "customer-support",
  "data-workspace", "inbox", "page-samples", "preview-background", "recording-workspace", "reports",
  "sample-audio", "scheduling", "support-patterns", "template-examples", "workflow-templates", "canvas-editor", "checkout-wizard",
  "cases/operations", "cases/publishing", "cases/dispatch", "cases/readership", "cases/preferences", "cases/shared", "cases/gallery",
  ...["audio", "charts", "colors", "data", "dates", "display", "forms", "maps", "menus", "messaging", "touch", "workspaceKit"]
    .map(file => "samples/" + file),
];
export const previewInputs = [
  ...examples.map(name => "src/components/studio/" + name + ".tsx"),
  ...["print-edition", "template-store", "recording-model", "reply-preview", "sample-colors", "sample-route", "support-model"]
    .map(name => "src/components/studio/" + name + ".ts"),
  ...["config", "foundation-values", "guidelines", "theme", "tokens"].map(name => "src/design-system/" + name + ".ts"),
  "src/components/studio/viaim-logo.svg", "src/app/icon.svg",
];

export async function previewSources() {
  const sources = await Promise.all(previewInputs.map(async file =>
    [file, await readFile(join(process.cwd(), file), "utf8")] as const));
  const mark = await readFile(join(process.cwd(), "public", systemMark));
  return {
    ...Object.fromEntries(sources),
    "src/design-system/component-docs.ts": `export const componentNames = ${JSON.stringify(componentNames)} as const;
export type ComponentName = typeof componentNames[number];
export const templateNames = ${JSON.stringify(templates.map(t => t.name))} as const;
`,
    "src/components/studio/navigation.ts": `export type View = { item: string; tab: "Pages"; native: boolean; full?: boolean; legacyPages?: boolean };
`,
    "src/components/studio/theme-provider.ts": `import preview from "@/app/preview/data.json";
import type { ThemeConfig } from "@/design-system/config";

const theme = { id: "standalone" };
const config = preview.config as ThemeConfig;
export function useTheme() {
  return { theme, config, brandName: preview.brandName, logos: { mark: preview.mark }, mark: preview.mark || "data:image/png;base64,${mark.toString("base64")}" };
}
`,
    "src/app/preview/page.tsx": previewPage,
  };
}

// This entry point intentionally uses the installed UI defaults, including portals.
// It never hydrates the Studio store or replays the theme.json backup.
const previewPage = `"use client";

import * as React from "react";
import Image from "next/image";
import { Link } from "@/components/ui/navigation";
import { Surface, Typography } from "@/components/ui/surface";
import { TooltipProvider } from "@/components/ui/tooltip";
import { componentNames, templateNames, type ComponentName } from "@/design-system/component-docs";
import { componentSamples } from "@/components/studio/component-samples";
import { PreviewStage, PreviewBackgrounds, Preview, SampleHost, Specimen, usePreviewBackground } from "@/components/studio/preview-background";
import { CustomerSupport } from "@/components/studio/customer-support";
import { RecordingWorkspace } from "@/components/studio/recording-workspace";
import { ChatPage } from "@/components/studio/chat";
import { Mailbox } from "@/components/studio/inbox";
import { Contacts, Dashboard } from "@/components/studio/data-workspace";
import { Finances, Portfolio, Fitness } from "@/components/studio/reports";
import { Scheduling } from "@/components/studio/scheduling";
import { NotificationsSample, ProfileSample } from "@/components/studio/page-samples";
import { TemplateExample } from "@/components/studio/template-examples";
import viaim from "@/components/studio/viaim-logo.svg";

type TemplateName = typeof templateNames[number];
function Example({ name }: { name: ComponentName }) {
  const { control, backdrop } = usePreviewBackground(name);
  return <SampleHost name={name}>
    <Surface flow="split"><Typography variant="heading">{name}</Typography>{control}</Surface>
    <Specimen backdrop={backdrop}><Preview name={name} /></Specimen>
    {componentSamples[name].examples.map(({ label, content }, index) =>
      <React.Fragment key={index}>
        <Typography variant="label">{label}</Typography>
        <Specimen backdrop={backdrop}>{content}</Specimen>
      </React.Fragment>)}
  </SampleHost>;
}

function Template({ name, full }: { name: TemplateName; full: boolean }) {
  const view = { item: name, tab: "Pages" as const, native: false, full };
  switch (name) {
    case "Customer support": return <CustomerSupport view={view} mark={<Image src={viaim} unoptimized alt="viaim" />} />;
    case "Recording workspace": return <RecordingWorkspace view={view} />;
    case "Chat": return <ChatPage />;
    case "Email": return <Mailbox />;
    case "Finances": return <Finances />;
    case "Crypto wallet": return <Portfolio />;
    case "Fitness": return <Fitness />;
    case "CRM": return <Contacts page />;
    case "Dashboard": return <Dashboard />;
    case "Schedule": return <Surface flow="panels"><Scheduling showAgenda /></Surface>;
    case "Profile": return <Surface flow="panels"><ProfileSample /></Surface>;
    case "Notifications": return <Surface flow="panels"><NotificationsSample /></Surface>;
    default: return <TemplateExample name={name} />;
  }
}

function subscribe(change: () => void) {
  window.addEventListener("hashchange", change);
  window.addEventListener("studio:navigate", change);
  return () => {
    window.removeEventListener("hashchange", change);
    window.removeEventListener("studio:navigate", change);
  };
}
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export default function Page() {
  const hash = React.useSyncExternalStore(subscribe, () => location.hash, () => "");
  const [part, id, size] = hash.slice(1).split("/");
  const component = part === "components" && componentNames.find(name => slug(name) === id);
  const template = part === "templates" && templateNames.find(name => slug(name) === id);
  const workspace = template === "Customer support" || template === "Recording workspace";
  React.useEffect(() => { window.scrollTo(0, 0); document.title = (component || template || "Previews") + " · VisionUI"; }, [component, template]);
  const sample = <PreviewStage key={id} workspace={workspace}>
    {template ? <Template name={template} full={size === "full"} />
     : component ? <PreviewBackgrounds><Example name={component} /></PreviewBackgrounds>
     : <Surface flow="group">
       <Typography variant="title">VisionUI previews</Typography>
       <Typography variant="heading">Templates</Typography>
       <Surface flow="row">{templateNames.map(name => <Link key={name} href={"#templates/" + slug(name)}>{name}</Link>)}</Surface>
       <Typography variant="heading">Components</Typography>
       <Surface flow="row">{componentNames.map(name => <Link key={name} href={"#components/" + slug(name)}>{name}</Link>)}</Surface>
     </Surface>}
  </PreviewStage>;
  return <TooltipProvider>{workspace ? sample :
    <Surface flow="reading">
      {component || template ? <Link href="#">All previews</Link> : <Link href="/">Weekly report</Link>}
      {sample}
    </Surface>}
  </TooltipProvider>;
}
`;
