"use client";

import * as React from "react";
import { useControlState } from "@/lib/control-state";
import { surfaceClasses } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Description, FieldError, useFormConstraint, useFormReset } from "./form";
import { Label } from "./label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "./select";

type Option = { value: string; label: string; disabled?: boolean };
type OptionGroup = { label: string; options: readonly Option[]; disabled?: boolean };
type NativeSelectProps = {
  label: string;
  items: readonly (Option | OptionGroup)[];
  name?: string;
  autoComplete?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  variant?: "primary" | "secondary";
  fullWidth?: boolean;
  indicator?: React.ComponentProps<typeof SelectTrigger>["indicator"];
};

// Select owns the hidden form mirror. The visible field, menu and keyboard
// behavior always use the same controls as other VisionUI selections.
function NativeSelect({
  label,
  items,
  name,
  autoComplete,
  value,
  defaultValue = "",
  onValueChange,
  placeholder = "Choose an option",
  description,
  error,
  required,
  disabled,
  variant = "primary",
  fullWidth = true,
  indicator,
}: NativeSelectProps) {
  const defaults = useComponentClass("Native select");
  const [choice, change] = useControlState(value, defaultValue, onValueChange);
  const [touched, touch] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const id = React.useId();
  const options = items.flatMap((item) => ("options" in item ? item.options : [item]));
  const selected = options.some((item) => item.value === choice) ? choice : "";
  const problem = error || (required && !selected ? "Choose an option." : undefined);
  const message = !disabled && (error || (touched && problem));

  useFormConstraint(() => {
    if (disabled || !problem || !trigger.current) return;
    touch(true);
    return trigger.current;
  });
  useFormReset(trigger, () => {
    touch(false);
    if (value === undefined && choice !== defaultValue) change(defaultValue);
  });

  const option = (item: Option, groupDisabled?: boolean) => (
    <SelectItem key={item.value} value={item.value} disabled={groupDisabled || item.disabled}>
      {item.label}
    </SelectItem>
  );
  return (
    <div
      data-slot="native-select"
      className={surfaceClasses(
        "grid min-w-0 grid-cols-1 gap-(--ds-space-2)",
        defaults,
        fullWidth ? "w-full" : "w-fit max-w-full",
      )}
    >
      <Label htmlFor={id}>{label}</Label>
      <Select
        name={name}
        autoComplete={autoComplete}
        disabled={disabled}
        required={required}
        value={selected}
        onValueChange={(next) => {
          // The form mirror emits its own change when a reset restores the placeholder.
          if (next && next !== selected) change(next);
        }}
      >
        <SelectTrigger
          ref={trigger}
          id={id}
          indicator={indicator}
          aria-invalid={!!message}
          aria-describedby={message || description ? id + "-hint" : undefined}
          className={variant === "secondary" ? "bg-subtle" : undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) =>
            "options" in item ? (
              <SelectGroup key={item.label}>
                <SelectLabel>{item.label}</SelectLabel>
                {item.options.map((child) => option(child, item.disabled))}
              </SelectGroup>
            ) : (
              option(item)
            ),
          )}
        </SelectContent>
      </Select>
      {message ? (
        <FieldError id={id + "-hint"}>{message}</FieldError>
      ) : (
        description && <Description id={id + "-hint"}>{description}</Description>
      )}
    </div>
  );
}

export { NativeSelect };
export type { NativeSelectProps };
