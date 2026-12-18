"use client";

import * as React from "react";
import { ArrowLeft, BookOpen, GripVertical, Search, Maximize2, Minimize2 } from "lucide-react";
import { cn, focus } from "@/lib/utils";
import { useControlState } from "@/lib/control-state";
import { useComponentClass } from "./component-defaults";
import { Button, CloseButton } from "./button";
import { Dropdown } from "./action-menu";
import { Tabs, SegmentedList, SegmentedTrigger } from "./tabs";
import { Separator } from "./separator";
import type { Choice } from "./collections";

function NavItems({
  label,
  items,
  value,
  defaultValue = "",
  onValueChange,
  vertical,
  defaults,
}: Choice & { vertical?: boolean; defaults?: string }) {
  const [current, set] = useControlState(value, defaultValue, onValueChange);
  return (
    <nav
      aria-label={label}
      data-slot={vertical ? "sidebar" : "navbar"}
      className={cn("flex min-w-0 gap-(--ds-space-1)", vertical ? "flex-col" : "flex-wrap", defaults)}
    >
      {items.map((item) => (
        <Button
          key={item.value}
          type="button"
          layout="row"
          aria-current={current === item.value ? "page" : undefined}
          variant="neutral"
          mode="ghost"
          className={cn("aria-[current=page]:bg-selected", !vertical && "w-auto")}
          disabled={item.disabled}
          onClick={() => set(item.value)}
        >
          {item.icon}
          <span className="min-w-0 flex-1 wrap-anywhere">{item.label}</span>
          {item.description}
        </Button>
      ))}
    </nav>
  );
}
function Sidebar(props: Choice) {
  return <NavItems {...props} vertical defaults={useComponentClass("Sidebar")} />;
}
function Navbar({ segmented, ...props }: Choice & { segmented?: boolean }) {
  const defaults = useComponentClass("Navbar");
  if (segmented) return (
    <Tabs value={props.value} defaultValue={props.defaultValue} onValueChange={props.onValueChange} className="grid min-w-0 grid-cols-1">
      <SegmentedList aria-label={props.label} className={defaults} singleLine>
        {props.items.map(item => <SegmentedTrigger key={item.value} value={item.value} disabled={item.disabled}
          onFocus={e => e.currentTarget.scrollIntoView({block:"nearest",inline:"nearest"})}>
          {item.icon}<span>{item.label}</span>
        </SegmentedTrigger>)}
      </SegmentedList>
    </Tabs>
  );
  return <NavItems {...props} defaults={defaults} />;
}

type Workbar = {
  title: string; mark?: React.ReactNode;
  search?: { label: string; open: () => void };
  expand?: { label: string; active: boolean; toggle: () => void };
  notice?: React.ReactNode;
};

function AppLayout({
  workbar,
  header,
  sidebar,
  children,
  footer,
}: React.PropsWithChildren<{
  workbar?: Workbar;
  header?: React.ReactNode;
  sidebar?: React.ReactNode;
  footer?: React.ReactNode;
}>) {
  const defaults = useComponentClass("App layout");
  if (workbar) {
    const { title, mark, search, expand, notice } = workbar;
    // Draw outside the clipped panes so their opaque backgrounds cannot cover the frame.
    return <section aria-label={title} data-slot="app-layout" className={cn("@container/app flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-surface text-fg", !expand?.active && "rounded-2xl ring-(length:--ds-stroke) ring-line", defaults)}>
      <header data-slot="workbar" className="flex shrink-0 items-center justify-between gap-(--ds-space-2) p-(--ds-space-2) @md/app:px-(--ds-space-4)">
        <div className="flex min-w-0 items-center gap-(--ds-space-3) [&_img]:h-auto [&_img]:shrink-0">
          {mark}
          <h2 className="hidden truncate text-ui-md @md/app:block">{title}</h2>
        </div>
        {search && <Button type="button" aria-label={search.label} variant="neutral" size="small" mode="ghost"
          className="min-w-0 shrink bg-canvas @md/app:w-1/3 @md/app:justify-start" onClick={search.open}>
          <Search/><span className="hidden truncate @md/app:block">{search.label}</span>
        </Button>}
        <div className="flex min-w-0 items-center gap-(--ds-space-1)">
          {header}
          {expand && <Button type="button" size="small" variant="neutral" mode="ghost" iconOnly aria-label={expand.label} tooltip={expand.label} onClick={expand.toggle}>
            {expand.active ? <Minimize2/> : <Maximize2/>}
          </Button>}
        </div>
      </header>
      <Separator/>
      <div className="relative z-40">{notice}</div>
      {children}
    </section>;
  }
  return (
    <div data-slot="app-layout" className="@container/app min-w-0">
      <div className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-4)", defaults)}>
        {header && (
          <>
            {header}
            <Separator />
          </>
        )}
        <div
          className={cn(
            "grid min-w-0 grid-cols-1 gap-(--ds-space-4)",
            sidebar && "@2xl/app:grid-cols-[1fr_3fr]",
            defaults,
          )}
        >
          {sidebar}
          <div className={cn("grid min-w-0 grid-cols-1 content-start gap-(--ds-space-3)", defaults)}>{children}</div>
        </div>
        {footer && (
          <>
            <Separator />
            {footer}
          </>
        )}
      </div>
    </div>
  );
}

