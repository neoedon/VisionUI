"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { gradientCss, type GradientId } from "@/lib/gradients";

/** Stands in wherever an image would go. Decorative, so it is hidden from screen readers. */
function ImagePlaceholder({ gradient, style, className, ...props }: React.ComponentProps<"div"> & { gradient: GradientId }) {
  const defaults = useComponentClass("Image placeholder");
  return <div aria-hidden data-slot="image-placeholder" className={cn(className, defaults)} style={{ backgroundImage: gradientCss(gradient), ...style }} {...props} />;
}

export { ImagePlaceholder };
