"use client";

import * as React from "react";
import { Portal } from "radix-ui";
import { Alert } from "@/components/ui/alert";
import { BrandImage } from "./brand-image";
import { Check, Diamond, Moon, PanelRight, Redo2, RotateCcw, SlidersHorizontal, Sparkles, SquareMousePointer, Sun, Undo2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleButton } from "@/components/ui/button-group";
import { ColorSwatch } from "@/components/ui/color-swatch";
import { Kbd } from "@/components/ui/misc";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useComponentVariables, useLayerPlacement } from "@/components/ui/component-defaults";
import { inspectAt, inspectionRules, type Pointer } from "@/lib/inspect";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTrigger } from "@/components/ui/dialog";
import { CopyButton } from "./copy-button";
import { ModeTabs, WorkspaceMark, type Navigate, type View } from "./navigation";
import { PromptDialog } from "./prompt-dialog";
import { ThemeManager } from "./theme-manager";
import { useTheme } from "./theme-provider";

function InspectionOverlay() {
  const [target, setTarget] = React.useState<ReturnType<typeof inspectAt>>();
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  const pointer = React.useRef<Pointer | null>(null);
  const { sideOffset } = useLayerPlacement("Tooltip");
  const variables = useComponentVariables();
  const { components } = useTheme();
  React.useEffect(() => {
    if (!variables) return;
    const index = inspectionRules(variables);
    let frame = 0;
    function refresh() {
      if (!pointer.current || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const point = pointer.current;
        if (point) setTarget(inspectAt(point, index));
      });
    }
    function move(event: PointerEvent) {
      pointer.current = { x: event.clientX, y: event.clientY, deep: event.metaKey || event.ctrlKey };
      refresh();
    }
    function modifier(event: KeyboardEvent) {
      if (!pointer.current || (event.key !== "Meta" && event.key !== "Control")) return;
      pointer.current.deep = event.metaKey || event.ctrlKey;
      refresh();
    }
    function clear() {
      pointer.current = null;
      setTarget(undefined);
    }
    const controller = new AbortController();
    const options = { capture: true, passive: true, signal: controller.signal };
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerdown", move, options);
    window.addEventListener("pointerup", move, options);
    window.addEventListener("keydown", modifier, options);
    window.addEventListener("keyup", modifier, options);
    window.addEventListener("resize", refresh, options);
    window.addEventListener("scroll", refresh, options);
    window.addEventListener("blur", clear, { signal: controller.signal });
    document.documentElement.addEventListener("pointerleave", clear, { signal: controller.signal });
    document.addEventListener("transitionend", refresh, options);
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      controller.abort();
    };
  }, [variables, components]);
  if (!target) return null;
  const { rect, tokens, point, layout } = target;
  const betweenSamples = layout?.owner.hasAttribute("data-direction");
  return (
    <Portal.Root ref={setContainer} inert className="pointer-events-none">
      <svg aria-hidden data-inspect-overlay="" className="pointer-events-none fixed inset-0 z-50 size-full">
        {layout && <svg data-inspect-layout="" x={layout.clip.x} y={layout.clip.y} width={layout.clip.width} height={layout.clip.height}
          viewBox={[layout.clip.x,layout.clip.y,layout.clip.width,layout.clip.height].join(" ")} overflow="hidden">
          <rect x={rect.x} y={rect.y} width={rect.width} height={rect.height} fill="none" className="stroke-fg" strokeWidth="var(--ds-stroke)" />
          {layout.layers.map(({ id, rect: box, active }) => <g key={id} data-inspect-box={id}>
            <rect x={box.x} y={box.y} width={box.width} height={box.height} fill="none"
              className={active ? "stroke-danger-fg" : "stroke-fg-muted"} strokeDasharray="3 2" strokeWidth="var(--ds-stroke)" />
            <text x={box.x} y={id.includes(".") ? box.bottom : box.top}
              dy={id.includes(".") ? "1em" : "-0.2em"} className="fill-fg stroke-floating text-body-xs tabular-nums"
              paintOrder="stroke" strokeWidth="var(--ds-focus-width)">{id}</text>
          </g>)}
          {layout.measures.map(m => <line key={m.name} x1={m.x1} x2={m.x2} y1={m.y1} y2={m.y2}
            className="stroke-danger-fg" strokeWidth="var(--ds-stroke)" />)}
        </svg>}
        {!layout && <foreignObject x={rect.left} y={rect.top} width={rect.width} height={rect.height} overflow="visible">
          <div className="size-full rounded-xs border-(length:--ds-stroke) border-line-inverse outline-dashed outline-(length:--ds-focus-width) outline-line-focus" />
        </foreignObject>}
        {container && (layout || tokens.length > 0) && (
          <foreignObject x={point.x} y={point.y} width={rect.width} height={rect.height}>
            {/* An empty SVG rect returns the viewport origin in some Chromium versions. */}
            <Tooltip open disableHoverableContent>
              <TooltipTrigger asChild>
                <span className="block size-0" />
              </TooltipTrigger>
              <TooltipContent container={container} data-inspect-tokens="" side="bottom" align="start" alignOffset={sideOffset}
                updatePositionStrategy="always" aria-label={layout ? "Layout measurements" : "Inspected tokens"}
                className="pointer-events-none grid gap-(--ds-space-1) rounded-xl bg-floating p-(--ds-space-2) text-fg shadow-menu">
                <div data-inspect-measurements="" className="grid gap-(--ds-space-1)">
                  <strong>布局实测</strong>
                  {layout && <span className="text-fg-muted">{betweenSamples ? "组件间距" : "最底层"}</span>}
                  <span>{layout && layout.name + " · "}{Math.round(rect.width / (layout?.scale ?? 1))} × {Math.round(rect.height / (layout?.scale ?? 1))} px</span>
                  {layout && <>
                    {layout.measures[0]?.name === "Top" && <div data-inspect-insets="" className="grid tabular-nums">
                      {[[0, "上", "下"], [2, "左", "右"]].map(([offset, first, second]) => {
                        const start = layout.measures[Number(offset)], end = layout.measures[Number(offset) + 1];
                        return <span key={first}>{first} {start.value} · {second} {end.value} px
                          {start.centered && <span className="ml-(--ds-space-2) text-fg-muted">居中计算</span>}
                        </span>;
                      })}
                    </div>}
                    {layout.measures.filter(m => m.between).map(m =>
                      <span key={m.name} data-inspect-gap="" className="tabular-nums">{m.name} · {m.value} px · {m.between}</span>)}
                    {layout.layers.length > 0 && <div data-inspect-layers="" className="mt-(--ds-space-1) grid gap-(--ds-space-1)">
                      <span className="text-fg-muted">{betweenSamples ? "相邻组件" : "内容层"}</span>
                      {layout.layers.map(layer => <span key={layer.id} data-inspect-layer={layer.id}
                        className={layer.id.includes(".") ? "ml-(--ds-space-2) flex justify-between gap-(--ds-space-2)" : "flex justify-between gap-(--ds-space-2)"}>
                        <span>{layer.id} · {layer.label}</span>
                        <span className="shrink-0 tabular-nums">{Math.round(layer.rect.width / layout.scale * 10) / 10} × {Math.round(layer.rect.height / layout.scale * 10) / 10} px</span>
                      </span>)}
                    </div>}
                  </>}
                </div>
                <div data-inspect-bindings="" className="mt-(--ds-space-1) grid gap-(--ds-space-1)">
                  <strong>关联 Token</strong>
                  {tokens.length === 0 && <span className="text-fg-muted">未识别到直接绑定</span>}
                  {tokens.map(({ property, name, value, color }) => (
                    <span key={name} data-inspect-property={property} className="flex min-w-0 items-baseline gap-(--ds-space-2)">
                      {color ? <ColorSwatch value={color} className="size-(--ds-icon-size) self-center rounded-xs" />
                        : <Diamond aria-hidden className="size-(--ds-icon-size) shrink-0 self-center" />}
                      <span className="min-w-0 wrap-anywhere">{name}</span>
                      <span className="ml-auto min-w-0 text-right tabular-nums text-fg-muted">{value}</span>
                    </span>
                  ))}
                </div>
              </TooltipContent>
            </Tooltip>
          </foreignObject>
        )}
      </svg>
    </Portal.Root>
  );
}