type ResizeProps = {
  label: string;
  first: React.ReactNode;
  second: React.ReactNode;
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  workspace?: { detail: boolean; inspector: boolean; solo?: WorkspacePanels["solo"] };
  storageKey?: string;
};
function Resizable({ label, first, second, value, defaultValue = 40, onValueChange, workspace, storageKey }: ResizeProps) {
  const defaults = useComponentClass("Resizable");
  const [raw, set] = useControlState(value, defaultValue, onValueChange);
  const max = workspace ? 50 : 75;
  const [min, setMin] = React.useState(25);
  const host = React.useRef<HTMLDivElement>(null);
  const hasRail = !!workspace && !workspace.solo;
  React.useLayoutEffect(() => {
    const container = host.current;
    const strip = container?.querySelector<HTMLElement>('[data-slot="queue-heading"] [data-slot="segmented"]');
    if (!container || !strip || !hasRail) return;
    // Only constrain the drag range. A narrower viewport must never overwrite the saved split.
    const measure = () => {
      const tabs = Array.from(strip.querySelectorAll("button"));
      const width = container.clientWidth - container.querySelector<HTMLElement>("[role=separator]")!.offsetWidth;
      if (!width || !strip.clientWidth) return;
      const inset = (el: HTMLElement) => {
        const style = getComputedStyle(el);
        return parseFloat(style.paddingInlineStart) + parseFloat(style.paddingInlineEnd);
      };
      const needed = tabs.reduce((n,tab)=>n+inset(tab)+tab.firstElementChild!.getBoundingClientRect().width,0)
        + parseFloat(getComputedStyle(strip).columnGap) * (tabs.length-1) + inset(strip) + inset(strip.closest<HTMLElement>("[data-slot=queue-heading]")!);
      setMin(Math.min(max,Math.max(25,Math.ceil(100*needed/width))));
    };
    const observer = new ResizeObserver(measure);
    const observe = () => {
      observer.disconnect();
      observer.observe(container);observer.observe(strip);
      strip.querySelectorAll("button > span").forEach(el=>observer.observe(el));
      measure();
    };
    const changes = new MutationObserver(observe);
    changes.observe(strip,{subtree:true,childList:true,characterData:true});
    observe();
    return () => {observer.disconnect();changes.disconnect()};
  },[hasRail,max]);
  React.useEffect(() => {
    if (!storageKey || value !== undefined) return;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved && Number.isFinite(Number(saved))) set(Number(saved));
    } catch { /* A private session still supports resizing. */ }
  }, [storageKey, value, set]);
  const limit = (v: number) => Math.min(max, Math.max(min, Math.round(v)));
  const ratio = limit(raw);
  const adjust = (v: number) => {
    set(limit(v));
    if (storageKey) {
      try { localStorage.setItem(storageKey, String(limit(v))); } catch { /* Session only. */ }
    }
  };
  const track = "row-span-2 grid min-h-0 min-w-0 grid-cols-1 grid-rows-subgrid";
  return (
    <div ref={host} className={cn("@container/panes min-w-0", workspace && "grid min-h-0 grid-cols-1")} data-slot="resizable">
      <div className={cn(workspace
        ? "grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)] @max-2xl/panes:grid-cols-1!"
        : "flex min-w-0 flex-col gap-(--ds-space-2) @md/panes:flex-row", defaults)}
        style={workspace && !workspace.solo ? {gridTemplateColumns: ratio+"fr auto "+(100-ratio)+"fr"} : undefined}>
        <div className={workspace ? cn(track,"bg-canvas", workspace.solo && workspace.solo !== "queue" && "hidden!",!workspace.solo && (workspace.detail || workspace.inspector) && "@max-2xl/panes:hidden") : "grid min-w-0 grid-cols-1 content-start"} style={workspace ? undefined : { flexGrow: ratio, flexBasis: 0 }}>
          {(!workspace?.solo || workspace.solo==="queue") && first}
        </div>
        <div
          role="separator"
          aria-label={label}
          tabIndex={min===max?-1:0}
          aria-disabled={min===max || undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={ratio}
          aria-orientation="vertical"
          onDoubleClick={() => adjust(defaultValue)}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 10 : 1;
            const next: Record<string, number> = {
              ArrowLeft: ratio - step,
              ArrowRight: ratio + step,
              Home: min,
              End: max,
              ...(workspace ? { Enter: defaultValue } : {}),
            };
            if (Object.hasOwn(next, e.key)) {
              e.preventDefault();
              adjust(next[e.key]);
            }
          }}
          onPointerDown={(e) => { if (e.isPrimary && e.button === 0) e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => {
            const h = e.currentTarget;
            if (!h.hasPointerCapture(e.pointerId)) return;
            const rect = h.parentElement!.getBoundingClientRect();
            const padding =
              (rect.width - h.previousElementSibling!.clientWidth - h.nextElementSibling!.clientWidth) / 2;
            const position = getComputedStyle(h).direction === "rtl" ? rect.right - e.clientX : e.clientX - rect.left;
            adjust((100 * (position - padding)) / (rect.width - 2 * padding));
          }}
          className={cn(
            "hidden shrink-0 cursor-col-resize touch-none items-center justify-center rounded-md bg-subtle px-(--ds-space-1) text-fg-muted hover:bg-hover active:bg-selected @md/panes:flex",
            focus,
            workspace?.solo && "hidden!",
            workspace && "row-span-2 rounded-none bg-canvas @max-2xl/panes:hidden! focus-visible:z-10",
          )}
        >
          <GripVertical className="size-(--ds-icon-size)" />
        </div>
        <div className={workspace ? cn(track,workspace.solo === "queue" && "hidden!",!workspace.detail && !workspace.inspector && "@max-2xl/panes:hidden") : "grid min-w-0 grid-cols-1 content-start"} style={workspace ? undefined : { flexGrow: 100 - ratio, flexBasis: 0 }}>
          {workspace?.solo!=="queue" && second}
        </div>
      </div>
    </div>
  );
}

