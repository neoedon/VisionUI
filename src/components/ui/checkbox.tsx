"use client";

import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { cn, focus } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  const defaults = useComponentClass("Checkbox");
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer grid size-4 shrink-0 grid-cols-1 grid-rows-1 place-items-center p-(--ds-space-1) rounded-xs bg-surface shadow-xs",
        "ring-1 ring-inset ring-line-strong transition duration-(--ds-duration-normal) ease-out",
        focus,
        "hover:ring-line-focus/40",
        "data-[state=checked]:bg-primary-action data-[state=checked]:ring-primary-action data-[state=checked]:hover:bg-primary-hover",
        "data-[state=indeterminate]:bg-primary-action data-[state=indeterminate]:ring-primary-action",
        "disabled:pointer-events-none disabled:bg-track disabled:shadow-none disabled:ring-transparent",
        className,
        defaults,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="grid size-full place-items-center text-primary-foreground [&>svg]:size-full!">
        {props.checked === "indeterminate" ? (
          <svg viewBox="0 0 10 2" fill="none"><path d="M1 1h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        ) : (
          <svg viewBox="0 0 10 8" fill="none"><path d="M1 4.2 3.6 6.8 9 1.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
