"use client";

import * as React from "react";
import { useControlState } from "@/lib/control-state";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { useComponentClass } from "./component-defaults";
import { ControlField } from "./field-controls";
import { Description, FieldError, useFormConstraint, useFormReset } from "./form";
import { Label } from "./label";
import { RadioGroup, RadioGroupItem } from "./radio";

type Choice = { label: string; value: string; disabled?: boolean; description?: string };
type ChoiceProps<T> = {
  label: string;
  options: readonly Choice[];
  name?: string;
  disabled?: boolean;
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
};
type CheckboxGroupProps = ChoiceProps<string[]> & { selectAll?: boolean; min?: number; max?: number };

function ChoiceButton({ selected, option, children }: React.PropsWithChildren<{ selected: boolean; option: Choice }>) {
  return (
    <Button asChild variant="neutral" mode={selected ? "outline" : "ghost"} layout="row" size="small">
      <Label>
        {children}
        <span className="grid min-w-0 flex-1 gap-(--ds-space-1)">
          {option.label}
          {option.description && <span className="text-body-xs text-fg-muted">{option.description}</span>}
        </span>
      </Label>
    </Button>
  );
}

function MultiChoice({
  label,
  options,
  name,
  disabled,
  value,
  defaultValue = [],
  onValueChange,
  min = 0,
  max,
  selectAll,
  buttons,
  className,
}: CheckboxGroupProps & { buttons?: boolean; className?: string }) {
  const id = React.useId();
  const ref = React.useRef<HTMLDivElement>(null);
  const [selected, change] = useControlState(value, defaultValue, onValueChange);
  const [touched, touch] = React.useState(false);
  const active = options.filter((o) => !o.disabled);
  const count = active.filter((o) => selected.includes(o.value)).length;
  const full = max !== undefined && count >= max;
  const checked = count === 0 ? false : count === active.length ? true : "indeterminate";
  const issue =
    count < min ? "Choose at least " + min + "." : max !== undefined && count > max ? "Choose up to " + max + "." : "";
  const invalid = !disabled && touched && !!issue;
  useFormConstraint(() => {
    if (disabled || ref.current?.closest("fieldset:disabled")) return;
    touch(true);
    if (issue) return ref.current?.querySelector<HTMLElement>("[role=checkbox]:enabled") ?? ref.current ?? undefined;
  });
  useFormReset(ref, () => {
    touch(false);
    if (value === undefined) change(defaultValue);
  });
  function update(items: string[]) {
    touch(true);
    change(items);
  }
  return (
    <div
      ref={ref}
      tabIndex={-1}
      data-slot={buttons ? "checkbox-button-group" : "checkbox-group"}
      className={cn("grid min-w-0 gap-(--ds-space-2)", className)}
      role="group"
      aria-labelledby={id}
      aria-describedby={invalid ? id + "-hint" : undefined}
    >
      <span id={id} className="text-ui-sm text-fg">
        {label}
      </span>
      {selectAll && (max === undefined || max >= active.length) && (
        <ControlField direction="start" label="Select all">
          <Checkbox
            checked={checked}
            disabled={disabled || !active.length}
            onCheckedChange={(on) =>
              update(options.filter((o) => (o.disabled ? selected.includes(o.value) : on)).map((o) => o.value))
            }
          />
        </ControlField>
      )}
      {options.map((option) => {
        const on = selected.includes(option.value);
        const control = (
          <Checkbox
            name={name}
            aria-invalid={invalid}
            checked={on}
            disabled={disabled || option.disabled || (!on && full)}
            value={option.value}
            onCheckedChange={(next) =>
              update(next ? [...selected, option.value] : selected.filter((v) => v !== option.value))
            }
          />
        );
        return buttons ? (
          <ChoiceButton key={option.value} selected={on} option={option}>
            {control}
          </ChoiceButton>
        ) : (
          <ControlField key={option.value} direction="start" label={option.label} description={option.description}>
            {control}
          </ControlField>
        );
      })}
      {invalid ? (
        <FieldError id={id + "-hint"}>{issue}</FieldError>
      ) : (
        max !== undefined && (
          <Description>
            {count} of {max} selected
          </Description>
        )
      )}
    </div>
  );
}

function CheckboxGroup(props: CheckboxGroupProps) {
  const defaults = useComponentClass("Checkbox group");
  return <MultiChoice {...props} className={defaults} />;
}

function CheckboxButtonGroup(props: CheckboxGroupProps) {
  const defaults = useComponentClass("Checkbox button group");
  return <MultiChoice {...props} buttons className={defaults} />;
}

function RadioButtonGroup({ label, options, ...props }: ChoiceProps<string>) {
  const defaults = useComponentClass("Radio button group");
  const [selected, change] = useControlState(props.value, props.defaultValue ?? "", props.onValueChange);
  const ref = React.useRef<HTMLDivElement>(null);
  useFormReset(ref, () => {
    if (props.value === undefined) change(props.defaultValue ?? "");
  });
  return (
    <RadioGroup
      ref={ref}
      aria-label={label}
      name={props.name}
      disabled={props.disabled}
      value={selected}
      onValueChange={change}
      className={defaults}
    >
      {options.map((option) => (
        <ChoiceButton key={option.value} selected={selected === option.value} option={option}>
          <RadioGroupItem value={option.value} disabled={option.disabled} />
        </ChoiceButton>
      ))}
    </RadioGroup>
  );
}

export { CheckboxGroup, CheckboxButtonGroup, RadioButtonGroup };
export type { CheckboxGroupProps, Choice };
