"use client";

import * as React from "react";
import { Popover as Layer } from "radix-ui";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { useComponentClass, useLayerPlacement } from "./component-defaults";

const Popover = Layer.Root;
const PopoverAnchor = Layer.Anchor;
function PopoverTrigger({ asChild, children, ...props }: React.ComponentProps<typeof Layer.Trigger>) {
  return (
    <Layer.Trigger asChild {...props}>
      {asChild ? (
        children
      ) : (
        <Button type="button" variant="neutral" mode="outline">
          {children}
        </Button>
      )}
    </Layer.Trigger>
  );
}

function PopoverClose({ asChild, children, ...props }: React.ComponentProps<typeof Layer.Close>) {
  return (
    <Layer.Close asChild {...props}>
      {asChild ? (
        children
      ) : (
        <Button type="button" variant="neutral" mode="ghost">
          {children}
        </Button>
      )}
    </Layer.Close>
  );
}

function PopoverContent({
  children,
  className,
  align = "start",
  ...props
}: React.ComponentProps<typeof Layer.Content>) {
  const defaults = useComponentClass("Popover");
  const placement = useLayerPlacement("Popover");
  return (
    <Layer.Portal>
      <Layer.Content
        data-slot="popover"
        align={align}
        {...placement}
        className={cn(
          "z-50 grid max-h-(--radix-popover-content-available-height) max-w-(--radix-popover-content-available-width) gap-(--ds-space-3) overflow-auto rounded-xl bg-floating p-(--ds-space-3) text-body-sm text-fg shadow-menu outline-none",
          className,
          defaults,
        )}
        {...props}
      >
        {children}
      </Layer.Content>
    </Layer.Portal>
  );
}

export { Popover, PopoverAnchor, PopoverTrigger, PopoverContent, PopoverClose };
