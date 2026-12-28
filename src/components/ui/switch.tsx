"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";
import { clippedBorder, cn, focus } from "@/lib/utils";
import { useComponentClass, useComponentPreset } from "./component-defaults";

function Switch({ className, size = "default", ...props }: React.ComponentProps<typeof SwitchPrimitive.Root> & { size?: "default" | "sm" }) {
  const defaults = useComponentClass("Switch");
  const square = useComponentPreset() === "astryx:y2k";
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "group/switch peer inline-flex h-6 w-10 shrink-0 items-stretch rounded-full bg-track p-1",
        square && "rounded-parent-sm",
        clippedBorder, "border-none forced-colors:border-solid forced-colors:border-line",
        "motion-safe:enabled:transition-colors motion-safe:enabled:duration-(--ds-duration-normal) ease-out",
        focus,
        "hover:bg-track-strong",
        "data-[state=checked]:bg-switch-on data-[state=checked]:hover:bg-switch-on-hover",
        "disabled:pointer-events-none disabled:bg-subtle disabled:ring-1 disabled:ring-inset disabled:ring-line",
        // Empty flex spacers move the two edges independently. The leading edge
        // travels first and the trailing edge catches up without moving the track.
        "motion-safe:enabled:before:transition-[margin] motion-safe:enabled:after:transition-[margin]",
        "motion-safe:enabled:before:duration-(--ds-duration-normal) motion-safe:enabled:after:duration-(--ds-duration-normal)",
        "before:ease-tactile after:ease-tactile data-[state=checked]:before:ease-out data-[state=unchecked]:after:ease-out",
        size === "sm"
          ? [
              "h-5 w-8 data-[state=checked]:before:ms-3 data-[state=unchecked]:after:me-3",
              "motion-safe:enabled:active:data-[state=checked]:before:ms-2 motion-safe:enabled:active:data-[state=unchecked]:after:me-2",
            ]
          : [
              "data-[state=checked]:before:ms-4 data-[state=unchecked]:after:me-4",
              "motion-safe:enabled:active:data-[state=checked]:before:ms-3 motion-safe:enabled:active:data-[state=unchecked]:after:me-3",
            ],
        className,
        defaults,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block flex-1 rounded-full bg-white shadow-sm dark:shadow-xs",
          square && "rounded-concentric-1",
          clippedBorder, "border-none forced-colors:border-solid forced-colors:border-line",
          "group-disabled/switch:bg-track group-disabled/switch:shadow-none",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
