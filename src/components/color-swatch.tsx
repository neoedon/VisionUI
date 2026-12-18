import type { ReactNode } from "react";
import { clippedBorder, cn } from "@/lib/utils";

export const swatchEdge = cn(clippedBorder, "border-line");

export function ColorSwatch({ value, image, className, children }: { value: string; image?: string; className: string; children?: ReactNode }) {
  return <span aria-hidden data-slot="color-swatch" className={cn("block shrink-0", swatchEdge, className)}
    style={{ backgroundColor: value, backgroundImage: image }}>{children}</span>;
}
