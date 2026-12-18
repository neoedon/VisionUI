"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { wcagContrast } from "culori";
import { useControlState } from "@/lib/control-state";
import { clippedBorder, cn } from "@/lib/utils";
import { Button } from "./button";
import { useComponentClass } from "./component-defaults";

export const swatchEdge = cn(clippedBorder, "border-line");

function ColorSwatch({
  value,
  image,
  className,
  children,
  label,
}: {
  value: string;
  image?: string;
  className?: string;
  children?: React.ReactNode;
  label?: string;
}) {
  const defaults = useComponentClass("Color swatch");
  return (
    <span
      aria-hidden={!label}
      role={label ? "img" : undefined}
      aria-label={label}
      data-slot="color-swatch"
      className={cn(
        "block size-6 shrink-0 rounded-md",
        swatchEdge,
        children && "grid grid-cols-1 grid-rows-1 place-items-center p-(--ds-space-1) [&>svg]:max-h-full [&>svg]:max-w-full",
        className,
        defaults,
      )}
      style={{ backgroundColor: value, backgroundImage: image }}
    >
      {children}
    </span>
  );
}

function ColorSwatchPicker({
  label = "Pick color",
  colors,
  value,
  defaultValue = "",
  onValueChange,
  disabled,
  className,
}: {
  label?: string;
  colors: readonly string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  const defaults = useComponentClass("Color swatch picker");
  const [selected, setSelected] = useControlState(value, defaultValue, onValueChange);
  return (
    <div
      role="group"
      data-slot="color-swatch-picker"
      aria-label={label}
      className={cn("flex min-w-0 flex-wrap gap-(--ds-space-1)", className, defaults)}
    >
      {colors.map((hex) => {
        const active = selected.toUpperCase() === hex.toUpperCase();
        return (
          <Button
            key={hex}
            type="button"
            size="xsmall"
            iconOnly
            variant="neutral"
            mode="ghost"
            disabled={disabled}
            aria-label={label + " " + hex}
            // The swatch paints the full target and owns the inset around the check.
            className="p-0"
            tooltip={hex}
            aria-pressed={active}
            onClick={() => setSelected(hex)}
          >
            <ColorSwatch value={hex} className="size-full rounded-full">
              {active && <Check className={wcagContrast(hex, "white") >= 3 ? "text-white" : "text-black"} />}
            </ColorSwatch>
          </Button>
        );
      })}
    </div>
  );
}

export { ColorSwatch, ColorSwatchPicker };
