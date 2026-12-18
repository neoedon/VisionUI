"use client";

import * as React from "react";
import { CalendarDays, Clock } from "lucide-react";
import { available, isDay, isTime, shiftDays, shiftMonths, shiftTime, type DayLimits } from "@/lib/civil-date";
import { useControlState } from "@/lib/control-state";
import { cn } from "@/lib/utils";
import { Input } from "./input";
import { Label } from "./label";
import { Description, FieldError, useFormReset, validateOnBlur } from "./form";
import { useComponentClass } from "./component-defaults";

type DateFieldProps = DayLimits & {
  label?: string;
  locale?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  error?: string;
  description?: string;
  trailing?: React.ReactNode;
};
type TimeFieldProps = Omit<DateFieldProps, "unavailable"> & { step?: number };

function DateField(props: DateFieldProps) {
  const defaults = useComponentClass("Date field");
  return <TemporalInput {...props} kind="date" defaults={defaults} />;
}

function TimeField(props: TimeFieldProps) {
  const defaults = useComponentClass("Time field");
  return <TemporalInput {...props} kind="time" defaults={defaults} />;
}

function TemporalInput({
  kind,
  defaults,
  step = 1,
  locale,
  label,
  value,
  defaultValue = "",
  onValueChange,
  name,
  disabled,
  readOnly,
  required,
  error,
  description,
  trailing,
  min,
  max,
  unavailable,
}: DateFieldProps & { step?: number; kind: "date" | "time"; defaults?: string }) {
  const id = React.useId();
  const date = kind === "date";
  const [committed, commit] = useControlState(value, defaultValue, onValueChange);
  const [draft, edit] = React.useState<{ from: string; text: string }>();
  const [touched, touch] = React.useState(false);
  const text = draft && draft.from === committed ? draft.text : committed;
  const format = date ? "YYYY-MM-DD" : "HH:mm";
  const valid = date ? isDay : isTime;
  function validate(next: string) {
    if (locale?.startsWith("zh")) {
      const name = date ? "日期" : "时间";
      if (!next) return required ? "请输入" + name : "";
      if (!valid(next)) return "请按 " + format + " 格式输入有效" + name;
      if (min && next < min) return name + "不能早于 " + min;
      if (max && next > max) return name + "不能晚于 " + max;
      return unavailable?.(next) ? "该日期不可选" : "";
    }
    if (!next) return required ? "Enter a " + kind + "." : "";
    if (!valid(next)) return "Enter a valid " + kind + " in " + format + " format.";
    if (min && next < min) return "Choose " + min + " or later.";
    if (max && next > max) return "Choose " + max + " or earlier.";
    return unavailable?.(next) ? "This date is unavailable." : "";
  }
  const problem = error || validate(text);
  const visible = error || (touched && problem);
  const input = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    input.current?.setCustomValidity(problem);
  }, [problem]);
  useFormReset(input, () => {
    edit(undefined);
    touch(false);
    if (value === undefined) commit(defaultValue);
  });

  function change(next: string) {
    if (next && validate(next)) {
      edit({ from: committed, text: next });
    } else {
      edit(undefined);
      if (next !== committed) commit(next);
    }
  }

  function stepSegment(e: React.KeyboardEvent<HTMLInputElement>) {
    if (readOnly || disabled) return;
    if (e.key === "Escape") {
      edit(undefined);
      touch(false);
      return;
    }
    if (e.key === "Enter") touch(true);
    if (!valid(text) || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
    e.preventDefault();
    const position = e.currentTarget.selectionStart ?? text.length;
    const direction = e.key === "ArrowUp" ? 1 : -1;
    const segment = date ? (position <= 4 ? 0 : position <= 7 ? 1 : 2) : position <= 2 ? 0 : 1;
    const next = !date
      ? shiftTime(text, direction * (segment === 0 ? 60 : step))
      : segment === 2
        ? shiftDays(text, direction)
        : shiftMonths(text, direction * (segment === 0 ? 12 : 1));
    if (date ? !available(next, { min, max, unavailable }) : validate(next)) return;
    change(next);
    const range = date
      ? [
          [0, 4],
          [5, 7],
          [8, 10],
        ][segment]
      : [
          [0, 2],
          [3, 5],
        ][segment];
    requestAnimationFrame(() => input.current?.setSelectionRange(range[0], range[1]));
  }

  return (
    <div data-slot={date ? "date-field" : "time-field"} className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
      <Label htmlFor={id}>{label ?? (date ? "Date" : "Time")}</Label>
      <Input
        ref={input}
        id={id}
        name={name}
        value={text}
        type="text"
        placeholder={format}
        required={required}
        readOnly={readOnly}
        disabled={disabled}
        autoComplete="off"
        aria-invalid={!!visible}
        aria-describedby={visible || description ? id + "-hint" : undefined}
        leading={date ? <CalendarDays /> : <Clock />}
        trailing={trailing}
        onChange={(e) => change(e.target.value)}
        onKeyDown={stepSegment}
        onInvalid={() => touch(true)}
        onBlur={(e) => {
          if (validateOnBlur(e)) touch(true);
        }}
      />
      {visible ? (
        <FieldError id={id + "-hint"}>{visible}</FieldError>
      ) : (
        description && <Description id={id + "-hint"}>{description}</Description>
      )}
    </div>
  );
}

export { DateField, TimeField };
export type { DateFieldProps, TimeFieldProps };
