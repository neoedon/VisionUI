"use client";

import type { ReactNode } from "react";
import { Icon, type LucideIconData } from "lucide-react";
import { type Entry, type Scope } from "@/design-system/catalog";
import { Surface } from "@/components/ui/surface";
import { Library } from "@/components/foundations/library";
import { LivePreview } from "@/components/foundations/preview";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";
import { AlignmentLab, ComponentsShowcase } from "./components-showcase";
import { Colors, Shape, Spacing, Typography } from "./foundations";
import type { BrandTab, Navigate, View } from "./navigation";
import { NotificationsSample, ProfileSample } from "./page-samples";
import { AnalyticsCard, DeliveryCard, FlightCard, MarketCard, MusicCard, PlanPickerCard, RecorderCard, RevenueCard, StorageCard } from "./pattern-gallery";
import { AccessRequest } from "./access-request";
import { Finances, Portfolio, Fitness } from "./reports";
import { ChatPage, DraftReview } from "./chat";
import { Contacts, Dashboard } from "./data-workspace";
import { Mailbox, ProjectBoard } from "./inbox";
import { CheckIn } from "./check-in";
import { Scheduling } from "./scheduling";
import { Patterns } from "./patterns";
import Image from "next/image";
import viaim from "./viaim-logo.svg";
import { RecordingWorkspace } from "./recording-workspace";
import { CustomerSupport } from "./customer-support";
import { DocSection, TemplateBrowser, WorkspaceSection } from "./section";

import { TemplateExample } from "./template-examples";
import { templateIndex } from "@/design-system/template-catalog";
import { ThemeReferences } from "./theme-manager";
import { presetIndex } from "@/design-system/preset-references";

function Overview({ item }: { item: string }) {
  if (item === "Color") return <Colors />;
  if (item === "Typography") return <Typography />;
  if (item === "Spacing") return <Spacing />;
  if (item === "Radius & elevation") return <Shape />;
  return (
    <DocSection id="overview" title="Overview">
      <Surface flow="columns">
        <Surface flow="section"><LivePreview /><RevenueCard /><StorageCard /></Surface>
        <Surface flow="section"><MusicCard /><RecorderCard /><DeliveryCard /></Surface>
      </Surface>
    </DocSection>
  );
}

function PatternSamples({ view }: { view: View }) {
  const { item } = view;
  if (item === "Mobile check-in") return <DocSection id="patterns" title={item} view={view}><CheckIn /></DocSection>;
  if (item === "Draft review") return <DocSection id="patterns" title={item} view={view}><DraftReview /></DocSection>;
  if (item === "Project board") return <DocSection id="patterns" title={item} view={view}><ProjectBoard /></DocSection>;
  if (item === "Contacts") return <DocSection id="patterns" title={item} view={view}><Contacts /></DocSection>;
  if (item === "All patterns" || item === "Forms & teams") return <Patterns view={view} />;
  return (
    <DocSection id="patterns" title={item} view={view}>
      <Surface flow="columns">
        {item === "Data & charts" && <><RevenueCard /><AnalyticsCard /></>}
        {item === "Media" && <><MusicCard /><RecorderCard /></>}
        {item === "Booking" && <Scheduling />}
        {item === "Access request" && <AccessRequest />}
        {item === "Commerce" && <><PlanPickerCard /><MarketCard /></>}
        {item === "Travel" && <><FlightCard /><DeliveryCard /></>}
      </Surface>
    </DocSection>
  );
}

function Content({ view, navigate, entries }: { view: View; navigate: Navigate; entries: Entry[] }) {
  const { tab, item } = view;
  switch (tab) {
    case "Brand": return <Brand item={item as BrandTab} navigate={navigate} />;
    case "Overview": return <Overview item={item} />;
    case "Foundations": return <Library entries={entries} scope={item as Scope} />;
    case "Components": return <ComponentsShowcase view={view} navigate={navigate} />;
    case "Patterns": return <PatternSamples view={view} />;
    case "Themes": return <ThemeReferences item={item} native={view.native} navigate={navigate} />;
    case "Templates": {
      if (item === templateIndex) return <TemplateBrowser navigate={navigate} />;
      return <DocSection id="templates" title={item} view={view}><TemplateExample name={item} /></DocSection>;
    }
    case "Pages":
    if (item === "Chat") return <DocSection id="pages" title={item} view={view}><ChatPage /></DocSection>;
    if (item === "Email") return <DocSection id="pages" title={item} view={view}><Mailbox /></DocSection>;
    if (item === "Finances") return <DocSection id="pages" title={item} view={view}><Finances /></DocSection>;
    if (item === "Crypto wallet") return <DocSection id="pages" title={item} view={view}><Portfolio /></DocSection>;
    if (item === "Fitness") return <DocSection id="pages" title={item} view={view}><Fitness /></DocSection>;
    if (item === "CRM" || item === "Dashboard") return (
      <DocSection id="pages" title={item} view={view}>
        {item === "CRM" ? <Contacts page /> : <Dashboard />}
      </DocSection>
    );
    return (
      <DocSection id="pages" title={item} view={view}>
        <Surface flow="panels">
          {item === "Schedule" ? <Scheduling showAgenda /> : item === "Profile" ? <ProfileSample /> : <NotificationsSample />}
        </Surface>
      </DocSection>
    );
  }
}

