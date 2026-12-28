"use client";

import * as React from "react";
import { ChevronRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTrigger } from "@/components/ui/dialog";
import { brandSections, Navigation, useStudioView, workspaceName, type BrandTab, type Navigate, type StudioTab } from "@/components/studio/navigation";
import { isComponentName } from "@/design-system/component-docs";
import { Stage } from "@/components/studio/stage";
import { ThemeManager } from "@/components/studio/theme-manager";
import { Toolbar } from "@/components/studio/toolbar";
import { useTheme } from "@/components/studio/theme-provider";
import { catalog, sections, type Scope } from "@/design-system/catalog";
import { cn } from "@/lib/utils";
import { SettingsPanel } from "./panel";

function useBrandAnchors(brand?: BrandTab) {
  const [active, setActive] = React.useState("");
  const jumpPosition = React.useRef<number | null>(null);
  React.useEffect(() => {
    jumpPosition.current = null;
    if (!brand) return;
    const scroll = document.querySelector<HTMLElement>("[data-preview-scroll]");
    if (!scroll) return;
    const headings = Array.from(scroll.querySelectorAll<HTMLElement>("[data-anchor]"));
    const sync = () => {
      // Several links can land at the same scroll limit. Preserve the clicked one there.
      if (scroll.scrollTop === jumpPosition.current) return;
      jumpPosition.current = null;
      const top = scroll.getBoundingClientRect().top;
      const bottom = scroll.scrollTop > 0 && scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 1;
      const current = bottom ? headings.at(-1) : headings.findLast((el) => el.getBoundingClientRect().top <= top + scroll.clientHeight / 4);
      setActive(current?.dataset.anchor ?? brandSections[brand][0]);
    };
    const observer = new ResizeObserver(sync);
    observer.observe(scroll);
    scroll.addEventListener("scroll", sync, { passive: true });
    return () => { observer.disconnect(); scroll.removeEventListener("scroll", sync); };
  }, [brand]);
  function jump(title: string) {
    const scroll = document.querySelector<HTMLElement>("[data-preview-scroll]");
    const element = scroll?.querySelector<HTMLElement>(`[data-anchor="${title}"]`);
    if (!element || !scroll) return;
    element.scrollIntoView({ block: "start", behavior: "instant" });
    jumpPosition.current = scroll.scrollTop;
    setActive(title);
  }
  return { anchor: brand && brandSections[brand].includes(active) ? active : brand ? brandSections[brand][0] : "", jump };
}

export function FoundationStudio({ initialTab = "Foundations" }: { initialTab?: StudioTab }) {
  const { config } = useTheme();
  const { view, navigate } = useStudioView(initialTab);
  const { anchor, jump } = useBrandAnchors(view.tab === "Brand" ? view.item as BrandTab : undefined);
  const [menu, setMenu] = React.useState(false);
  const [wide, setWide] = React.useState(true);
  const [narrow, setNarrow] = React.useState(false);
  const [desktop, setDesktop] = React.useState(true);
  const navigationToggle = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    const button = navigationToggle.current;
    if (!button) return;
    const observer = new ResizeObserver(() => {
      const isDesktop = button.getClientRects().length === 0;
      setDesktop(isDesktop);
      if (isDesktop) setMenu(false);
    });
    observer.observe(button);
    return () => observer.disconnect();
  }, []);
  const visible = desktop ? wide : narrow;
  const component = view.tab === "Components" && isComponentName(view.item) ? view.item : undefined;
  const panelSection = view.item === "Concentric corners" || view.item === "Radius & elevation" ? "Radius"
    : view.tab === "Foundations" || view.tab === "Overview" ? view.item : undefined;
  const entries = React.useMemo(() => catalog(config), [config]);
  const counts = { "All variables": 0, "AI tokens": 0, Modified: 0, ...Object.fromEntries(sections.map((s) => [s, 0])) } as Record<Scope, number>;
  for (const e of entries) {
    counts[e.section]++;
    if (e.section !== "Tailwind") counts["All variables"]++;
    if (e.modified) counts.Modified++;
    if (e.uses.length) counts["AI tokens"]++;
  }
  const choose: Navigate = (tab, item, native) => {
    navigate(tab, item, native);
    if (item) setMenu(false);
  };
  const navigation = <Navigation view={view} navigate={choose} counts={counts} anchor={anchor} desktop={desktop}
    jump={(title) => { setMenu(false); jump(title); }} />;
  return (
    <div className="flex h-dvh min-w-0 flex-col overflow-hidden bg-canvas font-sans text-fg">
      <div className="shrink-0" inert={view.full}>
        <Toolbar view={view} navigate={navigate} panelVisible={visible}
          togglePanel={() => desktop ? setWide(!wide) : setNarrow(!narrow)} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[fit-content(25%)_minmax(0,1fr)_fit-content(28.57%)] lg:grid-rows-[auto_minmax(0,1fr)] lg:px-(--ds-space-2) lg:py-(--ds-space-1) xl:grid-cols-[fit-content(20%)_minmax(0,1fr)_fit-content(22.22%)] 2xl:grid-cols-[fit-content(20%)_minmax(0,1fr)_fit-content(20%)]">
        <div inert={view.full} className="hidden min-w-0 lg:row-span-2 lg:grid lg:grid-rows-subgrid">
          {navigation}
        </div>
        <Dialog open={menu} onOpenChange={setMenu}>
          <div inert={view.full} className="flex shrink-0 items-center justify-between gap-(--ds-space-2) px-(--ds-space-3) lg:hidden">
            <DialogTrigger asChild>
              <Button variant="neutral" mode="ghost" ref={navigationToggle} aria-label="Navigation" size="small" className="h-auto min-w-0 shrink py-(--ds-space-2)">
                <Menu /><span className="hidden sm:contents">{workspaceName(view.tab)}<ChevronRight /></span>
                <span className="min-w-0 text-left whitespace-normal [overflow-wrap:anywhere]">{view.item}</span>
              </Button>
            </DialogTrigger>
            <ThemeManager className="max-w-1/2" />
          </div>
          <DialogContent className="flex max-h-dvh flex-col">
            <DialogHeader title="Navigation" />
            <DialogBody className="flex min-h-0">{navigation}</DialogBody>
          </DialogContent>
        </Dialog>
        <Stage view={view} navigate={navigate} entries={entries} />
        <aside inert={view.full} id="studio-controls" aria-label="Global controls"
          className={cn("min-h-0 min-w-0 shrink-0 flex-col overflow-hidden px-(--ds-space-1) max-lg:basis-1/2 max-lg:rounded-2xl max-lg:bg-canvas max-lg:px-(--ds-space-3) max-lg:shadow-lg lg:row-span-2 lg:grid-cols-1 lg:grid-rows-subgrid lg:max-w-(--ds-global-controls-max-width)",
            narrow ? "flex" : "hidden", wide ? "lg:grid" : "lg:hidden")}>
          <SettingsPanel key={component ?? "global"} component={component} entries={entries} section={panelSection} visible={visible} />
        </aside>
      </div>
    </div>
  );
}
