"use client";

import * as React from "react";
import { HoverCard as Hover, Toast as Notice } from "radix-ui";
import { ChevronDown, CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { cn, focus } from "@/lib/utils";
import { useControlState } from "@/lib/control-state";
import { Button, CloseButton } from "./button";
import { useComponentClass, useLayerPlacement } from "./component-defaults";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTrigger } from "./dialog";
import { FieldError } from "./form";
import { Spinner } from "./loading";
import { Surface } from "./surface";

type OpenProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void };
type PanelProps = React.PropsWithChildren<
  OpenProps & {
    title: string;
    description?: string;
    trigger: React.ReactElement;
    footer?: React.ReactNode;
  }
>;
type Side = "left" | "right" | "top" | "bottom";

function AlertDialog({
  trigger,
  title,
  description,
  children,
  confirm = "Confirm",
  cancel = "Cancel",
  destructive,
  onConfirm,
  open,
  defaultOpen = false,
  onOpenChange,
}: Omit<PanelProps, "footer"> & {
  confirm?: string;
  cancel?: string;
  destructive?: boolean;
  onConfirm: () => void | Promise<void>;
}) {
  const defaults = useComponentClass("Alert dialog");
  const [visible, show] = useControlState(open, defaultOpen, onOpenChange);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const back = React.useRef<HTMLButtonElement>(null);
  async function accept() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      show(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      open={visible}
      onOpenChange={(next) => {
        if (!busy) {
          setError("");
          show(next);
        }
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        role="alertdialog"
        showClose={false}
        onInteractOutside={(e) => e.preventDefault()}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          back.current?.focus();
        }}
        className="max-h-dvh overflow-y-auto"
      >
        <DialogHeader title={title} description={description} />
        {(children || error) && (
          <DialogBody>
            {children}
            <FieldError>{error}</FieldError>
          </DialogBody>
        )}
        <DialogFooter className={cn("flex-wrap", defaults)}>
          <DialogClose asChild>
            <Button type="button" disabled={busy} ref={back} variant="neutral" mode="outline">
              {cancel}
            </Button>
          </DialogClose>
          <Button type="button" disabled={busy} variant={destructive ? "danger" : "primary"} onClick={accept}>
            {busy && <Spinner size="small" />}
            {confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const edges = {
  left: "inset-y-0 left-0 right-(--ds-space-8) ml-0 h-dvh max-w-md",
  right: "inset-y-0 right-0 left-(--ds-space-8) mr-0 h-dvh max-w-md",
  top: "inset-x-0 top-0 w-full max-w-none",
  bottom: "inset-x-0 top-auto bottom-0 w-full max-w-none",
};

function Sheet({
  trigger,
  title,
  description,
  children,
  footer,
  side = "right",
  ...props
}: PanelProps & { side?: Side }) {
  const defaults = useComponentClass("Sheet");
  return (
    <Dialog {...props}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent docked className={cn("flex max-h-dvh translate-y-0 flex-col", edges[side])}>
        <DialogHeader title={title} description={description} />
        <DialogBody
          className={cn("grid min-h-0 content-start gap-(--ds-space-3) overflow-y-auto overscroll-contain", defaults)}
        >
          {children}
        </DialogBody>
        {footer && <DialogFooter className="flex-wrap">{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
}

function Drawer({ side = "right", children, ...props }: PanelProps & { side?: "left" | "right" }) {
  const defaults = useComponentClass("Drawer");
  return (
    <Sheet {...props} side={side}>
      <div data-slot="drawer" className={cn("grid min-w-0 gap-(--ds-space-3)", defaults)}>
        {children}
      </div>
    </Sheet>
  );
}

function BottomSheet({ children, open, defaultOpen = false, onOpenChange, ...props }: PanelProps) {
  const defaults = useComponentClass("Bottom sheet");
  const [visible, show] = useControlState(open, defaultOpen, onOpenChange);
  const start = React.useRef(0);
  return (
    <Sheet {...props} side="bottom" open={visible} onOpenChange={show}>
      <div data-slot="bottom-sheet" className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
        <Button
          type="button"
          variant="neutral"
          mode="ghost"
          size="small"
          aria-label="Dismiss sheet"
          className="touch-none"
          onClick={() => show(false)}
          onPointerDown={(e) => {
            start.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            if (e.clientY - start.current > e.currentTarget.clientHeight) show(false);
          }}
        >
          <ChevronDown />
        </Button>
        {children}
      </div>
    </Sheet>
  );
}

function HoverCard({
  trigger,
  children,
  side = "top",
  openDelay,
  closeDelay,
  disabled,
  arrow,
  ...props
}: React.PropsWithChildren<
  OpenProps & {
    trigger: React.ReactElement;
    side?: Side;
    openDelay?: number;
    closeDelay?: number;
    disabled?: boolean;
    arrow?: boolean;
  }
>) {
  const defaults = useComponentClass("Hover card");
  const placement = useLayerPlacement("Hover card");
  if (disabled) return trigger;
  return (
    <Hover.Root {...props} openDelay={openDelay} closeDelay={closeDelay}>
      <Hover.Trigger asChild>{trigger}</Hover.Trigger>
      <Hover.Portal>
        <Hover.Content side={side} {...placement} asChild>
          <Surface
            tone="floating"
            data-slot="hover-card"
            className={cn(
              "z-50 max-h-(--radix-hover-card-content-available-height) w-64 max-w-(--radix-hover-card-content-available-width) shadow-menu",
              defaults,
            )}
          >
            <div className="grid min-h-0 gap-[inherit] overflow-auto">{children}</div>
            {arrow && <Hover.Arrow className="fill-floating" />}
          </Surface>
        </Hover.Content>
      </Hover.Portal>
    </Hover.Root>
  );
}

const toastIcons = {
  success: [CircleCheck, "text-success-fg"],
  danger: [CircleAlert, "text-danger-fg"],
  warning: [TriangleAlert, "text-warning-fg"],
  info: [Info, "text-info-fg"],
} as const;

type ToastContent = {
  title: string;
  description?: string;
  duration?: number;
  action?: { label: string; onClick: () => void };
};
type ToastMessage = ToastContent & { status?: keyof typeof toastIcons | "loading" };
type ToastProps = OpenProps & ToastMessage & { compact?: boolean };

function Toast({
  title, description, action, duration, status, compact, open, defaultOpen = true, onOpenChange,
  onExited, onEscapeKeyDown,
}: ToastProps & { onExited?: () => void; onEscapeKeyDown?: (event: KeyboardEvent) => void }) {
  const defaults = useComponentClass("Toast");
  const [visible, show] = useControlState(open, defaultOpen, onOpenChange);
  const root = React.useRef<HTMLLIElement>(null);
  React.useEffect(() => {
    if (visible || !onExited) return;
    // The viewport can hide older cards, and reduced motion skips the exit.
    // Wait only for this card's animation, never a child spinner or a timer.
    const exit = root.current?.getAnimations().find((a) => a instanceof CSSAnimation);
    if (!exit) return onExited();
    let active = true;
    const done = () => { if (active) onExited(); };
    exit.finished.then(done, done);
    return () => { active = false; };
  }, [visible, onExited]);
  const [Icon, color] = status && status !== "loading" ? toastIcons[status] : [];
  return (
    <Notice.Root
      ref={root}
      open={visible}
      onOpenChange={show}
      onEscapeKeyDown={onEscapeKeyDown}
      inert={!visible}
      data-slot="toast"
      data-status={status}
      duration={status === "loading" ? Infinity : duration}
      type={status === "danger" ? "foreground" : "background"}
      className={cn(
        "pointer-events-auto grid min-w-0 grid-rows-[minmax(0,1fr)] data-[state=closed]:pointer-events-none",
        "motion-safe:data-[state=open]:animate-in motion-safe:data-[state=closed]:animate-menu-fade-out motion-reduce:transition-none",
        "data-[swipe-direction=right]:touch-pan-y! data-[swipe-direction=left]:touch-pan-y!",
        compact ? "rounded-lg" : "rounded-xl",
        focus,
      )}
    >
      <Surface
        data-slot="toast-surface"
        tone="floating"
        className={cn(
          "flex flex-col gap-(--ds-space-2) p-(--ds-space-3) shadow-menu",
          compact && "rounded-lg",
          defaults,
        )}
      >
        <div data-slot="toast-content" className="flex shrink-0 items-center gap-[inherit]">
          {status && (
            <span key={status} aria-hidden className="inline-flex shrink-0 motion-safe:animate-in">
              {Icon ? (
                <Icon className={cn("size-(--ds-icon-size) [stroke-width:var(--ds-icon-stroke)]", color)} />
              ) : (
                <Spinner label="" size="small" />
              )}
            </span>
          )}
          {/* Radix announces the initial content. This live region also covers in-place task updates. */}
          <div aria-live="polite" aria-atomic="true" className="grid min-w-0 flex-1 gap-(--ds-space-1) wrap-anywhere">
            <Notice.Title className="text-ui-sm">{title}</Notice.Title>
            {description && <Notice.Description className="text-body-sm text-fg-muted">{description}</Notice.Description>}
          </div>
          {action && (
            <Notice.Action altText={action.label} asChild>
              <Button
                type="button"
                size="xsmall"
                variant="neutral"
                mode="outline"
                onClick={action.onClick}
                className="h-auto min-w-0 shrink wrap-anywhere whitespace-normal"
              >
                {action.label}
              </Button>
            </Notice.Action>
          )}
          {!compact && (
            <Notice.Close asChild>
              <CloseButton aria-label="Dismiss notification" size="xxsmall" />
            </Notice.Close>
          )}
        </div>
      </Surface>
    </Notice.Root>
  );
}

type ToastOutcome<T> = string | ((value: T) => ToastContent);
type ToastTask<T> = { loading: string; success: ToastOutcome<T>; error: ToastOutcome<unknown> };
type Entry = { id: number; message: ToastMessage; closing?: boolean };

/** Each task owns one entry. Compact, anchored feedback uses a single slot. */
function useToast({ compact = false }: { compact?: boolean } = {}) {
  const serial = React.useRef(0);
  const [entries, set] = React.useState<Entry[]>([]);
  const show = React.useCallback((message: ToastMessage) => {
    const entry = { id: ++serial.current, message };
    set((prev) => compact ? [entry] : [...prev, entry]);
    return entry.id;
  }, [compact]);
  const dismiss = React.useCallback((id?: number) => {
    set((prev) => prev.map((entry) => id === undefined || entry.id === id ? { ...entry, closing: true } : entry));
  }, []);

  async function promise<T>(task: Promise<T> | (() => Promise<T>), messages: ToastTask<T>) {
    const id = show({ status: "loading", title: messages.loading });
    function finish(status: "success" | "danger", result: string | ToastContent) {
      const content = typeof result === "string" ? { title: result } : result;
      set((prev) => prev.map((entry) => entry.id === id && !entry.closing ? { id, message: { ...content, status } } : entry));
    }
    let value: T;
    try {
      value = await (typeof task === "function" ? task() : task);
    } catch (error) {
      finish("danger", typeof messages.error === "function" ? messages.error(error) : messages.error);
      throw error;
    }
    finish("success", typeof messages.success === "function" ? messages.success(value) : messages.success);
    return value;
  }

  // Radix keeps the exiting layer on top until its animation finishes.
  // A second Escape outside the list should reach the next live card.
  function escapeDuringExit(event: KeyboardEvent) {
    if (event.target instanceof Element && event.target.closest('[data-slot="toast"]')) return;
    const next = entries.findLast((entry) => !entry.closing);
    if (next) {
      event.preventDefault();
      dismiss(next.id);
    }
  }
  const toast = entries.map(({ id, message, closing }) => (
    <Toast key={id} {...message} compact={compact} open={!closing}
      onOpenChange={(open) => {
        if (!open) dismiss(id);
      }}
      onEscapeKeyDown={closing ? escapeDuringExit : undefined}
      onExited={() => set((prev) => prev.filter((entry) => entry.id !== id))}
    />
  ));
  return { toast, show, dismiss, promise };
}

function movingRows(list: HTMLOListElement) {
  return list.getAnimations({ subtree: true }).filter(
    (a) => a instanceof CSSTransition && a.transitionProperty === "grid-template-rows",
  );
}

function ToastProvider({
  children,
  anchored,
  ...props
}: React.ComponentProps<typeof Notice.Provider> & { anchored?: boolean }) {
  const viewport = React.useRef<HTMLOListElement>(null);
  const [above, placeAbove] = React.useState(false);
  const [expanded, expand] = React.useState(false);
  React.useLayoutEffect(() => {
    if (anchored) return;
    const list = viewport.current!;
    // Let whole cards overlap. Only a taller message could stick out past
    // the front card, so only that case needs an overflow boundary.
    let contents: HTMLElement[] = [];
    const resize = new ResizeObserver(() => {
      const front = contents.at(-1);
      if (!front) return;
      const height = front.offsetHeight;
      const taller = contents.map((node) => node.offsetHeight > height);
      contents.forEach((node, i) => node.closest('[data-slot="toast"]')?.toggleAttribute("data-tall", taller[i]));
    });
    function watch() {
      resize.disconnect();
      contents = Array.from(list.querySelectorAll('[data-slot="toast-content"]'));
      contents.forEach((node) => resize.observe(node));
    }
    const children = new MutationObserver(watch);
    children.observe(list, { childList: true });
    watch();
    return () => {
      children.disconnect();
      resize.disconnect();
    };
  }, [anchored]);
  React.useLayoutEffect(() => {
    if (anchored || !expanded) return;
    const list = viewport.current!;
    // When opening a long list, keep the newest card in view even after the
    // viewport reaches its height limit. Manual scrolling takes over immediately.
    const pin = () => { list.scrollTop = above ? -list.scrollHeight : list.scrollHeight; };
    pin();
    const rows = movingRows(list);
    if (!rows.length) return;
    const resize = new ResizeObserver(pin);
    const controller = new AbortController();
    const stop = () => {
      resize.disconnect();
      controller.abort();
    };
    for (const event of ["wheel", "pointerdown", "keydown"]) {
      list.addEventListener(event, stop, { signal: controller.signal });
    }
    for (const child of list.children) resize.observe(child);
    Promise.allSettled(rows.map((a) => a.finished)).then(stop);
    return stop;
  }, [expanded, anchored, above]);
  React.useLayoutEffect(() => {
    if (anchored || expanded) return;
    const list = viewport.current!;
    function avoidTrigger() {
      const trigger = document.activeElement;
      if (!list.childElementCount) return placeAbove(false);
      if (!trigger || trigger === document.body || list.contains(trigger)) return;
      const { left, right, height } = list.getBoundingClientRect();
      const box = trigger.getBoundingClientRect();
      placeAbove(box.left < right && box.right > left && box.bottom > window.innerHeight - height && box.top >= height);
    }
    const observer = new ResizeObserver(avoidTrigger);
    // Only the folded footprint determines the edge. A partially open stack
    // can temporarily cover the trigger as it passes over it.
    let disposed = false;
    function observe() {
      if (disposed) return;
      for (const item of list.children) item.removeAttribute("data-folding");
      observer.observe(list);
      window.addEventListener("resize", avoidTrigger);
      document.addEventListener("focusin", avoidTrigger);
    }
    const rows = movingRows(list);
    if (rows.length) Promise.allSettled(rows.map((a) => a.finished)).then(observe);
    else observe();
    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener("resize", avoidTrigger);
      document.removeEventListener("focusin", avoidTrigger);
    };
  }, [anchored, expanded]);

  React.useEffect(() => {
    const list = viewport.current!;
    let origin: HTMLElement | null = null;
    let hovering = false;
    function sync() {
      const active = hovering || list.contains(document.activeElement);
      if (!active && list.dataset.expanded === "true") {
        // Capture just the rows that were spread out. A notification arriving
        // during the fold must not push the stack up by a whole card.
        for (const item of list.children) item.toggleAttribute("data-folding", item !== list.lastElementChild);
      }
      expand(active);
    }
    function enter(event: PointerEvent) {
      hovering = event.pointerType === "mouse" || event.pointerType === "pen";
      sync();
    }
    function leave() {
      hovering = false;
      sync();
    }
    function blur() {
      queueMicrotask(sync);
    }
    // Listen on the DOM parent because the notification elements are portalled.
    function focusChange(event: FocusEvent) {
      sync();
      const from = event.relatedTarget;
      const inside = from instanceof Node && list.contains(from);
      if (!inside) origin = from instanceof HTMLElement ? from : null;
      if (event.target !== list) return;
      // F8 lands on the list. Radix returns here from a closing toast as well.
      const target = inside ? origin : Array.from(list.querySelectorAll<HTMLElement>('[data-slot="toast"][data-state="open"]')).at(-1);
      queueMicrotask(() => {
        if (document.activeElement !== list) return;
        if (target?.isConnected) target.focus({ preventScroll: true });
        else list.blur();
      });
    }
    list.addEventListener("pointerenter", enter);
    list.addEventListener("pointerleave", leave);
    list.addEventListener("focusin", focusChange);
    list.addEventListener("focusout", blur);
    return () => {
      list.removeEventListener("pointerenter", enter);
      list.removeEventListener("pointerleave", leave);
      list.removeEventListener("focusin", focusChange);
      list.removeEventListener("focusout", blur);
    };
  }, [anchored]);

  return (
    <Notice.Provider {...props}>
      {children}
      {anchored ? (
        <div data-slot="toast-anchor" className="relative z-50">
          <Notice.Viewport ref={viewport} className="pointer-events-none absolute inset-x-0 top-full flex justify-center p-(--ds-space-3) outline-none empty:hidden" />
        </div>
      ) : (
        <Notice.Viewport
          ref={viewport}
          data-slot="toast-stack"
          data-expanded={expanded}
          data-edge={above ? "top" : "bottom"}
          className={cn(
            "fixed inset-x-0 z-50 mx-auto flex max-h-dvh w-full max-w-sm overflow-y-auto overscroll-contain p-(--ds-space-4) outline-none empty:hidden",
            above ? "top-0 flex-col-reverse" : "bottom-0 flex-col",
            // Keep fading text behind the next surface as the cards overlap.
            "[&>*]:isolate [&>*]:shrink-0 motion-safe:[&>*]:duration-(--ds-duration-normal) motion-safe:[&>*]:ease-out",
            "motion-safe:[&>*]:transition-[grid-template-rows,margin,opacity,visibility]",
            "[&>[data-tall]>*]:overflow-clip [&>[data-tall]>*]:min-h-0",
            "[&>[data-tall]>*]:box-content [&>[data-tall]>*]:h-full [&>[data-tall]>*]:max-h-max",
            "motion-safe:[&>:not(:last-child)>*>*]:transition-[opacity,visibility] motion-safe:[&>:not(:last-child)>*>*]:duration-(--ds-duration-normal)",
            expanded ? "motion-safe:[&>:not(:last-child)>*>*]:ease-linear" : "motion-safe:[&>:not(:last-child)>*>*]:ease-out",
            "motion-reduce:[&>:not(:last-child)>*>*]:transition-none",
            above
              ? "[&>*]:content-end [&>*]:items-end [&>*>*]:justify-end [&>[data-state=open]~[data-state=open]]:mb-(--ds-space-2) starting:[&>*]:mb-0!"
              : "[&>*]:items-start [&>[data-state=open]~[data-state=open]]:mt-(--ds-space-2) starting:[&>*]:mt-0!",
            // A closing row gives up its space while the surface fades in place.
            "motion-safe:[&:has(>[data-state=closed])>*]:duration-(--ds-duration-exit)",
            expanded ? [
              "[&>[data-state=closed]:not(:only-child)]:grid-rows-[minmax(0,0fr)]",
              "[&>[data-state=closed]>[data-slot=toast-surface]]:h-auto",
              above ? "[&>[data-state=closed]]:content-start [&>[data-state=closed]]:items-start" : "[&>[data-state=closed]]:content-end [&>[data-state=closed]]:items-end",
            ] : [
              "motion-safe:[&>[data-folding]]:ease-in-out",
              "motion-safe:[&:not(:has(>[data-state=closed]))>:not([data-folding])]:transition-[margin,opacity,visibility]",
              "[&>:not(:last-child)]:grid-rows-[minmax(0,0fr)] [&>:not(:last-child)>*>*]:invisible [&>:not(:last-child)>*>*]:opacity-0",
              "[&>:nth-last-child(2_of_[data-state=open])]:mx-(--ds-space-2) [&>:nth-last-child(3_of_[data-state=open])]:mx-(--ds-space-4)",
              "[&>:nth-last-child(n+4)]:invisible [&>:nth-last-child(n+4)]:opacity-0 [&>:nth-last-child(n+3)]:my-0!",
              // Reveal the next live message underneath the outgoing one.
              "[&>:nth-last-child(1_of_[data-state=open])]:grid-rows-[minmax(0,1fr)]",
              "[&>:nth-last-child(1_of_[data-state=open])>*>*]:visible [&>:nth-last-child(1_of_[data-state=open])>*>*]:opacity-100",
              "[&>[data-state=open]~[data-state=closed]:last-child]:grid-rows-[minmax(0,0fr)]",
              above ? "[&>:last-child[data-state=closed]]:content-start [&>:last-child[data-state=closed]]:items-start" : "[&>:last-child[data-state=closed]]:content-end [&>:last-child[data-state=closed]]:items-end",
            ],
          )}
        />
      )}
    </Notice.Provider>
  );
}

export { AlertDialog, Sheet, Drawer, BottomSheet, HoverCard, ToastProvider, Toast, useToast };
export type { PanelProps, ToastProps };
