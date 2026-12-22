"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";
import { clippedBorder, cn, focus } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";

function Slider({ className, defaultValue, value, "aria-label": label, trackImage, ...props }: React.ComponentProps<typeof SliderPrimitive.Root> & {
  // A continuous spectrum has a position but no filled range.
  trackImage?: string;
}) {
  const defaults = useComponentClass("Slider");
  const thumbs = Array.isArray(value) ? value.length : Array.isArray(defaultValue) ? defaultValue.length : 1;
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      className={cn("relative flex h-4 w-full touch-none items-center select-none data-disabled:cursor-not-allowed", className, !props.disabled && defaults)}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        style={trackImage ? { backgroundImage: trackImage } : undefined}
        className={cn(
          "relative h-2 w-full overflow-hidden rounded-full bg-track dark:data-disabled:bg-floating",
          clippedBorder, "border-none forced-colors:border-solid forced-colors:border-line",
        )}
      >
        {!trackImage && <SliderPrimitive.Range data-slot="slider-fill" className="absolute h-full bg-primary data-disabled:bg-track-strong" />}
      </SliderPrimitive.Track>
      {Array.from({ length: thumbs }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={label}
          className={cn(
            clippedBorder,
            focus,
            "block size-4 rounded-full border-line-strong bg-white shadow-control transition duration-(--ds-duration-normal) dark:border-line-inverse",
            "data-disabled:bg-subtle data-disabled:shadow-none dark:data-disabled:bg-inverse",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