function InspectControl({ view, available }: { view: View; available: boolean }) {
  const [enabled, setEnabled] = React.useState(false);
  React.useEffect(() => {
    if (!available) return;
    function shortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat) return;
      if (event.key === "Escape" && enabled) {
        // Let open menus and dialogs handle the same Escape and restore focus.
        setEnabled(false);
        return;
      }
      if ((event.key !== "i" && event.key !== "I") || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable],[role="textbox"],[role="combobox"]')) return;
      if (document.querySelector('[role="dialog"],[role="alertdialog"],[data-radix-popper-content-wrapper] :is([role="menu"],[role="listbox"])')) return;
      event.preventDefault();
      setEnabled((active) => !active);
    }
    window.addEventListener("keydown", shortcut, true);
    return () => window.removeEventListener("keydown", shortcut, true);
  }, [available, enabled]);
  return (
    <>
      <Tooltip content={available ? <span className="flex items-center gap-(--ds-space-2)">Inspect <Kbd>I</Kbd></span>
        : "Inspect is available in Alignment lab, Components, Patterns and Templates"}>
        <span className="inline-flex">
          <ToggleButton aria-label="Inspect" aria-keyshortcuts="I" size="small" iconOnly disabled={!available}
            pressed={enabled} onPressedChange={setEnabled}>
            <SquareMousePointer aria-hidden />
          </ToggleButton>
        </span>
      </Tooltip>
      {enabled && <InspectionOverlay key={view.tab + view.item + view.native + view.full} />}
    </>
  );
}

