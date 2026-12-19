"use client";

import * as React from "react";
import { HoverCard as Hover, Toast as Notice } from "radix-ui";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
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

type ToastProps = OpenProps & {
  title: string;
  description?: string;
  duration?: number;
  action?: { label: string; onClick: () => void };
};
function Toast({ title, description, action, duration, compact, ...props }: ToastProps & {compact?: boolean}) {
  const defaults = useComponentClass("Toast");
  if (compact) return (
    <Notice.Root {...props} data-slot="toast" duration={duration} className={cn("min-w-0 rounded-lg bg-floating p-(--ds-space-3) text-ui-sm text-fg shadow-menu",defaults)}>
      <Notice.Title>{title}</Notice.Title>
    </Notice.Root>
  );
  return (
    <Notice.Root {...props} duration={duration} asChild>
      <Surface data-slot="toast" tone="floating" className={cn("pointer-events-auto shadow-menu", defaults)}>
        <div className="flex min-w-0 items-start justify-between gap-(--ds-space-2)">
          <Notice.Title className="min-w-0 text-ui-sm wrap-anywhere">{title}</Notice.Title>
          <Notice.Close asChild>
            <CloseButton aria-label="Dismiss notification" size="xxsmall" />
          </Notice.Close>
        </div>
        {description && (
          <Notice.Description className="text-body-sm text-fg-muted wrap-anywhere">{description}</Notice.Description>
        )}
        {action && (
          <Notice.Action altText={action.label} asChild>
            <Button type="button" size="small" variant="neutral" mode="outline" onClick={action.onClick}>
              {action.label}
            </Button>
          </Notice.Action>
        )}
      </Surface>
    </Notice.Root>
  );
}

function ToastProvider({ children, anchored, ...props }: React.ComponentProps<typeof Notice.Provider> & {anchored?:boolean}) {
  return (
    <Notice.Provider {...props}>
      {children}
      {anchored ? (
        <div data-slot="toast-anchor" className="relative z-50">
          <Notice.Viewport className="pointer-events-none absolute inset-x-0 top-full flex justify-center p-(--ds-space-3) outline-none empty:hidden" />
        </div>
      ) : (
        <Notice.Viewport className="pointer-events-none fixed right-0 bottom-0 z-50 grid max-h-dvh w-full max-w-sm gap-(--ds-space-2) overflow-y-auto p-(--ds-space-4) outline-none empty:hidden" />
      )}
    </Notice.Provider>
  );
}

export { AlertDialog, Sheet, Drawer, BottomSheet, HoverCard, ToastProvider, Toast };
export type { PanelProps, ToastProps };