type WorkspacePanels = {
  solo?: "queue"|"reply"|"inspector";
  listHeader: React.ReactNode; listFooter?: React.ReactNode;
  heading: React.ReactNode; actions?: React.ReactNode;
  footer?: React.ReactNode; storageKey?: string;
  inspector?: { title: string; close: string; onClose: () => void; content: React.ReactNode };
};
const paneTrack = "row-span-2 grid min-h-0 min-w-0 grid-cols-1 grid-rows-subgrid";

function WorkspacePanes({workspace:w,list,detail,open,onBack,backLabel,label}:{
  workspace:WorkspacePanels;list:React.ReactNode;detail:React.ReactNode;open:boolean;
  onBack:()=>void;backLabel:string;label:string;
}) {
  const defaults=useComponentClass("Split view");
  const panel=w.inspector;
  const queue=React.useRef<HTMLDivElement>(null);
  const heading=React.useRef<HTMLElement>(null);
  const close=React.useRef<HTMLButtonElement>(null);
  const inspecting=!!panel;
  const previous=React.useRef({open,inspecting});
  React.useLayoutEffect(()=>{
    const last=previous.current;
    previous.current={open,inspecting};
    if (inspecting && !last.inspecting) close.current?.focus({preventScroll:true});
    else if (!inspecting && last.inspecting || open && !last.open && !queue.current?.offsetWidth)
      heading.current?.focus({preventScroll:true});
    else if (!open && last.open) queue.current?.querySelector<HTMLElement>('[aria-current=true],button')?.focus();
  },[open,inspecting]);
  return <div data-slot="split-view" className={cn("grid min-h-0 min-w-0 flex-1 grid-cols-1",defaults)}>
    <Resizable label={label} defaultValue={25} storageKey={w.storageKey} workspace={{detail:open,inspector:!!panel,solo:w.solo}}
      first={<>
        <div className="min-w-0 self-center p-(--ds-space-2)" data-slot="queue-heading">{w.listHeader}</div>
        <div className="flex min-h-0 min-w-0 flex-col">
          <div ref={queue} className="min-h-0 flex-1 overflow-auto overscroll-contain">{list}</div>
          {w.listFooter && <><Separator/><div data-slot="queue-footer" className="flex flex-wrap items-center gap-(--ds-space-2) p-(--ds-space-3) [&>[data-slot=select-trigger]]:ms-auto [&>[data-slot=select-trigger]]:w-auto">{w.listFooter}</div></>}
        </div>
      </>}
      second={<div className={cn(paneTrack,panel && !w.solo && "@6xl/panes:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]")}>
        {w.solo!=="inspector" && <section className={cn(paneTrack, panel && "@max-6xl/panes:hidden")}>
          <header data-slot="thread-heading" tabIndex={-1} ref={heading} className="@container/thread flex min-w-0 flex-wrap items-center justify-between gap-(--ds-space-2) p-(--ds-space-3) outline-none">
            <div className="flex min-w-0 items-center gap-(--ds-space-2)">
              {!w.solo && <Button type="button" iconOnly variant="neutral" mode="ghost" size="small" aria-label={backLabel} className="@2xl/panes:hidden" onClick={onBack}><ArrowLeft/></Button>}
              {w.heading}
            </div>
            {w.actions && <div className="flex min-w-0 flex-wrap items-center gap-(--ds-space-1) [&_button[aria-pressed=true]]:bg-selected @max-3xl/thread:[&_button>span]:sr-only">{w.actions}</div>}
          </header>
          <div className="flex min-h-0 min-w-0 flex-col overflow-auto bg-subtle">
            {detail}
            {w.footer && <div className="grid min-w-0 shrink-0 grid-cols-1 gap-(--ds-space-2) p-(--ds-space-4)">{w.footer}</div>}
          </div>
        </section>}
        {panel && <aside aria-label={panel.title} className={cn(paneTrack,"bg-surface")}>
          <header data-slot="inspector-heading" className="flex min-w-0 items-center justify-between gap-(--ds-space-2) p-(--ds-space-4)">
            <h3 className="text-ui-md wrap-anywhere">{panel.title}</h3>
            {!w.solo && <CloseButton ref={close} aria-label={panel.close} onClick={panel.onClose}/>}
          </header>
          <div className="grid min-h-0 min-w-0 grid-cols-1 content-start gap-(--ds-space-3) overflow-auto overscroll-contain p-(--ds-space-2)">{panel.content}</div>
        </aside>}
      </div>}
    />
  </div>;
}
function SplitView({
  workspace,
  list,
  detail,
  open,
  onBack,
  backLabel = "Back",
  label = "Resize list",
}: {
  workspace?: WorkspacePanels;
  list: React.ReactNode;
  detail: React.ReactNode;
  open: boolean;
  onBack: () => void;
  backLabel?: string;
  label?: string;
}) {
  if (workspace) return <WorkspacePanes {...{workspace, list, detail, open, onBack, backLabel, label}}/>;
  return <SimpleSplitView {...{list,detail,open,onBack,backLabel,label}}/>;
}
function SimpleSplitView({list,detail,open,onBack,backLabel,label}:{
  list:React.ReactNode;detail:React.ReactNode;open:boolean;onBack:()=>void;backLabel:string;label:string;
}) {
  const defaults = useComponentClass("Split view");
  const host = React.useRef<HTMLDivElement>(null);
  const [wide, resize] = React.useState(false);
  React.useLayoutEffect(() => {
    const el = host.current!,
      marker = el.firstElementChild!;
    const read = () => resize(getComputedStyle(marker).display !== "none");
    const observer = new ResizeObserver(read);
    observer.observe(el);
    read();
    return () => observer.disconnect();
  }, []);
  return (
    <div data-slot="split-view" ref={host} className="@container/split min-w-0">
      <span aria-hidden className="hidden @md/split:block" />
      <div className={cn("grid min-w-0 grid-cols-1 content-start gap-(--ds-space-3)", defaults)}>
        {wide ? (
          <Resizable first={list} second={detail} label={label} />
        ) : open ? (
          <>
            <Button variant="neutral" mode="ghost" type="button" size="small" onClick={onBack}>
              <ArrowLeft />
              {backLabel}
            </Button>
            {detail}
          </>
        ) : (
          list
        )}
      </div>
    </div>
  );
}

