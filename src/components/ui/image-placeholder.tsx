"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { gradientCss, type GradientId } from "@/lib/gradients";

/** Stands in wherever an image would go. Decorative, so it is hidden from screen readers. */
const frames = {
  banner: "aspect-video",
  preview: "aspect-video rounded-lg",
  square: "aspect-square rounded-lg",
  cover: "aspect-[4/3] rounded-xl",
  icon: "flex shrink-0 items-center justify-center rounded-2xl p-(--ds-space-4) text-primary-foreground [&_svg]:size-(--ds-icon-size)",
};
function ImagePlaceholder({
  gradient,
  frame,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "style"> & {
  gradient: GradientId;
  frame?: keyof typeof frames;
}) {
  const defaults = useComponentClass("Image placeholder");
  return (
    <div
      aria-hidden
      data-slot="image-placeholder"
      className={cn(frame && frames[frame], className, defaults)}
      style={{ backgroundImage: gradientCss(gradient) }}
      {...props}
    />
  );
}

export { ImagePlaceholder };
