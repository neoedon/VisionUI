"use client";

import * as React from "react";
import { RadioGroup as RadioPrimitive } from "radix-ui";
import { cn, focus } from "@/lib/utils";
import { RadioIndicator } from "./radio";
import { useComponentClass } from "./component-defaults";

/** A single-choice group of tiles. Selection stays visible even at zero field stroke. */
function TileGroup({ className, columns, ...props }: React.ComponentProps<typeof RadioPrimitive.Root> & { columns?: "pair" | "comparison" }) {
  const defaults = useComponentClass("Tile group");
  return <RadioPrimitive.Root data-slot="tile-group" className={cn("grid gap-2", columns === "pair" && "grid-cols-2", columns === "comparison" && "@md/stage:grid-cols-3", className, defaults)} {...props} />;
}

function Tile({ className, layout, children, ...props }: React.ComponentProps<typeof RadioPrimitive.Item> & {
  layout?: "compact" | "row" | "choice";
}) {
  return (
    <RadioPrimitive.Item
      data-slot="tile"
      className={cn(
        "flex min-w-0 flex-col items-center justify-center gap-(--ds-space-2) rounded-parent-lg p-(--ds-space-2) text-ui-xs text-fg-muted",
        layout === "compact" && "gap-(--ds-space-1) p-(--ds-space-1)",
        layout === "choice" && "flex-row justify-start gap-(--ds-space-3) p-(--ds-space-4) text-left",
        layout === "row" && "flex-row flex-wrap justify-between p-(--ds-space-3) text-ui-sm",
        "ring-(length:--ds-stroke) ring-inset ring-line transition duration-(--ds-duration-normal) ease-out",
        focus,
        "hover:ring-line-strong hover:text-fg",
        "data-[state=checked]:bg-selected data-[state=checked]:text-fg data-[state=checked]:[&_.text-fg-muted]:text-fg data-[state=checked]:ring-line-strong",
        "disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {layout === "choice" && <RadioIndicator />}
      {children}
    </RadioPrimitive.Item>
  );
}

export { TileGroup, Tile };
