"use client";

import * as React from "react";
import { RadioGroup as RadioPrimitive } from "radix-ui";
import { cn, focus } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioPrimitive.Root>) {
  const defaults = useComponentClass("Radio group");
  return <RadioPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className, defaults)} {...props} />;
}

/** Tiles supply the radio interaction themselves. Share the same non-interactive mark. */
function RadioIndicator() {
  return (
    <RadioPrimitive.Indicator forceMount aria-hidden className={cn(
      "grid size-4 shrink-0 place-items-center rounded-full bg-surface shadow-xs",
      "ring-1 ring-inset ring-line-strong transition duration-(--ds-duration-normal) ease-out",
      "data-[state=checked]:bg-primary-action data-[state=checked]:ring-primary-action",
      "data-disabled:bg-track data-disabled:shadow-none data-disabled:ring-transparent",
      "data-[state=unchecked]:[&>span]:invisible",
    )}>
      <span className="size-2 rounded-full bg-primary-foreground" />
    </RadioPrimitive.Indicator>
  );
}

function RadioItem({ className, ...props }: React.ComponentProps<typeof RadioPrimitive.Item>) {
  return (
    <RadioPrimitive.Item
      data-slot="radio"
      className={cn("peer inline-flex shrink-0 rounded-full disabled:pointer-events-none", focus, className)}
      {...props}
    >
      <RadioIndicator />
    </RadioPrimitive.Item>
  );
}

const RadioGroupItem = RadioItem;

export { RadioGroup, RadioItem, RadioGroupItem, RadioIndicator };