function PublishDialog() {
  const { theme, shareUrl, publishTheme, storageError } = useTheme();
  const saved = theme.published;
  function publish() {
    publishTheme({ url: shareUrl(), time: new Date().toLocaleString() });
  }
  const current = saved && saved.url === shareUrl();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="small" className="@max-sm/toolbar:w-(--ds-size-sm) @max-sm/toolbar:px-0!">
          <Upload aria-hidden /><span className="@max-sm/toolbar:sr-only">Publish</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader title="Publish theme" description={<>Save a snapshot of <strong className="wrap-anywhere">{theme.name}</strong> with its component settings. Edits stay in your draft until you publish again.</>} />
        <DialogBody className="grid gap-(--ds-space-3)">
          {saved && <div role="status" className="grid gap-(--ds-space-2)">
            <p className="flex items-center gap-(--ds-space-2) text-ui-sm"><Check className="size-(--ds-icon-size)" />{current ? "Published" : "Last published"} · {saved.time}</p>
            <CopyButton text={saved.url} label="Copy published link" variant="neutral" mode="raised" size="small" />
          </div>}
          <p className="text-body-sm text-fg-muted">The link includes your theme and component settings. Anyone opening it needs access to this studio address. Localhost links work on this device only.</p>
          {storageError && <Alert status="danger">Browser storage is unavailable. Export the theme to keep a copy.</Alert>}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button variant="neutral" mode="ghost" size="small">{current ? "Done" : "Cancel"}</Button></DialogClose>
          {!current && <Button size="small" disabled={storageError} onClick={publish}>{saved ? "Update snapshot" : "Publish locally"}</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function Toolbar({ view, navigate, togglePanel, panelVisible }: {
  view: View; navigate: Navigate; togglePanel: () => void; panelVisible: boolean;
}) {
  const { config, brandName, mark, update, reset, canRedo, canUndo, redo, undo } = useTheme();
  const dark = config.mode === "dark";
  const modeName = dark ? "Light" : "Dark";
  const inspectable = (view.tab === "Overview" && view.item === "Alignment lab") || view.tab === "Components" || view.tab === "Patterns" || view.tab === "Pages" || view.tab === "Templates";
  React.useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      // Synthetic keydown events may have no key, including events from SVG controls.
      if (e.key !== "z" && e.key !== "Z") return;
      if (e.defaultPrevented || e.isComposing || !(e.metaKey || e.ctrlKey) || e.altKey) return;
      if (e.target instanceof Element && e.target.closest('input,textarea,[contenteditable],[role="dialog"]')) return;
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [redo, undo]);
  return (
    <header className="@container/toolbar grid shrink-0 grid-cols-[1fr_auto] items-center gap-(--ds-space-2) px-(--ds-space-2) py-(--ds-space-3) max-sm:gap-x-(--ds-space-1) sm:px-(--ds-space-3) md:grid-cols-[1fr_auto_1fr] md:px-(--ds-space-4) lg:px-(--ds-space-2)">
      <div className="flex min-w-0 flex-wrap items-center gap-(--ds-space-1) sm:gap-(--ds-space-2) lg:flex-nowrap lg:max-xl:gap-(--ds-space-1)">
        <div className="@container/identity hidden min-w-0 max-w-(--ds-secondary-nav-max-width) flex-1 items-center gap-(--ds-space-2) lg:flex 2xl:contents">
          <Button variant="neutral" mode="ghost" size="small" layout="content" type="button" aria-label={brandName + " home"} tooltip={brandName} onClick={() => navigate("Brand", "General")}
            className="ml-(--ds-space-1) max-w-1/2">
            <WorkspaceMark><span className="relative size-(--ds-size-2xs)"><BrandImage src={mark} alt="" compact /></span></WorkspaceMark>
            <span className="truncate pr-(--ds-space-2) @max-3xs/identity:hidden">{brandName}</span>
          </Button>
          <ThemeManager className="max-w-(--ds-secondary-nav-max-width)" />
        </div>
        <Button size="small" iconOnly mode="ghost" variant="neutral" disabled={!canUndo} tooltip="Undo (⌘Z)" aria-label="Undo" onClick={undo}><Undo2 /></Button>
        <Button size="small" iconOnly mode="ghost" variant="neutral" disabled={!canRedo} tooltip="Redo (⇧⌘Z)" aria-label="Redo" onClick={redo}><Redo2 /></Button>
        <Dialog>
          <DialogTrigger asChild>
            <Button size="small" iconOnly mode="ghost" variant="neutral" aria-label="Reset theme" tooltip="Reset theme"><RotateCcw /></Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader title="Reset theme?" description="Restore theme defaults. Your branding, component settings and light or dark mode will stay the same." />
            <DialogFooter>
              <DialogClose asChild><Button variant="neutral" mode="raised">Cancel</Button></DialogClose>
              <DialogClose asChild><Button onClick={reset}>Reset theme</Button></DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Button size="small" iconOnly mode="ghost" variant="neutral" aria-label={modeName} tooltip={modeName + " mode"}
          onClick={() => update({ mode: dark ? "light" : "dark" })}>{dark ? <Sun /> : <Moon />}</Button>
        <InspectControl key={String(inspectable)} view={view} available={inspectable} />
      </div>
      <div className="col-span-full row-start-2 justify-self-center md:col-span-1 md:col-start-2 md:row-start-1">
        <ModeTabs view={view} navigate={navigate} />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-(--ds-space-1) sm:gap-(--ds-space-2) lg:@container/actions lg:pr-(--ds-space-2)">
        <Button size="small" variant="neutral" mode="ghost" iconOnly aria-label="Global settings" aria-expanded={panelVisible} aria-controls="studio-controls"
          tooltip="Toggle settings" onClick={togglePanel}>
          <PanelRight className="max-lg:hidden" /><SlidersHorizontal className="lg:hidden" />
        </Button>
        <PromptDialog>
          <Button size="small" variant="neutral" mode="ghost" aria-label="Connect AI" tooltip="Connect AI" className="max-lg:w-(--ds-size-sm) max-lg:px-0! @max-sm/actions:w-(--ds-size-sm) @max-sm/actions:px-0!">
            <Sparkles /><span className="max-lg:sr-only @max-sm/actions:sr-only">Connect AI</span>
          </Button>
        </PromptDialog>
        <PublishDialog />
      </div>
    </header>
  );
}
