"use client";

import * as React from "react";
import {
  ArrowLeft,
  Menu as MenuIcon,
  BookOpen,
  PanelLeftOpen,
  PanelLeftClose,
  PanelLeft,
  PanelRight,
  Circle,
  Minus,
  Ellipsis,
  GripHorizontal,
  GripVertical,
  Search,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { cn, focus } from "@/lib/utils";
import { Drawer } from "./overlays";
import { Surface } from "./surface";
import { useControlState, usePreference } from "@/lib/control-state";
import { useComponentClass } from "./component-defaults";
import { Button, CloseButton } from "./button";
import { Dropdown } from "./action-menu";
import { Tabs, SegmentedList, SegmentedTrigger } from "./tabs";
import { Separator } from "./separator";
import { Disclosure } from "./navigation";
import type { Choice } from "./collections";

function NavItems({
  label,
  items,
  value,
  defaultValue = "",
  onValueChange,
  vertical,
  compact,
  defaults,
}: Choice & { vertical?: boolean; compact?: boolean; defaults?: string }) {
  const { close } = React.useContext(NavigationContext);
  const [current, set] = useControlState(value, defaultValue, onValueChange);
  return (
    <nav
      aria-label={label}
      data-slot={vertical ? "sidebar" : "navbar"}
      className={cn("flex min-w-0 gap-(--ds-space-1)", vertical ? "flex-col" : "flex-wrap", defaults)}
    >
      {items.map((item) =>
        item.items?.length ? (
          <Dropdown
            key={item.value}
            label={item.label}
            items={item.items}
            disabled={item.disabled}
            onAction={(id) => {
              set(id);
              close?.();
            }}
          />
        ) : (
          <Button
            key={item.value}
            type="button"
            layout={compact ? undefined : "row"}
            iconOnly={compact}
            tooltip={compact ? item.label : undefined}
            aria-label={compact ? item.label : undefined}
            aria-current={current === item.value ? "page" : undefined}
            variant="neutral"
            mode="ghost"
            className={cn("aria-[current=page]:bg-selected", !vertical && "w-auto")}
            disabled={item.disabled}
            onClick={() => {
              set(item.value);
              close?.();
            }}
          >
            {compact ? (
              (item.icon ?? <Circle />)
            ) : (
              <>
                {item.icon}
                <span className="min-w-0 flex-1 wrap-anywhere">{item.label}</span>
                {item.description}
              </>
            )}
          </Button>
        ),
      )}
    </nav>
  );
}
const NavigationContext = React.createContext<{ compact?: boolean; close?: () => void }>({});
type SidebarProps = Choice & {
  groups?: readonly { label: string; items: Choice["items"]; defaultOpen?: boolean }[];
  collapsible?: boolean;
  compact?: boolean;
  defaultCompact?: boolean;
  onCompactChange?: (compact: boolean) => void;
  storageKey?: string;
  toggleShortcut?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
};

function shortcut(e: React.KeyboardEvent, key: string) {
  if (
    e.defaultPrevented ||
    e.repeat ||
    !(e.metaKey || e.ctrlKey) ||
    e.altKey ||
    (e.target as HTMLElement).closest("input,textarea,[contenteditable=true],[role=textbox]")
  )
    return false;
  if ((e.shiftKey ? "shift+" : "") + e.key.toLowerCase() !== key.toLowerCase()) return false;
  e.preventDefault();
  return true;
}

function SidebarGroup({
  group,
  storageKey,
  children,
}: React.PropsWithChildren<{
  group: NonNullable<SidebarProps["groups"]>[number];
  storageKey?: string;
}>) {
  const [open, setOpen] = usePreference(storageKey, undefined, group.defaultOpen ?? true);
  return (
    <Disclosure label={group.label} open={open} onOpenChange={setOpen}>
      {children}
    </Disclosure>
  );
}

function Sidebar({
  groups,
  collapsible,
  compact,
  defaultCompact = false,
  onCompactChange,
  storageKey,
  header,
  footer,
  toggleShortcut = "b",
  ...props
}: SidebarProps) {
  const defaults = useComponentClass("Sidebar");
  const context = React.useContext(NavigationContext);
  const [current, change] = useControlState(props.value, props.defaultValue ?? "", props.onValueChange);
  const [small, setSmall] = usePreference(storageKey, compact, defaultCompact, onCompactChange);
  const rail = context.compact ?? small;
  const shared = { value: current, onValueChange: change, vertical: true, compact: rail, defaults };
  if (!groups?.length && !collapsible && !header && !footer) return <NavItems {...props} {...shared} />;
  const Toggle = rail ? PanelLeftOpen : PanelLeftClose;
  return (
    <div
      role="group"
      aria-label={props.label}
      data-compact={rail}
      onKeyDown={(e) => {
        if (collapsible && shortcut(e, toggleShortcut)) setSmall(!rail);
      }}
      className={cn("grid min-w-0 content-start gap-(--ds-space-2)", rail && "w-fit justify-items-center", defaults)}
    >
      {header}
      {collapsible && (
        <Button
          type="button"
          variant="neutral"
          mode="ghost"
          size="small"
          iconOnly
          aria-label={rail ? "Expand navigation" : "Compact navigation"}
          aria-expanded={!rail}
          onClick={() => setSmall(!rail)}
        >
          <Toggle />
        </Button>
      )}
      {props.items.length > 0 && <NavItems label={props.label} items={props.items} {...shared} />}
      {groups?.map((group) =>
        rail ? (
          <NavItems key={group.label} label={group.label} items={group.items} {...shared} />
        ) : (
          <SidebarGroup key={group.label} group={group} storageKey={storageKey && storageKey + "." + group.label}>
            <NavItems label={group.label} items={group.items} {...shared} />
          </SidebarGroup>
        ),
      )}
      {footer}
    </div>
  );
}
type NavbarProps = Choice & {
  segmented?: boolean;
  activationMode?: "automatic" | "manual";
  menu?: boolean;
  menuOpen?: boolean;
  defaultMenuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
  position?: "static" | "sticky";
  hideOnScroll?: boolean;
  brand?: React.ReactNode;
  actions?: React.ReactNode;
};
function Navbar({
  segmented,
  menu,
  menuOpen,
  defaultMenuOpen = false,
  onMenuOpenChange,
  position,
  hideOnScroll,
  brand,
  actions,
  ...props
}: NavbarProps) {
  const defaults = useComponentClass("Navbar");
  const [open, show] = useControlState(menuOpen, defaultMenuOpen, onMenuOpenChange);
  const [current, select] = useControlState(props.value, props.defaultValue ?? "", props.onValueChange);
  const [hidden, hide] = React.useState(false);
  const nav = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!hideOnScroll || !nav.current) return;
    let parent = nav.current.parentElement;
    while (parent && !["auto", "scroll"].includes(getComputedStyle(parent).overflowY)) parent = parent.parentElement;
    const source = parent ?? window;
    const scroll = () => parent?.scrollTop ?? window.scrollY;
    let last = scroll();
    function watch() {
      const next = scroll();
      if (next !== last) hide(next > 0 && next > last && !nav.current?.contains(document.activeElement));
      last = next;
    }
    source.addEventListener("scroll", watch);
    return () => source.removeEventListener("scroll", watch);
  }, [hideOnScroll]);
  if (menu || brand || actions || position || hideOnScroll)
    return (
      <div
        ref={nav}
        onFocus={() => hide(false)}
        className={cn(
          "@container/navbar min-w-0",
          (position === "sticky" || hideOnScroll) && "sticky top-0 z-10",
          hideOnScroll && hidden && "-translate-y-full",
          "motion-safe:transition-transform duration-(--ds-duration-normal)",
        )}
      >
        <div className={cn("flex min-w-0 flex-wrap items-center gap-(--ds-space-2)", defaults)}>
          {brand}
          <div className={cn("min-w-0 flex-1", menu && "hidden @md/navbar:block")}>
            <Navbar {...props} value={current} onValueChange={select} segmented={segmented} />
          </div>
          {actions}
          {menu && (
            <div className="ms-auto @md/navbar:hidden">
              <Drawer
                title={props.label}
                trigger={
                  <Button
                    type="button"
                    aria-label={"Open " + props.label}
                    variant="neutral"
                    mode="ghost"
                    iconOnly
                    size="small"
                  >
                    <MenuIcon />
                  </Button>
                }
                open={open}
                onOpenChange={show}
              >
                <Sidebar
                  {...props}
                  value={current}
                  onValueChange={(v) => {
                    select(v);
                    show(false);
                  }}
                />
              </Drawer>
            </div>
          )}
        </div>
      </div>
    );
  if (segmented)
    return (
      <Tabs
        activationMode={props.activationMode}
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={props.onValueChange}
        className="grid min-w-0 grid-cols-1"
      >
        <SegmentedList aria-label={props.label} className={defaults} singleLine>
          {props.items.map((item) => (
            <SegmentedTrigger
              key={item.value}
              value={item.value}
              disabled={item.disabled}
              onFocus={(e) => e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })}
            >
              {item.icon}
              <span>{item.label}</span>
            </SegmentedTrigger>
          ))}
        </SegmentedList>
      </Tabs>
    );
  return <NavItems {...props} defaults={defaults} />;
}

