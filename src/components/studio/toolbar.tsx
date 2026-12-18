"use client";

import * as React from "react";
import { Alert } from "@/components/ui/alert";
import { BrandImage } from "./brand-image";
import { Check, Moon, PanelRight, Redo2, RotateCcw, SlidersHorizontal, Sparkles, Sun, Undo2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTrigger } from "@/components/ui/dialog";
import { CopyButton } from "./copy-button";
import { ModeTabs, WorkspaceMark, type Navigate, type View } from "./navigation";
import { PromptDialog } from "./prompt-dialog";
import { ThemeManager } from "./theme-manager";
import { useTheme } from "./theme-provider";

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
        <Button size="small" className="@max-xs/toolbar:w-(--ds-size-sm) @max-xs/toolbar:px-0!">
          <Upload aria-hidden /><span className="@max-xs/toolbar:sr-only">Publish</span>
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
