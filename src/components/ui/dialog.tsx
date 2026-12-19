"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Button, CloseButton } from "@/components/ui/button";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

const DialogPortal = DialogPrimitive.Portal;

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn("fixed inset-0 z-50 bg-overlay backdrop-blur-(--ds-material-blur) data-[state=open]:animate-[ds-fade_var(--ds-duration-normal)_ease-out]", className)}
      {...props}
    />
  );
}

function DialogContent({
  className,
  children,
  showClose,
  showCloseButton,
  scrollable,
  docked,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { showClose?: boolean; showCloseButton?: boolean; scrollable?: boolean; docked?: boolean }) {
  const defaults = useComponentClass("Dialog");
  const frame = useComponentClass("Dialog frame");
  const closable = showClose ?? showCloseButton ?? true;
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 inset-x-(--ds-space-4) z-50 mx-auto max-w-(--ds-dialog-max-width-md) -translate-y-1/2 overflow-hidden",
          "rounded-3xl bg-floating outline-none data-[state=open]:animate-in",
          "[&>:not([data-slot])]:px-5 [&>:not([data-slot])]:pb-5",
          scrollable && "flex max-h-dvh flex-col [&>[data-slot=dialog-header]]:shrink-0 [&>[data-slot=dialog-body]]:grid [&>[data-slot=dialog-body]]:min-h-0 [&>[data-slot=dialog-body]]:grid-cols-1 [&>[data-slot=dialog-body]]:gap-(--ds-space-3) [&>[data-slot=dialog-body]]:overflow-auto",
          className,
          !docked && frame,
          defaults,
        )}
        {...props}
      >
        {children}
        {closable && (
          <DialogPrimitive.Close asChild>
            <CloseButton data-slot="dialog-close" size="xxsmall" className="absolute top-4 right-4" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn("text-ui-md text-fg", className)} {...props} />;
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description data-slot="dialog-description" className={cn("text-body-sm text-fg-muted", className)} {...props} />;
}

function DialogHeader({ className, icon, title, description, children, ...props }: Omit<React.ComponentProps<"div">, "title"> & {
  icon?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
}) {
  if (title === undefined && icon === undefined && description === undefined) {
    return (
      <div data-slot="dialog-header" className={cn("flex flex-col gap-(--ds-space-2) p-5 pr-12", className)} {...props}>
        {children}
      </div>
    );
  }
  return (
    <div data-slot="dialog-header" className={cn("flex items-start gap-4 p-5 pr-12", className)} {...props}>
      {icon && (
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full text-fg-muted ring-1 ring-inset ring-line [&_svg]:size-5">
          {icon}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-(--ds-space-2)">
        <DialogTitle>{title}</DialogTitle>
        {description ? (
          <DialogDescription>{description}</DialogDescription>
        ) : (
          <DialogDescription className="sr-only">{title}</DialogDescription>
        )}
        {children}
      </div>
    </div>
  );
}

function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-body" className={cn("border-t border-line p-5", className)} {...props} />;
}

function DialogFooter({ className, showCloseButton = false, children, ...props }: React.ComponentProps<"div"> & { showCloseButton?: boolean }) {
  return (
    <div data-slot="dialog-footer" className={cn("flex items-center justify-end gap-3 border-t border-line px-5 py-4", className)} {...props}>
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="outline">Close</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  );
}

export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
};
