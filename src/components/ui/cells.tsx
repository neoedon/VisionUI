"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useControlState } from "@/lib/control-state";
import { InlineSelect } from "./action-menu";
import { ColorField } from "./color-picker";
import { useComponentClass } from "./component-defaults";
import { Description } from "./form";
import { Slider } from "./slider";
import { Switch } from "./switch";

type Cell<T> = { label: string; value?: T; defaultValue: T; onValueChange?: (next: T) => void };

function CellColorPicker({ label, value, defaultValue, onValueChange }: Cell<string>) {
  const defaults = useComponentClass("Cell color picker");
  const [hex, set] = useControlState(value, defaultValue, onValueChange);
  return (
    <div data-slot="cell-color-picker" className={cn("min-w-32", defaults)}>
      <ColorField aria-label={label} align="end" value={hex} onChange={set} />
    </div>
  );
}

function CellSelect(props: React.ComponentProps<typeof InlineSelect>) {
  const defaults = useComponentClass("Cell select");
  return (
    <div data-slot="cell-select" className={cn("min-w-32", defaults)}>
      <InlineSelect {...props} />
    </div>
  );
}

function CellSlider({
  label,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  disabled,
}: Cell<number> & {
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}) {
  const defaults = useComponentClass("Cell slider");
  const [v, set] = useControlState(value, defaultValue, onValueChange);
  return (
    <div data-slot="cell-slider" className={cn("flex min-w-32 items-center gap-(--ds-space-2)", defaults)}>
      <Slider
        aria-label={label}
        disabled={disabled}
        value={[v]}
        onValueChange={([next]) => set(next)}
        min={min}
        max={max}
        step={step}
      />
      <Description>{v}</Description>
    </div>
  );
}

function CellSwitch({ label, value, defaultValue, onValueChange, disabled }: Cell<boolean> & { disabled?: boolean }) {
  const defaults = useComponentClass("Cell switch");
  const [on, set] = useControlState(value, defaultValue, onValueChange);
  return (
    <div data-slot="cell-switch" className={cn("inline-flex items-center gap-(--ds-space-2)", defaults)}>
      <Switch size="sm" aria-label={label} disabled={disabled} checked={on} onCheckedChange={set} />
      <Description>{on ? "On" : "Off"}</Description>
    </div>
  );
}
export { CellColorPicker, CellSelect, CellSlider, CellSwitch };
