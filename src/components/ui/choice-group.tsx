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

type Choice = {
  label: string;
  value: string;
  disabled?: boolean;
  description?: string;
  icon?: React.ReactNode;
  content?: (selected: boolean) => React.ReactNode;
};
type ChoiceProps<T> = {
  label: string;
  options: readonly Choice[];
  name?: string;
  disabled?: boolean;
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
};
type ChoiceLayout = {
  layout?: "list" | "grid";
  indicator?: "default" | "hidden" | ((selected: boolean) => React.ReactNode);
};
type CheckboxGroupProps = ChoiceProps<string[]> & { selectAll?: boolean; min?: number; max?: number };

function ChoiceButton({
  selected,
  option,
  children,
  indicator = "default",
}: React.PropsWithChildren<{ selected: boolean; option: Choice } & ChoiceLayout>) {
  const hidden = indicator !== "default";
  return (
    <Button asChild variant="neutral" mode={selected ? "outline" : "ghost"} layout="row" size="small">
      <Label
        className={cn(
          "min-w-0",
          hidden &&
            "has-focus-visible:outline-solid has-focus-visible:outline-(length:--ds-focus-width) has-focus-visible:outline-offset-(--ds-focus-offset) has-focus-visible:outline-line-focus",
          hidden && selected && "bg-selected",
        )}
      >
        {hidden ? <span className="sr-only">{children}</span> : children}
        {typeof indicator === "function" && <span aria-hidden>{indicator(selected)}</span>}
        {option.icon && <span aria-hidden>{option.icon}</span>}
        <span className="grid min-w-0 flex-1 gap-(--ds-space-1)">
          {option.content ? option.content(selected) : option.label}
          {!option.content && option.description && (
            <span className="text-body-xs text-fg-muted">{option.description}</span>
          )}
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
  layout,
  indicator,
  className,
}: CheckboxGroupProps & ChoiceLayout & { buttons?: boolean; className?: string }) {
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
      <div className={cn("grid min-w-0 gap-(--ds-space-2)", layout === "grid" && "grid-cols-2")}>
        {options.map((option) => {
          const on = selected.includes(option.value);
          const control = (
            <Checkbox
              aria-label={option.content ? option.label : undefined}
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
            <ChoiceButton key={option.value} indicator={indicator} selected={on} option={option}>
              {control}
            </ChoiceButton>
          ) : (
            <ControlField key={option.value} direction="start" label={option.label} description={option.description}>
              {control}
            </ControlField>
          );
        })}
      </div>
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

function CheckboxButtonGroup(props: CheckboxGroupProps & ChoiceLayout) {
  const defaults = useComponentClass("Checkbox button group");
  return <MultiChoice {...props} buttons className={defaults} />;
}

function RadioButtonGroup({ label, options, indicator, layout, ...props }: ChoiceProps<string> & ChoiceLayout) {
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
      className={cn(layout === "grid" && "grid-cols-2", defaults)}
    >
      {options.map((option) => (
        <ChoiceButton key={option.value} indicator={indicator} selected={selected === option.value} option={option}>
          <RadioGroupItem
            aria-label={option.content ? option.label : undefined}
            value={option.value}
            disabled={option.disabled}
          />
        </ChoiceButton>
      ))}
    </RadioGroup>
  );
}

export { CheckboxGroup, CheckboxButtonGroup, RadioButtonGroup };
export type { CheckboxGroupProps, Choice };
