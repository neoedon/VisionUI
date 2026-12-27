"use client";

import * as React from "react";
import {
  AppWindow, Blocks, Box, ChevronRight,
  Layers, LayoutDashboard, Monitor, Smartphone, SwatchBook,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SegmentedList, SegmentedTrigger, Tabs } from "@/components/ui/tabs";
import { Tooltip } from "@/components/ui/tooltip";
import { useTheme } from "./theme-provider";
import { sections, type Scope } from "@/design-system/catalog";
import { componentGroups, componentIndex, componentNames, type ComponentName } from "@/design-system/component-docs";
import { cn } from "@/lib/utils";

export const brandSections = {
  General: ["Identity", "Colors", "Typography", "Iconography"],
  Guide: ["Principles", "Concentric corners", "Color usage", "Type hierarchy", "AI permissions"],
  Assets: ["Logos", "Theme files", "Resources"],
};
export type BrandTab = keyof typeof brandSections;
const icons = {
  Brand: SwatchBook, Overview: LayoutDashboard, Foundations: Layers, Components: Box, Patterns: Blocks, Pages: AppWindow,
};
const foundationGroups: Scope[] = ["Color", ...sections.slice(1, -2), "All variables", "AI tokens", "Modified", ...sections.slice(-2)];
const categories = {
  Brand: Object.keys(brandSections),
  Overview: ["Showcase", "Alignment lab", "Color", "Typography", "Spacing", "Radius & elevation"],
  Foundations: foundationGroups,
  Components: [componentIndex, ...componentNames],
  Patterns: ["All patterns", "Conversation queue", "Reply desk", "Case details", "Recording library", "Transcript review", "Recording preferences", "Forms & teams", "Data & charts", "Media", "Commerce", "Travel", "Booking", "Access request", "Contacts", "Project board", "Draft review", "Mobile check-in"],
  Pages: ["Customer support", "Recording workspace", "Profile", "Chat", "Email", "Finances", "Crypto wallet", "Fitness", "Notifications", "Schedule", "Dashboard", "CRM"],
};
export type StudioTab = keyof typeof categories;
export type View = { tab: StudioTab; item: string; native: boolean; full?: boolean; topic?: string };
export type Navigate = (tab: StudioTab, item?: string, native?: boolean) => void;
const tabs = Object.keys(categories) as StudioTab[];
export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const componentHeadings = new Map<string, string>(
  Object.entries(componentGroups).map(([group, names]) => [names[0], group]),
);
const legacyComponents = new Map<string, ComponentName>([
  ["buttons", "Button"], ["inputs-select", "Select"], ["selection", "Checkbox"], ["badges", "Badge"],
  ["avatar-dialog", "Avatar"], ["alerts", "Alert"], ["segmented", "Segmented control"], ["line-tabs", "Tabs"],
]);
const legacy: Record<string, [StudioTab, string]> = {
  colors: ["Overview", "Color"], typography: ["Overview", "Typography"], spacing: ["Overview", "Spacing"], shape: ["Overview", "Radius & elevation"],
};

function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  window.addEventListener("popstate", notify);
  window.addEventListener("studio:navigate", notify);
  return () => {
    window.removeEventListener("hashchange", notify);
    window.removeEventListener("popstate", notify);
    window.removeEventListener("studio:navigate", notify);
  };
}
function locationKey() {
  return window.location.pathname + window.location.hash;
}

/** Both entry URLs mount one editor. Keep its controls, scroll position and undo history alive. */
export function useStudioView(initialTab: StudioTab) {
  const { brandName } = useTheme();
  const location = React.useSyncExternalStore(subscribe, locationKey, () => initialTab === "Foundations" ? "/foundations" : "/");
  const [path, hash = ""] = location.split("#");
  const [section, category, preview, nativeTopic] = hash.split("/");
  const old = Object.hasOwn(legacy, section) ? legacy[section] : undefined;
  const tab = old?.[0] ?? tabs.find((t) => slug(t) === section) ?? (path === "/foundations" ? "Foundations" : "Brand");
  const alias = tab === "Components" ? legacyComponents.get(category) : undefined;
  const item = old?.[1] ?? alias ?? categories[tab].find((c) => slug(c) === category) ?? categories[tab][0];
  const native = preview === "native";
  const topic = tab === "Components" ? (native ? nativeTopic : preview) : undefined;
  React.useEffect(() => {
    document.title = tab + " · " + item + " — " + brandName;
  }, [tab, item, brandName]);
  const last = React.useRef<Partial<Record<StudioTab, string>>>({});
  const navigate: Navigate = (nextTab, nextItem, nextNative = native) => {
    last.current[tab] = item;
    const name = nextItem ?? last.current[nextTab] ?? categories[nextTab][0];
    const keepTopic = topic && nextTab === tab && name === item && nextNative !== native;
    const url = "/#" + slug(nextTab) + "/" + slug(name) + (nextNative ? "/native" : "") + (keepTopic ? "/" + topic : "");
    if (url === location) return;
    window.history.pushState(null, "", url);
    window.dispatchEvent(new Event("studio:navigate"));
  };
  return { view: { tab, item, native, topic, full: tab === "Pages" && ["Customer support", "Recording workspace"].includes(item) && preview === "full" }, navigate };
}