function FloatingTOC({
  sections,
  label = "Contents",
  onNavigate,
}: {
  sections: readonly { id: string; title: string }[];
  label?: string;
  onNavigate?: (id: string) => void;
}) {
  const defaults = useComponentClass("Floating TOC");
  const [current, set] = React.useState("");
  React.useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const first = entries.find((entry) => entry.isIntersecting);
      if (first) set(first.target.id);
    });
    sections.forEach((s) => {
      const target = document.getElementById(s.id);
      if (target) observer.observe(target);
    });
    return () => observer.disconnect();
  }, [sections]);
  return (
    <div
      data-slot="floating-toc"
      className={cn("sticky top-0 z-10 flex min-w-0 flex-wrap items-center gap-(--ds-space-2)", defaults)}
    >
      <Dropdown
        label={label}
        items={sections.map((s) => ({ value: s.id, label: s.title }))}
        onAction={(id) => {
          set(id);
          if (onNavigate) onNavigate(id);
          else document.getElementById(id)?.scrollIntoView({ block: "center" });
        }}
      >
        <Button type="button" variant="neutral" mode="raised" size="small">
          <BookOpen />
          {sections.find((s) => s.id === current)?.title ?? label}
        </Button>
      </Dropdown>
    </div>
  );
}
export { AppLayout, Navbar, Sidebar, FloatingTOC, Resizable, SplitView };