type Workbar = {
  title: string;
  mark?: React.ReactNode;
  search?: { label: string; open: () => void };
  expand?: { label: string; active: boolean; toggle: () => void };
  notice?: React.ReactNode;
};

type LayoutOptions = {
  sidebarOpen?: boolean;
  defaultSidebarOpen?: boolean;
  onSidebarOpenChange?: (value: boolean) => void;
  asideOpen?: boolean;
  defaultAsideOpen?: boolean;
  onAsideOpenChange?: (value: boolean) => void;
  sidebarSide?: "left" | "right";
  sidebarVariant?: "default" | "floating" | "inset";
  sidebarCollapsible?: "compact" | "offcanvas" | "none";
  sidebarResizable?: boolean;
  asideResizable?: boolean;
  toggleShortcut?: string;
  asideToggleShortcut?: string;
  scrollMode?: "page" | "content";
  storageKey?: string;
};
type LayoutProps = React.PropsWithChildren<{
  workbar?: Workbar;
  header?: React.ReactNode;
  sidebar?: React.ReactNode;
  aside?: React.ReactNode;
  footer?: React.ReactNode;
  panels?: LayoutOptions;
}>;

function PanelLayout({
  header,
  children,
  sidebar,
  aside,
  footer,
  panels = {},
  defaults,
}: LayoutProps & { defaults: string | undefined }) {
  const {
    storageKey,
    sidebarSide = "left",
    sidebarVariant,
    sidebarCollapsible = "compact",
    asideResizable,
    sidebarResizable,
  } = panels;
  const saved = (slot: string) => storageKey && storageKey + "." + slot;
  const [open, show] = usePreference(
    saved("sidebar"),
    panels.sidebarOpen,
    panels.defaultSidebarOpen ?? true,
    panels.onSidebarOpenChange,
  );
  const [inspecting, inspect] = usePreference(
    saved("aside"),
    panels.asideOpen,
    panels.defaultAsideOpen ?? true,
    panels.onAsideOpenChange,
  );
  const [sheet, setSheet] = React.useState<"sidebar" | "aside" | null>(null);
  const probe = React.useRef<HTMLDivElement>(null);
  const [mobile, setMobile] = React.useState(false);
  React.useLayoutEffect(() => {
    const el = probe.current!;
    const measure = () => {
      const small = el.offsetWidth > 0;
      setMobile(small);
      if (!small) setSheet(null);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, []);
  const right = sidebarSide === "right";
  const fixed = sidebarCollapsible === "none";
  const compact = !fixed && !open && sidebarCollapsible === "compact";
  const scroll = panels.scrollMode === "content" && "max-h-96 overflow-auto overscroll-contain";
  const nav = sidebar && (open || fixed || compact) && (
    <NavigationContext.Provider value={{ compact }}>
      {sidebarVariant === "floating" ? <Surface tone="floating">{sidebar}</Surface> : sidebar}
    </NavigationContext.Provider>
  );
  const details = aside && inspecting && <aside className={cn("min-w-0", scroll)}>{aside}</aside>;
  const body = <div className={cn("grid min-w-0 content-start gap-(--ds-space-3)", scroll, defaults)}>{children}</div>;
  const content = sidebarVariant === "inset" ? <Surface>{body}</Surface> : body;
  function join(
    main: React.ReactNode,
    side: React.ReactNode,
    left: boolean,
    resizable: boolean | undefined,
    name: string,
    small = false,
  ) {
    if (!side || mobile) return main;
    const first = left ? side : main,
      second = left ? main : side;
    if (resizable && !small)
      return (
        <Resizable
          label={"Resize " + name}
          first={first}
          second={second}
          storageKey={saved(name + ".size")}
          defaultValue={left ? 30 : 70}
          minSize={15}
          maxSize={85}
          handle="line"
        />
      );
    return (
      <div
        className={cn(
          "grid min-w-0 items-start gap-(--ds-space-3)",
          defaults,
          left
            ? small
              ? "grid-cols-[auto_minmax(0,1fr)]"
              : "grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
            : small
              ? "grid-cols-[minmax(0,1fr)_auto]"
              : "grid-cols-[minmax(0,3fr)_minmax(0,1fr)]",
        )}
      >
        {first}
        {second}
      </div>
    );
  }
  const toggle = (which: "sidebar" | "aside") => {
    if (mobile) setSheet(sheet === which ? null : which);
    else if (which === "sidebar") show(!open);
    else inspect(!inspecting);
  };
  function control(which: "sidebar" | "aside", node: React.ReactNode, isLeft: boolean, visible: boolean) {
    if (!node || (!mobile && fixed && which === "sidebar")) return null;
    const Icon = isLeft ? PanelLeft : PanelRight;
    const title = which === "sidebar" ? "Navigation" : "Inspector";
    const button = (
      <Button
        type="button"
        size="small"
        variant="neutral"
        mode="ghost"
        iconOnly
        aria-label={"Toggle " + which}
        aria-expanded={mobile ? sheet === which : visible}
        onClick={mobile ? undefined : () => toggle(which)}
      >
        <Icon />
      </Button>
    );
    return mobile ? (
      <Drawer
        title={title}
        open={sheet === which}
        onOpenChange={(v) => setSheet(v ? which : null)}
        side={isLeft ? "left" : "right"}
        trigger={button}
      >
        <NavigationContext.Provider value={{ close: () => setSheet(null) }}>{node}</NavigationContext.Provider>
      </Drawer>
    ) : (
      button
    );
  }
  const start = control("sidebar", sidebar, !right, open),
    end = control("aside", aside, right, inspecting);
  return (
    <div
      className="@container/app min-w-0"
      data-slot="app-layout"
      data-variant={sidebarVariant}
      onKeyDown={(e) => {
        if (sidebar && (!fixed || mobile) && shortcut(e, panels.toggleShortcut ?? "b")) toggle("sidebar");
        if (aside && shortcut(e, panels.asideToggleShortcut ?? "shift+b")) toggle("aside");
      }}
    >
      <div ref={probe} aria-hidden className="w-full @2xl/app:hidden" />
      <div className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}>
        <div className={cn("flex min-w-0 items-center gap-(--ds-space-2)", defaults)}>
          {right ? end : start}
          <div className="min-w-0 flex-1">{header}</div>
          {right ? start : end}
        </div>
        {join(
          join(content, details, right, asideResizable, "aside"),
          nav,
          !right,
          sidebarResizable,
          "sidebar",
          compact,
        )}
        {footer}
      </div>
    </div>
  );
}

function AppLayout({ workbar, header, sidebar, aside, children, footer, panels }: LayoutProps) {
  const defaults = useComponentClass("App layout");
  if (panels && !workbar) return <PanelLayout {...{ header, sidebar, aside, children, footer, panels, defaults }} />;
  if (workbar) {
    const { title, mark, search, expand, notice } = workbar;
    // Draw outside the clipped panes so their opaque backgrounds cannot cover the frame.
    return (
      <section
        aria-label={title}
        data-slot="app-layout"
        className={cn(
          "@container/app flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-surface text-fg",
          !expand?.active && "rounded-2xl ring-(length:--ds-stroke) ring-line",
          defaults,
        )}
      >
        <header
          data-slot="workbar"
          className="flex shrink-0 items-center justify-between gap-(--ds-space-2) p-(--ds-space-2) @md/app:px-(--ds-space-4)"
        >
          <div className="flex min-w-0 items-center gap-(--ds-space-3) [&_img]:h-auto [&_img]:shrink-0">
            {mark}
            <h2 className="hidden truncate text-ui-md @md/app:block">{title}</h2>
          </div>
          {search && (
            <Button
              type="button"
              aria-label={search.label}
              variant="neutral"
              size="small"
              mode="ghost"
              className="min-w-0 shrink bg-canvas @md/app:w-1/3 @md/app:justify-start"
              onClick={search.open}
            >
              <Search />
              <span className="hidden truncate @md/app:block">{search.label}</span>
            </Button>
          )}
          <div className="flex min-w-0 items-center gap-(--ds-space-1)">
            {header}
            {expand && (
              <Button
                type="button"
                size="small"
                variant="neutral"
                mode="ghost"
                iconOnly
                aria-label={expand.label}
                tooltip={expand.label}
                onClick={expand.toggle}
              >
                {expand.active ? <Minimize2 /> : <Maximize2 />}
              </Button>
            )}
          </div>
        </header>
        <Separator />
        <div className="relative z-40">{notice}</div>
        {children}
      </section>
    );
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
            sidebar && !aside && "@2xl/app:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]",
            aside && !sidebar && "@2xl/app:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]",
            sidebar &&
              aside &&
              "@xl/app:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] @2xl/app:grid-cols-[minmax(0,1fr)_minmax(0,3fr)_minmax(0,1fr)]",
            defaults,
          )}
        >
          {sidebar}
          <div className={cn("grid min-w-0 grid-cols-1 content-start gap-(--ds-space-3)", defaults)}>{children}</div>
          {aside && (
            <aside className={cn("min-w-0", sidebar && "@xl/app:col-start-2 @2xl/app:col-start-auto")}>{aside}</aside>
          )}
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
  orientation?: "horizontal" | "vertical";
  label: string;
  first: React.ReactNode;
  second: React.ReactNode;
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  workspace?: { detail: boolean; inspector: boolean; solo?: WorkspacePanels["solo"] };
  storageKey?: string;
  minSize?: number;
  maxSize?: number;
  collapsible?: "first" | "second" | "both";
  handle?: "line" | "drag" | "pill" | "handle";
  variant?: "primary" | "secondary" | "tertiary";
  withIndicator?: boolean;
  disabled?: boolean;
  onDragging?: (active: boolean) => void;
  onCollapse?: (side: "first" | "second") => void;
  onExpand?: () => void;
  panelRef?: React.Ref<{
    collapse: (side?: "first" | "second") => void;
    expand: () => void;
    resize: (size: number) => void;
  }>;
};
function Resizable({
  label,
  first,
  second,
  value,
  defaultValue = 40,
  onValueChange,
  workspace,
  storageKey,
  orientation,
  minSize = 25,
  maxSize = 75,
  collapsible,
  handle = "drag",
  variant = "secondary",
  withIndicator,
  disabled,
  onDragging,
  onCollapse,
  onExpand,
  panelRef,
  split,
}: ResizeProps & { split?: boolean }) {
  const defaults = useComponentClass("Resizable");
  const splitDefaults = useComponentClass("Split view");
  const vertical = !workspace && orientation === "vertical";
  const Grip = vertical ? GripHorizontal : GripVertical;
  const [raw, set] = usePreference(storageKey, value, defaultValue, onValueChange);
  const [remembered, remember] = usePreference(storageKey && storageKey + ".expanded", undefined, defaultValue);
  const max = workspace ? 50 : Math.max(1, Math.min(99, maxSize));
  const [railMin, setMin] = React.useState(25);
  const min = workspace ? railMin : Math.min(max, Math.max(1, minSize));
  const canFirst = !workspace && (collapsible === "first" || collapsible === "both");
  const canSecond = !workspace && (collapsible === "second" || collapsible === "both");
  const locked = disabled || min === max;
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
      const needed =
        tabs.reduce((n, tab) => n + inset(tab) + tab.firstElementChild!.getBoundingClientRect().width, 0) +
        parseFloat(getComputedStyle(strip).columnGap) * (tabs.length - 1) +
        inset(strip) +
        inset(strip.closest<HTMLElement>("[data-slot=queue-heading]")!);
      setMin(Math.min(max, Math.max(25, Math.ceil((100 * needed) / width))));
    };
    const observer = new ResizeObserver(measure);
    const observe = () => {
      observer.disconnect();
      observer.observe(container);
      observer.observe(strip);
      strip.querySelectorAll("button > span").forEach((el) => observer.observe(el));
      measure();
    };
    const changes = new MutationObserver(observe);
    changes.observe(strip, { subtree: true, childList: true, characterData: true });
    observe();
    return () => {
      observer.disconnect();
      changes.disconnect();
    };
  }, [hasRail, max]);
  const limit = (v: number) => Math.min(max, Math.max(min, Math.round(v)));
  const ratio = canFirst && raw === 0 ? 0 : canSecond && raw === 100 ? 100 : limit(raw);
  const collapsed = ratio === 0 || ratio === 100;
  const adjust = (v: number) => {
    if (locked) return;
    const next = canFirst && v < min / 2 ? 0 : canSecond && v > (max + 100) / 2 ? 100 : limit(v);
    if (next === ratio) return;
    if (next === 0 || next === 100) {
      if (!collapsed) remember(ratio);
      onCollapse?.(next === 0 ? "first" : "second");
    } else if (collapsed) onExpand?.();
    set(next);
  };
  const restore = () => adjust(limit(remembered));
  const collapse = (side: "first" | "second" = canFirst ? "first" : "second") => {
    if (side === "first" && canFirst) adjust(0);
    if (side === "second" && canSecond) adjust(100);
  };
  React.useImperativeHandle(panelRef, () => ({ collapse, expand: restore, resize: adjust }));
  const toggle = () => (collapsed ? restore() : canFirst || canSecond ? collapse() : adjust(defaultValue));
  const track = "row-span-2 grid min-h-0 min-w-0 grid-cols-1 grid-rows-subgrid";
  const pane = cn("grid min-w-0 grid-cols-1 content-start", vertical && "min-h-0 overflow-y-auto overscroll-contain");
  return (
    <div
      ref={host}
      className={cn("@container/panes min-w-0", workspace && "grid min-h-0 grid-cols-1")}
      data-slot="resizable"
    >
      <div
        className={cn(
          workspace
            ? "grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)] @max-2xl/panes:grid-cols-1!"
            : "flex min-w-0 flex-col gap-(--ds-space-2)",
          !workspace &&
            (vertical ? "aspect-square @md/panes:aspect-video" : collapsible ? "flex-row" : "@md/panes:flex-row"),
          split && splitDefaults,
          defaults,
        )}
        style={
          workspace && !workspace.solo ? { gridTemplateColumns: ratio + "fr auto " + (100 - ratio) + "fr" } : undefined
        }
      >
        <div
          className={
            workspace
              ? cn(
                  track,
                  "bg-canvas",
                  workspace.solo && workspace.solo !== "queue" && "hidden!",
                  !workspace.solo && (workspace.detail || workspace.inspector) && "@max-2xl/panes:hidden",
                )
              : cn(pane, ratio === 0 && "hidden")
          }
          style={workspace ? undefined : { flexGrow: ratio, flexBasis: 0 }}
        >
          {(!workspace?.solo || workspace.solo === "queue") && first}
        </div>
        <div
          role="separator"
          aria-label={label}
          tabIndex={locked ? -1 : 0}
          data-handle={handle}
          aria-disabled={locked || undefined}
          aria-valuemin={canFirst ? 0 : min}
          aria-valuemax={canSecond ? 100 : max}
          aria-valuenow={ratio}
          aria-orientation={vertical ? "horizontal" : "vertical"}
          onDoubleClick={toggle}
          onKeyDown={(e) => {
            if (locked) return;
            if (e.key === "Enter") {
              e.preventDefault();
              toggle();
              return;
            }
            const step =
              (e.shiftKey ? 10 : 1) * (!vertical && getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1);
            const next: Record<string, number> = {
              ...(vertical
                ? { ArrowUp: ratio - step, ArrowDown: ratio + step }
                : { ArrowLeft: ratio - step, ArrowRight: ratio + step }),
              Home: canFirst ? 0 : min,
              End: canSecond ? 100 : max,
            };
            if (Object.hasOwn(next, e.key)) {
              e.preventDefault();
              if (collapsed && e.key.startsWith("Arrow") && next[e.key] > 0 && next[e.key] < 100) restore();
              else adjust(next[e.key]);
            }
          }}
          onPointerDown={(e) => {
            if (!locked && e.isPrimary && e.button === 0) e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onGotPointerCapture={() => onDragging?.(true)}
          onLostPointerCapture={() => onDragging?.(false)}
          onPointerMove={(e) => {
            const h = e.currentTarget;
            if (!h.hasPointerCapture(e.pointerId)) return;
            const rect = h.parentElement!.getBoundingClientRect();
            const size = vertical ? "clientHeight" : "clientWidth";
            const available = h.previousElementSibling![size] + h.nextElementSibling![size];
            if (!available) return;
            const padding = ((vertical ? rect.height : rect.width) - available) / 2;
            const position = vertical
              ? e.clientY - rect.top
              : getComputedStyle(h).direction === "rtl"
                ? rect.right - e.clientX
                : e.clientX - rect.left;
            adjust((100 * (position - padding)) / available);
          }}
          className={cn(
            "shrink-0 touch-none items-center justify-center rounded-md bg-subtle p-(--ds-space-1) text-fg-muted hover:bg-hover active:bg-selected",
            vertical
              ? "flex cursor-row-resize"
              : collapsible
                ? "flex cursor-col-resize"
                : "hidden cursor-col-resize @md/panes:flex",
            handle === "handle" && "bg-transparent",
            variant === "primary" && "bg-selected",
            variant === "tertiary" && "bg-transparent",
            locked && "cursor-default text-fg-disabled",
            focus,
            workspace?.solo && "hidden!",
            workspace && "row-span-2 rounded-none bg-canvas @max-2xl/panes:hidden! focus-visible:z-10",
          )}
        >
          {handle === "drag" ? (
            <Grip aria-hidden className="size-(--ds-icon-size)" />
          ) : handle === "line" && !withIndicator ? (
            <Separator orientation={vertical ? "horizontal" : "vertical"} />
          ) : handle === "handle" || withIndicator ? (
            <Ellipsis aria-hidden className={cn("size-(--ds-icon-size)", !vertical && "rotate-90")} />
          ) : (
            <Minus aria-hidden className={cn("size-(--ds-icon-size)", !vertical && "rotate-90")} />
          )}
        </div>
        <div
          className={
            workspace
              ? cn(
                  track,
                  workspace.solo === "queue" && "hidden!",
                  !workspace.detail && !workspace.inspector && "@max-2xl/panes:hidden",
                )
              : cn(pane, ratio === 100 && "hidden")
          }
          style={workspace ? undefined : { flexGrow: 100 - ratio, flexBasis: 0 }}
        >
          {workspace?.solo !== "queue" && second}
        </div>
      </div>
    </div>
  );
}

type WorkspacePanels = {
  escapeToParent?: boolean;
  solo?: "queue" | "reply" | "inspector";
  listHeader: React.ReactNode;
  listFooter?: React.ReactNode;
  heading: React.ReactNode;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  storageKey?: string;
  inspector?: { title: string; close: string; onClose: () => void; content: React.ReactNode };
};
const paneTrack = "row-span-2 grid min-h-0 min-w-0 grid-cols-1 grid-rows-subgrid";

function WorkspacePanes({
  workspace: w,
  list,
  detail,
  open,
  onBack,
  backLabel,
  label,
}: {
  workspace: WorkspacePanels;
  list: React.ReactNode;
  detail: React.ReactNode;
  open: boolean;
  onBack: () => void;
  backLabel: string;
  label: string;
}) {
  const defaults = useComponentClass("Split view");
  const panel = w.inspector;
  const queue = React.useRef<HTMLDivElement>(null);
  const heading = React.useRef<HTMLElement>(null);
  const close = React.useRef<HTMLButtonElement>(null);
  const opener = React.useRef<HTMLElement | null>(null);
  const inspecting = !!panel;
  const previous = React.useRef({ open, inspecting });
  React.useLayoutEffect(() => {
    const last = previous.current;
    previous.current = { open, inspecting };
    if (inspecting && !last.inspecting) {
      const active = document.activeElement;
      opener.current = active instanceof HTMLElement && heading.current?.contains(active) ? active : null;
      close.current?.focus({ preventScroll: true });
    } else if (!open && last.open && queue.current?.offsetWidth) {
      const current = queue.current.querySelector<HTMLElement>("[aria-current=true],[aria-current=page]");
      (current ?? queue.current.querySelector("button"))?.focus();
    } else if (!inspecting && last.inspecting) {
      (opener.current?.isConnected ? opener.current : heading.current)?.focus({ preventScroll: true });
      opener.current = null;
    } else if (open && !last.open && !queue.current?.offsetWidth) {
      heading.current?.focus({ preventScroll: true });
    }
  }, [open, inspecting]);
  React.useEffect(() => {
    if (!w.escapeToParent || (!open && !panel)) return;
    const host = queue.current?.closest("[data-slot=app-layout]") ?? heading.current?.closest("[data-slot=app-layout]");
    if (!host) return;
    // Include the workbar when a dialog returns focus there. Ignore portals
    // and any key already consumed by an editor or another disclosure.
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || event.repeat || event.isComposing ||
          !(event.target instanceof Node) || !host?.contains(event.target)) return;
      if (panel && w.solo !== "inspector") panel.onClose();
      else if (!w.solo && open && !queue.current?.offsetWidth) onBack();
      else return;
      event.preventDefault();
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [w.escapeToParent, w.solo, open, panel, onBack]);
  return (
    <div data-slot="split-view" className={cn("grid min-h-0 min-w-0 flex-1 grid-cols-1", defaults)}>
      <Resizable
        label={label}
        defaultValue={25}
        storageKey={w.storageKey}
        workspace={{ detail: open, inspector: !!panel, solo: w.solo }}
        first={
          <>
            <div className="min-w-0 self-center p-(--ds-space-2)" data-slot="queue-heading">
              {w.listHeader}
            </div>
            <div className="flex min-h-0 min-w-0 flex-col">
              <div ref={queue} className="min-h-0 flex-1 overflow-auto overscroll-contain">
                {list}
              </div>
              {w.listFooter && (
                <>
                  <Separator />
                  <div
                    data-slot="queue-footer"
                    className="flex flex-wrap items-center gap-(--ds-space-2) p-(--ds-space-3) [&>[data-slot=select-trigger]]:ms-auto [&>[data-slot=select-trigger]]:w-auto"
                  >
                    {w.listFooter}
                  </div>
                </>
              )}
            </div>
          </>
        }
        second={
          <div className={cn(paneTrack, panel && w.solo !== "inspector" && "@6xl/panes:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]")}>
            {w.solo !== "inspector" && (
              <section className={cn(paneTrack, panel && "@max-6xl/panes:hidden")}>
                <header
                  data-slot="thread-heading"
                  tabIndex={-1}
                  ref={heading}
                  className="@container/thread flex min-w-0 flex-wrap items-center justify-between gap-(--ds-space-2) p-(--ds-space-3) outline-none"
                >
                  <div className="flex min-w-0 items-center gap-(--ds-space-2)">
                    {!w.solo && (
                      <Button
                        type="button"
                        iconOnly
                        variant="neutral"
                        mode="ghost"
                        size="small"
                        aria-label={backLabel}
                        className="@2xl/panes:hidden"
                        onClick={onBack}
                      >
                        <ArrowLeft />
                      </Button>
                    )}
                    {w.heading}
                  </div>
                  {w.actions && (
                    <div className="flex min-w-0 flex-wrap items-center gap-(--ds-space-1) @max-3xl/thread:[&_button>span]:sr-only">
                      {w.actions}
                    </div>
                  )}
                </header>
                <div className="flex min-h-0 min-w-0 flex-col overflow-auto bg-subtle">
                  {detail}
                  {w.footer && (
                    <div className="grid min-w-0 shrink-0 grid-cols-1 gap-(--ds-space-2) p-(--ds-space-4)">
                      {w.footer}
                    </div>
                  )}
                </div>
              </section>
            )}
            {panel && (
              <aside aria-label={panel.title} className={cn(paneTrack, "bg-surface")}>
                <header
                  data-slot="inspector-heading"
                  className="flex min-w-0 items-center justify-between gap-(--ds-space-2) p-(--ds-space-4)"
                >
                  <h3 className="text-ui-md wrap-anywhere">{panel.title}</h3>
                  {w.solo !== "inspector" && <CloseButton ref={close} aria-label={panel.close} onClick={panel.onClose} />}
                </header>
                <div className="grid min-h-0 min-w-0 grid-cols-1 content-start gap-(--ds-space-3) overflow-auto overscroll-contain p-(--ds-space-2)">
                  {panel.content}
                </div>
              </aside>
            )}
          </div>
        }
      />
    </div>
  );
}
type SplitViewProps =
  | {
      orientation?: "horizontal";
      workspace?: WorkspacePanels;
      list: React.ReactNode;
      detail: React.ReactNode;
      open: boolean;
      onBack: () => void;
      backLabel?: string;
      label?: string;
    }
  | (Omit<ResizeProps, "workspace" | "orientation"> & { orientation: "vertical"; header?: React.ReactNode });
function SplitView(props: SplitViewProps) {
  const defaults = useComponentClass("Split view");
  if (props.orientation === "vertical") {
    const { header, ...panes } = props;
    return (
      <div data-slot="split-view" className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}>
        {header}
        <Resizable {...panes} split />
      </div>
    );
  }
  const { workspace, list, detail, open, onBack, backLabel = "Back", label = "Resize list" } = props;
  if (workspace) return <WorkspacePanes {...{ workspace, list, detail, open, onBack, backLabel, label }} />;
  return <SimpleSplitView {...{ list, detail, open, onBack, backLabel, label }} />;
}
function SimpleSplitView({
  list,
  detail,
  open,
  onBack,
  backLabel,
  label,
}: {
  list: React.ReactNode;
  detail: React.ReactNode;
  open: boolean;
  onBack: () => void;
  backLabel: string;
  label: string;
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
          <Resizable first={list} second={detail} label={label} split />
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

type TocSection = { id: string; title: string; children?: readonly TocSection[] };
function FloatingTOC({
  sections,
  label = "Contents",
  onNavigate,
  value,
  open,
  defaultOpen = false,
  onOpenChange,
  placement = "left",
  triggerMode = "press",
  openDelay,
  closeDelay,
}: {
  sections: readonly TocSection[];
  value?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: "left" | "right";
  triggerMode?: "press" | "hover";
  openDelay?: number;
  closeDelay?: number;
  label?: string;
  onNavigate?: (id: string) => void;
}) {
  const defaults = useComponentClass("Floating TOC");
  const [current, set] = useControlState(value, "");
  const [shown, show] = useControlState(open, defaultOpen, onOpenChange);
  const delay = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(delay.current), []);
  function hover(next: boolean) {
    if (triggerMode !== "hover") return;
    clearTimeout(delay.current);
    delay.current = setTimeout(() => show(next), next ? openDelay : closeDelay);
  }
  const all = React.useMemo(() => {
    const flat = (items: readonly TocSection[]): TocSection[] =>
      items.flatMap((item) => [item, ...flat(item.children ?? [])]);
    return flat(sections);
  }, [sections]);
  React.useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const first = entries.find((entry) => entry.isIntersecting);
      if (first) set(first.target.id);
    });
    all.forEach((s) => {
      const target = document.getElementById(s.id);
      if (target) observer.observe(target);
    });
    return () => observer.disconnect();
  }, [all, set]);
  return (
    <div
      data-slot="floating-toc"
      onMouseEnter={() => hover(true)}
      onMouseLeave={() => hover(false)}
      className={cn(
        "sticky top-0 z-10 flex min-w-0 flex-wrap items-center gap-(--ds-space-2)",
        placement === "right" && "justify-end",
        defaults,
      )}
    >
      <Dropdown
        label={label}
        align={placement === "left" ? "start" : "end"}
        open={shown}
        onOpenChange={(v) => {
          clearTimeout(delay.current);
          show(v);
        }}
        items={all.map((s) => ({
          value: s.id,
          label: s.title,
          description: all.find((t) => t.children?.includes(s))?.title,
        }))}
        onAction={(id) => {
          set(id);
          if (onNavigate) onNavigate(id);
          else document.getElementById(id)?.scrollIntoView({ block: "center" });
        }}
      >
        <Button type="button" variant="neutral" mode="raised" size="small">
          <BookOpen />
          {all.find((s) => s.id === current)?.title ?? label}
        </Button>
      </Dropdown>
    </div>
  );
}
export { AppLayout, Navbar, Sidebar, FloatingTOC, Resizable, SplitView };
