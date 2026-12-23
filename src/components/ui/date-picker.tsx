"use client";

import * as React from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { type DateSpan, type DateTimeSpan, type LocalDateTime, type TimeSpan, formatDay, isDay, isTime, localStamp, selectRange } from "@/lib/civil-date";
import { useControlState } from "@/lib/control-state";
import { surfaceClasses } from "@/lib/utils";
import { Calendar, RangeCalendar, type CalendarOptions } from "./calendar";
import { useComponentClass } from "./component-defaults";
import { DateField, TimeField, type DateFieldProps, type TimeFieldProps } from "./date-field";
import { Button, CloseButton } from "./button";
import { Label, FieldMessage } from "./label";
import { useFormConstraint, useFormReset } from "./form";
import { Input } from "./input";
import { Popover, PopoverTrigger, PopoverContent } from "./popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

type DatePickerProps = CalendarOptions & Omit<DateFieldProps, "trailing">;
type DateRangePickerProps = CalendarOptions & {
  required?: boolean;
  value?: DateSpan;
  defaultValue?: DateSpan;
  onValueChange?: (span: DateSpan) => void;
  description?: string;
  error?: string;
};
type TimePickerProps = Omit<TimeFieldProps, "trailing" | "step"> & { minuteStep?: 1 | 5 | 10 | 15 | 30 };
type DateTimeValue = LocalDateTime;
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
            animated={false}
            intrinsic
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
  required,
  description,
  error: externalError,
  ...calendar
}: DateRangePickerProps) {
  const defaults = useComponentClass("Date range picker");
  const [stored, change] = useControlState(value, defaultValue, onValueChange);
  const [pending, stage] = React.useState<DateSpan>();
  const [open, show] = React.useState(false);
  const id = React.useId();
  const trigger = React.useRef<HTMLButtonElement>(null);
  const [touched, touch] = React.useState(false);
  const zh = calendar.locale?.startsWith("zh");
  const invalid = (stored.start || stored.end)
    ? stored.start > stored.end || !stored.start || !selectRange({ start: stored.start, end: "" }, stored.end, calendar)
    : required;
  const problem = externalError || (invalid ? (zh ? "请选择有效的起止日期" : "Choose a valid start and end date.") : "");
  const error = externalError || (touched && problem);
  useFormConstraint(() => {
    if (calendar.disabled || calendar.readOnly || !problem) return;
    touch(true);
    return trigger.current ?? undefined;
  });
  useFormReset(trigger, () => {
    touch(false);
    toggle(false);
    if (value === undefined) change(defaultValue);
  });
  const fmt = (d: string) => (isDay(d) ? formatDay(d, calendar.locale ?? "en-US", { dateStyle: "medium" }) : "…");
  const text = stored.start ? fmt(stored.start) + " – " + fmt(stored.end) : zh ? "选择日期" : "Select dates";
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
              ref={trigger}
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
              animated={false}
              intrinsic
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
            aria-label={(zh ? "清除" : "Clear ") + label}
            disabled={calendar.disabled}
            onClick={() => change(emptyRange)}
          />
        )}
      </div>
      {(error || description) && (
        <FieldMessage id={id + "-hint"} hasError={!!error}>
          {error || description}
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

type TimeRangePickerProps = Pick<
  TimePickerProps,
  "disabled" | "readOnly" | "required" | "locale" | "minuteStep" | "min" | "max" | "name" | "label"
> & {
  value?: TimeSpan;
  defaultValue?: TimeSpan;
  onValueChange?: (value: TimeSpan) => void;
};
type DateTimeRangePickerProps = CalendarOptions & {
  value?: DateTimeSpan;
  defaultValue?: DateTimeSpan;
  onValueChange?: (value: DateTimeSpan) => void;
  minuteStep?: TimePickerProps["minuteStep"];
  required?: boolean;
  name?: string;
};

function TimeRangePicker(props: TimeRangePickerProps) {
  return <TimeRangeFields {...props} acrossDates={false} />;
}

// Only a confirmed later date can make an earlier clock time a valid end.
function TimeRangeFields({
  value,
  defaultValue = emptyRange,
  onValueChange,
  required,
  name,
  label,
  acrossDates,
  ...field
}: TimeRangePickerProps & { acrossDates: boolean }) {
  const defaults = useComponentClass("Time range picker");
  const host = React.useRef<HTMLDivElement>(null);
  const [times, change] = useControlState(value, defaultValue, onValueChange);
  const zh = field.locale?.startsWith("zh");
  const invalid = !acrossDates && isTime(times.start) && isTime(times.end) && times.start >= times.end;
  useFormReset(host, () => {
    if (value === undefined) change(defaultValue);
  });
  return (
    <div
      ref={host}
      role="group"
      aria-label={label ?? (zh ? "时间段" : "Time range")}
      className="@container/times min-w-0"
    >
      <div
        data-slot="time-range-picker"
        className={surfaceClasses(
          "grid min-w-0 grid-cols-1 items-start gap-(--ds-space-3) @xs/times:grid-cols-2",
          defaults,
        )}
      >
        <TimePicker
          {...field}
          label={zh ? "开始时间" : "Start time"}
          name={name && name + ".start"}
          value={times.start}
          onValueChange={(start) => change({ ...times, start })}
          required={required || !!times.end}
        />
        <TimePicker
          {...field}
          label={zh ? "结束时间" : "End time"}
          name={name && name + ".end"}
          value={times.end}
          onValueChange={(end) => change({ ...times, end })}
          required={required || !!times.start}
          error={invalid ? (zh ? "结束时间必须晚于开始时间" : "End time must be after start time.") : undefined}
        />
      </div>
    </div>
  );
}

const emptyInterval = { start: { date: "", time: "" }, end: { date: "", time: "" } };

function DateTimeRangePicker({
  value,
  defaultValue = emptyInterval,
  onValueChange,
  required,
  minuteStep,
  name,
  label,
  ...calendar
}: DateTimeRangePickerProps) {
  const defaults = useComponentClass("Date and time range picker");
  const host = React.useRef<HTMLDivElement>(null);
  const [range, change] = useControlState(value, defaultValue, onValueChange);
  const { start, end } = range;
  const zh = calendar.locale?.startsWith("zh");
  const complete = !!(start.date && start.time && end.date && end.time);
  useFormReset(host, () => {
    if (value === undefined) change(defaultValue);
  });
  return (
    <div
      ref={host}
      data-slot="date-time-range-picker"
      role="group"
      aria-label={label ?? (zh ? "日期和时间段" : "Date and time range")}
      className={surfaceClasses("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}
    >
      <DateRangePicker
        {...calendar}
        label={zh ? "起止日期" : "Dates"}
        required={required || !!(start.time || end.time)}
        value={{ start: start.date, end: end.date }}
        onValueChange={(dates) =>
          change(
            dates.start
              ? {
                  start: { ...start, date: dates.start },
                  end: { ...end, date: dates.end },
                }
              : emptyInterval,
          )
        }
      />
      <TimeRangeFields
        locale={calendar.locale}
        disabled={calendar.disabled}
        readOnly={calendar.readOnly}
        minuteStep={minuteStep}
        required={required || !!(start.date || end.date)}
        acrossDates={!!start.date && end.date > start.date}
        value={{ start: start.time, end: end.time }}
        onValueChange={(times) => change({ start: { ...start, time: times.start }, end: { ...end, time: times.end } })}
      />
      {name &&
        complete &&
        (["start", "end"] as const).map((key) => (
          <Input
            key={key}
            type="hidden"
            disabled={calendar.disabled}
            name={name + "." + key}
            value={localStamp(range[key])}
          />
        ))}
    </div>
  );
}

export { DatePicker, DateRangePicker, TimePicker, DateTimePicker, TimeRangePicker, DateTimeRangePicker };
export type { DatePickerProps, DateRangePickerProps, TimePickerProps, DateTimePickerProps, TimeRangePickerProps, DateTimeRangePickerProps };