export function ModeTabs({ view, navigate }: { view: View; navigate: Navigate }) {
  const brand = view.tab === "Brand";
  return (
    <Tabs value={brand ? view.item : view.native ? "Native" : "Web"}
      onValueChange={(v) => brand ? navigate("Brand", v) : navigate(view.tab, view.item, v === "Native")}>
      <SegmentedList aria-label={brand ? "Brand view" : "Preview platform"}>
        {(brand ? categories.Brand : ["Web", "Native"]).map((name) => (
          <SegmentedTrigger key={name} value={name} className="px-(--ds-space-3)">
            {name === "Web" && <Monitor />}{name === "Native" && <Smartphone />}{name}
          </SegmentedTrigger>
        ))}
      </SegmentedList>
    </Tabs>
  );
}

/** Center the toolbar mark and rail icons in the same column, regardless of glyph size. */
export function WorkspaceMark({ children }: { children: React.ReactNode }) {
  return <span className="grid w-(--ds-size-control) shrink-0 box-content place-items-center px-(--ds-space-1)">{children}</span>;
}

export function Navigation({ view, navigate, counts, anchor, jump, desktop }: {
  view: View; navigate: Navigate; counts: Record<Scope, number>; anchor: string; jump: (title: string) => void; desktop: boolean;
}) {
  const { tab, item } = view;
  const brand = tab === "Brand";
  const options = brand ? brandSections[item as BrandTab] : categories[tab];
  const secondary = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    if (tab === "Components") {
      secondary.current?.querySelector('[aria-current="location"]')?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [tab, item]);
  const rail = tabs.map((name) => {
    const Icon = icons[name];
    const selected = tab === name;
    const button = (
      <Button key={name} type="button" aria-current={selected ? "page" : undefined}
        variant={selected ? "primary" : "neutral"} mode="ghost" size="small"
        layout="rail"
        onClick={() => navigate(name)}>
        <WorkspaceMark><Icon /></WorkspaceMark>
        <span className={cn("lg:sr-only", selected && "text-fg")}>{name}</span>
      </Button>
    );
    return desktop ? <Tooltip key={name} content={name} side="right">{button}</Tooltip> : button;
  });
  return (
    <div className="flex min-h-0 flex-1 gap-(--ds-space-2) overflow-hidden lg:row-span-2 lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:grid-rows-subgrid lg:gap-y-0">
      <nav aria-label="Workspace" className="flex shrink-0 flex-col gap-(--ds-space-1) overflow-y-auto overscroll-contain p-(--ds-space-1) lg:row-span-2 lg:grid lg:grid-rows-subgrid lg:gap-y-0 lg:pt-0">
        <div className="flex self-center">{rail[0]}</div>
        <div className="flex flex-col gap-(--ds-space-2) lg:pt-(--ds-space-1)">{rail.slice(1)}</div>
      </nav>
      <nav ref={secondary} aria-label={tab + " sections"} className="flex min-w-0 max-w-(--ds-secondary-nav-max-width) flex-auto flex-col gap-(--ds-space-1) overflow-y-auto overscroll-contain p-(--ds-space-1) lg:row-span-2 lg:grid lg:grid-cols-1 lg:grid-rows-subgrid lg:gap-y-0 lg:overflow-visible lg:pt-0">
        <h2 className="flex items-center gap-(--ds-space-1) px-(--ds-space-2) py-(--ds-space-3) text-ui-sm lg:w-screen lg:max-w-full lg:self-center">
          {brand ? item : tab}
        </h2>
        <div className="flex flex-col gap-(--ds-space-2) lg:overflow-y-auto lg:overscroll-contain lg:pt-(--ds-space-1) lg:[&_button:focus-visible]:-outline-offset-(--ds-focus-offset)">
          {options.map((name) => {
            const selected = name === (brand ? anchor : item);
            const group = tab === "Components" ? componentHeadings.get(name)
              : tab === "Foundations" && (name === "All variables" ? "Library" : name === "shadcn/ui" ? "Integrations" : "");
            return (
              <React.Fragment key={name}>
                {group && <h3 className="px-(--ds-space-2) pt-(--ds-space-4) pb-(--ds-space-1) text-ui-xs text-fg-muted dark:text-neutral-fg">{group}</h3>}
                <Button variant="neutral" mode="ghost" size="small" layout="row" type="button" aria-current={selected ? "location" : undefined}
                  onClick={() => brand ? jump(name) : navigate(tab, name)}>
                  <span className="flex min-w-0 items-center">{name}</span>
                  {tab === "Foundations" ? <span className="flex shrink-0 items-center text-body-xs text-fg-muted tabular-nums">{counts[name as Scope]}</span>
                    : <span aria-hidden className="size-(--ds-icon-size) shrink-0">{selected && <ChevronRight />}</span>}
                </Button>
              </React.Fragment>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
