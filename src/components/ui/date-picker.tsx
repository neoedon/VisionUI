"use client";

import * as React from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { type DateSpan, formatDay, isDay, isTime } from "@/lib/civil-date";
import { useControlState } from "@/lib/control-state";
import { surfaceClasses } from "@/lib/utils";
import { Calendar, RangeCalendar, type CalendarOptions } from "./calendar";
import { useComponentClass } from "./component-defaults";
import { DateField, TimeField, type DateFieldProps, type TimeFieldProps } from "./date-field";
import { Button, CloseButton } from "./button";
import { Label, FieldMessage } from "./label";
import { Popover, PopoverTrigger, PopoverContent } from "./popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

type DatePickerProps = CalendarOptions & Omit<DateFieldProps, "trailing">;
type DateRangePickerProps = CalendarOptions & {
  value?: DateSpan;
  defaultValue?: DateSpan;
  onValueChange?: (span: DateSpan) => void;
  description?: string;
  error?: string;
};
type TimePickerProps = Omit<TimeFieldProps, "trailing" | "step"> & { minuteStep?: 1 | 5 | 10 | 15 | 30 };
type DateTimeValue = { date: string; time: string };
type DateTimePickerProps = CalendarOptions & {
  value?: DateTimeValue;
  defaultValue?: DateTimeValue;
  onValueChange?: (value: DateTimeValue) => void;
  required?: boolean;
  minuteStep?: TimePickerProps["minuteStep"];
};

function focusDay(e: Event) {
  const day = (e.target as HTMLElement).querySelector<HTMLElement>('[data-day][tabindex="0"]');
  if (day) {
    e.preventDefault();
    day.focus();
  }
}