// Native status glyphs use their own view boxes. The theme sizes the whole set by height.
const statusGlyphs = [
  {
    name: "cellular", width: 18, height: 16,
    node: [
      ["rect", { key: "low", x: 0, y: 9, width: 3.5, height: 5, rx: 1 }],
      ["rect", { key: "mid", x: 4.8, y: 7, width: 3.5, height: 7, rx: 1 }],
      ["rect", { key: "high", x: 9.6, y: 4.5, width: 3.5, height: 9.5, rx: 1 }],
      ["rect", { key: "full", x: 14.4, y: 2, width: 3.5, height: 12, rx: 1 }],
    ],
  },
  {
    name: "wifi", width: 16, height: 16,
    node: [
      ["path", { key: "outer", d: "M.2 5A11.6 11.6 0 0 1 15.8 5Q16.1 5.3 15.8 5.6L14.4 7.1Q14.1 7.4 13.8 7.1A8.7 8.7 0 0 0 2.2 7.1Q1.9 7.4 1.6 7.1L.2 5.6Q-.1 5.3 .2 5Z" }],
      ["path", { key: "middle", d: "M3.1 8.3A7.4 7.4 0 0 1 12.9 8.3Q13.2 8.6 12.9 8.9L11.5 10.4Q11.2 10.7 10.9 10.4A4.5 4.5 0 0 0 5.1 10.4Q4.8 10.7 4.5 10.4L3.1 8.9Q2.8 8.6 3.1 8.3Z" }],
      ["path", { key: "base", d: "M6 11.6A3.1 3.1 0 0 1 10 11.6Q10.3 11.9 10 12.2L8.4 14Q8 14.4 7.6 14L6 12.2Q5.7 11.9 6 11.6Z" }],
    ],
  },
  {
    name: "battery", width: 26, height: 16,
    node: [
      ["path", { key: "case", className: "text-fg-subtle", fillRule: "evenodd", d: "M4 2h15a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4Zm0 1a3 3 0 0 0-3 3v4a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3ZM24 6a2 2 0 0 1 0 4Z" }],
      ["rect", { key: "charge", x: 2, y: 4, width: 19, height: 8, rx: 2 }],
    ],
  },
] satisfies LucideIconData[];

function NativeStatusBar() {
  return (
    <div aria-hidden className="flex items-center gap-(--ds-space-1) px-(--ds-gutter-mobile) pt-(--ds-space-3) pb-(--ds-space-2) text-ui-sm text-fg">
      <span className="mr-auto tabular-nums">9:41</span>
      {statusGlyphs.map((glyph) => (
        <Icon key={glyph.name} icon={glyph} width={glyph.width} height={glyph.height}
          className="size-(--ds-icon-size) w-auto shrink-0 fill-current stroke-none" />
      ))}
    </div>
  );
}

function Viewport({ native, children }: { native: boolean; children: ReactNode }) {
  return (
    <div className={cn("mx-auto flex h-full w-full min-w-0 flex-col",
      !native && "lg:row-span-2 lg:grid lg:grid-cols-1 lg:grid-rows-subgrid",
      native && "rounded-3xl bg-canvas ring-(length:--ds-stroke) ring-inset ring-line-strong @lg/viewport:w-4/5 @xl/viewport:w-2/3 @2xl/viewport:w-3/5 @3xl/viewport:w-1/2 @5xl/viewport:w-2/5 @7xl/viewport:w-1/3")}>
      {native && <NativeStatusBar />}
      <div data-preview-scroll="" className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", native ? "rounded-3xl" : "lg:row-span-2 lg:grid lg:grid-cols-1 lg:grid-rows-subgrid")}>
        <div className={cn("mx-auto max-w-(--ds-content-width) px-(--ds-gutter-mobile) pt-(--ds-space-5) pb-(--ds-space-12)",
          !native && "w-full lg:row-span-2 lg:grid lg:grid-cols-1 lg:grid-rows-subgrid lg:px-(--ds-gutter) lg:py-0")}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Stage({ view, navigate, entries }: { view: View; navigate: Navigate; entries: Entry[] }) {
  const native = view.tab !== "Brand" && view.native;
  if (view.tab === "Overview" && view.item === "Alignment lab") return (
    <WorkspaceSection view={view}><AlignmentLab /></WorkspaceSection>
  );
  if (view.item === "Recording workspace" || ["Recording library", "Transcript review", "Recording preferences"].includes(view.item)) return (
    <WorkspaceSection view={view}>
      <RecordingWorkspace view={view}/>
    </WorkspaceSection>
  );
  const support = view.tab === "Pages" && view.item === "Customer support" || view.tab === "Patterns" && ["Conversation queue","Reply desk","Case details"].includes(view.item);
  if (support) return (
    <WorkspaceSection view={view}>
      <CustomerSupport view={view} mark={<Image src={viaim} unoptimized alt="viaim"/>}/>
    </WorkspaceSection>
  );
  return (
    <main aria-label={view.tab === "Brand" ? "Brand" : native ? "Native preview" : "Web preview"} data-platform={native ? "native" : "web"}
      className={cn("group/stage min-h-0 min-w-0 flex-1 lg:row-span-2", !native && "lg:grid lg:grid-cols-1 lg:grid-rows-subgrid", native && "@container/viewport p-(--ds-space-3) lg:pb-(--ds-space-6)")}>
      <Viewport key={view.tab === "Themes" && view.item !== presetIndex ? "Themes" : view.tab + view.item} native={native}>
        <Content view={view} navigate={navigate} entries={entries} />
      </Viewport>
    </main>
  );
}
