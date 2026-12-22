"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useControlState } from "@/lib/control-state";
import { Button } from "./button";
import { NumberValue } from "./metrics";
import { ButtonGroup } from "./button-group";
import { useComponentClass } from "./component-defaults";
import { TextField } from "./field-controls";
import { useFormReset } from "./form";

type Numeric = {
  decreaseIcon?: React.ReactNode;
  increaseIcon?: React.ReactNode;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  readOnly?: boolean;
};
type NumberFieldProps = Numeric & {
  name?: string;
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  required?: boolean;
  prefix?: string;
  suffix?: string;
  description?: string;
  error?: string;
  hideControls?: boolean;
};

function stepValue(value: number | null, delta: number, { min, max, step = 1 }: Numeric) {
  const next = value === null ? (min ?? 0) : Number((value + delta * (step > 0 ? step : 1)).toPrecision(14));
  return Math.max(min ?? -Infinity, Math.min(max ?? Infinity, next));
}

function actions(value: number | null, change: (next: number) => void, options: Numeric) {
  const action = (delta: number) => {
    const next = stepValue(value, delta, options);
    return (
      <Button
        type="button"
        size="xsmall"
        variant="neutral"
        mode="ghost"
        iconOnly
        aria-label={(delta < 0 ? "Decrease " : "Increase ") + options.label}
        disabled={options.disabled || options.readOnly || value === next}
        onClick={() => change(next)}
      >
        {delta < 0 ? (options.decreaseIcon ?? <Minus />) : (options.increaseIcon ?? <Plus />)}
      </Button>
    );
  };
  return [action(-1), action(1)];
}

function NumberField({
  value,
  defaultValue = null,
  onValueChange,
  name,
  description,
  required,
  prefix,
  suffix,
  hideControls,
  error,
  ...options
}: NumberFieldProps) {
  const defaults = useComponentClass("Number field");
  const [number, change] = useControlState(value, defaultValue, onValueChange);
  const [draft, edit] = React.useState<{ from: number | null; text: string }>();
  const input = React.useRef<HTMLInputElement>(null);
  const { min, max, label, disabled, readOnly } = options;
  const text = draft && draft.from === number ? draft.text : String(number ?? "");
  function commit(next: number) {
    edit(undefined);
    change(next);
  }
  useFormReset(input, () => {
    edit(undefined);
    if (value === undefined) change(defaultValue);
  });
  function validate(v: string) {
    if (!v) return required ? "Enter a number." : undefined;
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v) || !Number.isFinite(Number(v))) return "Enter a valid number.";
    if (min !== undefined && Number(v) < min) return "Enter at least " + min + ".";
    if (max !== undefined && Number(v) > max) return "Enter no more than " + max + ".";
  }
  const [less, more] = actions(number, commit, options);
  return (
    <TextField
      label={label}
      name={name}
      ref={input}
      role="spinbutton"
      inputMode="decimal"
      value={text}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      error={error}
      description={description}
      aria-valuenow={number ?? undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      prefix={prefix}
      suffix={
        hideControls ? (
          suffix
        ) : (
          <ButtonGroup aria-label={"Adjust " + label}>
            {suffix}
            {less}
            {more}
          </ButtonGroup>
        )
      }
      className={cn("tabular-nums", defaults)}
      validate={validate}
      onChange={(e) => {
        const v = e.target.value;
        if (v && validate(v)) return edit({ from: number, text: v });
        const next = v ? Number(v) : null;
        edit({ from: next, text: v });
        change(next);
      }}
      onBlur={() => {
        if (!validate(text)) edit(undefined);
      }}
      onKeyDown={(e) => {
        if (disabled || readOnly) return;
        if (e.key === "Escape") {
          edit(undefined);
          return;
        }
        const delta = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
        const next = delta
          ? stepValue(number, delta, options)
          : e.key === "Home"
            ? min
            : e.key === "End"
              ? max
              : undefined;
        if (next === undefined) return;
        e.preventDefault();
        commit(next);
      }}
    />
  );
}

function NumberStepper({
  value,
  defaultValue,
  onValueChange,
  reversed,
  animated = true,
  format,
  locale,
  renderValue,
  ...options
}: Numeric & {
  reversed?: boolean;
  animated?: boolean;
  format?: Intl.NumberFormatOptions;
  locale?: string;
  renderValue?: (v: number) => React.ReactNode;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
}) {
  const defaults = useComponentClass("Number stepper");
  const initial = defaultValue ?? options.min ?? 0;
  const [number, change] = useControlState(value, initial, onValueChange);
  const [less, more] = actions(number, change, options);
  const ref = React.useRef<HTMLOutputElement>(null);
  useFormReset(ref, () => {
    if (value === undefined) change(initial);
  });
  return (
    <ButtonGroup aria-label={options.label} className="items-center">
      {reversed ? more : less}
      <output
        data-slot="number-stepper"
        ref={ref}
        aria-label={options.label}
        className={cn("text-ui-sm text-fg tabular-nums", defaults)}
      >
        {renderValue ? renderValue(number) : <NumberValue animated={animated} value={number} format={format} locale={locale} />}
      </output>
      {reversed ? less : more}
    </ButtonGroup>
  );
}

export { NumberField, NumberStepper };
export type { NumberFieldProps };
