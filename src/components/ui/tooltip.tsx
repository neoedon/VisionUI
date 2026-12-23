"use client";

import * as React from "react";
import { Tooltip as TooltipPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { useComponentClass, useLayerPlacement } from "./component-defaults";

const TooltipProvider = TooltipPrimitive.Provider;

function TooltipTrigger(props: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({ className, children, container, ...props }: React.ComponentProps<typeof TooltipPrimitive.Content> & {
  container?: React.ComponentProps<typeof TooltipPrimitive.Portal>["container"];
}) {
  const defaults = useComponentClass("Tooltip");
  const placement = useLayerPlacement("Tooltip");
  return (
    <TooltipPrimitive.Portal container={container}>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        {...placement}
        className={cn(
          "z-50 max-w-(--radix-tooltip-content-available-width) animate-in rounded-md wrap-anywhere bg-inverse px-2 py-1 text-body-xs text-fg-inverse shadow-md",
          className,
          defaults,
        )}
        {...props}
      >
        {children}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

type ShorthandProps = {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  className?: string;
};

/**
 * VisionUI shorthand: `<Tooltip content="Save">{trigger}</Tooltip>` (needs a TooltipProvider above).
 * Stock shadcn composition: `<Tooltip><TooltipTrigger/><TooltipContent/></Tooltip>` (provides its own provider).
 */
function Tooltip(props: ShorthandProps | React.ComponentProps<typeof TooltipPrimitive.Root>) {
  if ("content" in props) {
    const { children, content, side = "top", className } = props;
    return (
      <TooltipPrimitive.Root delayDuration={150}>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipContent side={side} className={className}>
          {content}
        </TooltipContent>
      </TooltipPrimitive.Root>
    );
  }
  return (
    <TooltipPrimitive.Provider delayDuration={150}>
      <TooltipPrimitive.Root data-slot="tooltip" {...props} />
    </TooltipPrimitive.Provider>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