function DatePicker({
  value,
  defaultValue = "",
  onValueChange,
  label = "Date",
  name,
  description,
  required,
  error,
  ...calendar
}: DatePickerProps) {
  const [day, setDay] = useControlState(value, defaultValue, onValueChange);
  const [open, show] = React.useState(false);
  const defaults = useComponentClass("Date picker");
  return (
    <div data-slot="date-picker" className={surfaceClasses("grid min-w-0", defaults)}>
      <Popover open={open} onOpenChange={show}>
        <DateField
          label={label}
          name={name}
          locale={calendar.locale}
          value={day}
          onValueChange={setDay}
          min={calendar.min}
          max={calendar.max}
          unavailable={calendar.unavailable}
          disabled={calendar.disabled}
          readOnly={calendar.readOnly}
          required={required}
          description={description}
          error={error}
          trailing={
            <PopoverTrigger asChild>
              <Button
                type="button"
                size="xsmall"
                iconOnly
                variant="neutral"
                mode="ghost"
                disabled={calendar.disabled}
                aria-label={calendar.locale?.startsWith("zh") ? "选择" + label : "Open " + label + " calendar"}
              >
                <ChevronDown />
              </Button>
            </PopoverTrigger>
          }
        />
        <PopoverContent aria-label={label} onOpenAutoFocus={focusDay} className="w-max">
          <Calendar
            {...calendar}
            value={day}
            onValueChange={(next) => {
              setDay(next);
              show(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

const emptyRange = { start: "", end: "" };
function DateRangePicker({
  value,
  defaultValue = emptyRange,
  onValueChange,
  label = "Date range",
  description,
  error,
  ...calendar
}: DateRangePickerProps) {
  const defaults = useComponentClass("Date range picker");
  const [stored, change] = useControlState(value, defaultValue, onValueChange);
  const [pending, stage] = React.useState<DateSpan>();
  const [open, show] = React.useState(false);
  const id = React.useId();
  const fmt = (d: string) => (isDay(d) ? formatDay(d, calendar.locale ?? "en-US", { dateStyle: "medium" }) : "…");
  const text = stored.start ? fmt(stored.start) + " – " + fmt(stored.end) : "Select dates";
  function toggle(next: boolean) {
    stage(undefined);
    show(next);
  }
  return (
    <div data-slot="date-range-picker" className={surfaceClasses("grid min-w-0 gap-(--ds-space-2)", defaults)}>
      <Label htmlFor={id}>{label}</Label>
      <div className="flex min-w-0 items-center gap-(--ds-space-1)">
        <Popover open={open} onOpenChange={toggle}>
          <PopoverTrigger asChild>
            <Button
              id={id}
              type="button"
              size="small"
              variant="neutral"
              mode="outline"
              disabled={calendar.disabled}
              aria-invalid={!!error}
              aria-describedby={error || description ? id + "-hint" : undefined}
              aria-label={label + ", " + text}
              className="h-auto min-h-min min-w-0 flex-1 justify-start py-(--ds-space-2) text-left whitespace-normal"
            >
              <CalendarDays />
              {text}
            </Button>
          </PopoverTrigger>
          <PopoverContent aria-label={label} onOpenAutoFocus={focusDay} className="w-max">
            <RangeCalendar
              {...calendar}
              value={pending ?? stored}
              onValueChange={(next) => {
                if (!next.end) stage(next);
                else {
                  change(next);
                  toggle(false);
                }
              }}
            />
          </PopoverContent>
        </Popover>
        {stored.start && !calendar.readOnly && (
          <CloseButton
            size="small"
            aria-label={"Clear " + label}
            disabled={calendar.disabled}
            onClick={() => change(emptyRange)}
          />
        )}
      </div>
      {(error || description) && (
        <FieldMessage id={id + "-hint"} hasError={!!error}>
          {error ?? description}
        </FieldMessage>
      )}
    </div>
  );
}

function TimePicker({
  value,
  defaultValue = "",
  onValueChange,
  minuteStep = 15,
  label = "Time",
  ...field
}: TimePickerProps) {
  const defaults = useComponentClass("Time picker");
  const zh = field.locale?.startsWith("zh");
  const [time, change] = useControlState(value, defaultValue, onValueChange);
  const [open, show] = React.useState(false);
  const allowed = (v: string) => (!field.min || v >= field.min) && (!field.max || v <= field.max);
  const minutes = Array.from({ length: 60 / minuteStep }, (_, n) => String(n * minuteStep).padStart(2, "0"));
  const hours = Array.from({ length: 24 }, (_, n) => String(n).padStart(2, "0"));
  const options = (h: string) => minutes.filter((m) => allowed(h + ":" + m));
  const initialHour = hours.find((h) => options(h).length) ?? "00";
  const [hour, minute] = (
    isTime(time) && allowed(time) ? time : initialHour + ":" + (options(initialHour)[0] ?? "00")
  ).split(":");
  return (
    <div data-slot="time-picker" className={surfaceClasses("grid min-w-0", defaults)}>
      <Popover open={open} onOpenChange={show}>
        <TimeField
          {...field}
          value={time}
          label={label}
          onValueChange={change}
          step={minuteStep}
          trailing={
            <PopoverTrigger asChild>
              <Button
                type="button"
                iconOnly
                size="xsmall"
                variant="neutral"
                mode="ghost"
                disabled={field.disabled || field.readOnly || !options(initialHour).length}
                aria-label={(zh ? "选择" : "Choose ") + label}
              >
                <ChevronDown />
              </Button>
            </PopoverTrigger>
          }
        />
        <PopoverContent aria-label={label} className="flex w-max items-center">
          <Select
            value={time ? hour : ""}
            onValueChange={(v) => change(v + ":" + (options(v).includes(minute) ? minute : options(v)[0]))}
          >
            <SelectTrigger aria-label={zh ? "小时" : "Hour"}>
              <SelectValue placeholder="HH" />
            </SelectTrigger>
            <SelectContent>
              {hours.map((h) => (
                <SelectItem key={h} value={h} disabled={!options(h).length}>
                  {h}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={time ? minute : ""}
            onValueChange={(v) => {
              change(hour + ":" + v);
              show(false);
            }}
          >
            <SelectTrigger aria-label={zh ? "分钟" : "Minute"}>
              <SelectValue placeholder="mm">{minute}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {minutes.map((m) => (
                <SelectItem key={m} value={m} disabled={!allowed(hour + ":" + m)}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </PopoverContent>
      </Popover>
    </div>
  );
}

function DateTimePicker({
  label = "Appointment",
  required,
  minuteStep,
  value,
  defaultValue,
  onValueChange,
  ...calendar
}: DateTimePickerProps) {
  const defaults = useComponentClass("Date and time picker");
  const [pair, change] = useControlState(value, defaultValue ?? { date: "", time: "" }, onValueChange);
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="date-time-picker"
      className={surfaceClasses("grid min-w-0 gap-(--ds-space-3)", defaults)}
    >
      <DatePicker
        {...calendar}
        required={required}
        label="Date"
        value={pair.date}
        onValueChange={(date) => change({ ...pair, date })}
      />
      <TimePicker
        required={required}
        label="Time"
        disabled={calendar.disabled}
        readOnly={calendar.readOnly}
        minuteStep={minuteStep}
        value={pair.time}
        onValueChange={(time) => change({ ...pair, time })}
      />
    </div>
  );
}

export { DatePicker, DateRangePicker, TimePicker, DateTimePicker };
export type { DatePickerProps, DateRangePickerProps, TimePickerProps, DateTimePickerProps };
