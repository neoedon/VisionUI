"use client";
import * as React from "react";
import { isDay, isTime, localDay, monthEnd } from "@/lib/civil-date";
import { useControlState } from "@/lib/control-state";
import { cn, focus } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Typography } from "./surface";
import { InlineSelect } from "./action-menu";
import { Button } from "./button";
import { TextField } from "./field-controls";
import { useFormReset } from "./form";
import { Delete } from "lucide-react";

type State<T> = { value?: T; defaultValue?: T; onValueChange?: (value: T) => void };
type WheelItem = { label: string; value: string };
type WheelProps = State<string> & { label: string; items: readonly WheelItem[]; disabled?: boolean; loop?: boolean };
function WheelPicker({ label, items, disabled = false, value, defaultValue, loop = false, onValueChange }: WheelProps) {
  const defaults = useComponentClass("Wheel picker");
  const [selected, choose] = useControlState(value, defaultValue ?? items[0]?.value ?? "", onValueChange);
  const cursor = Math.max(
    0,
    items.findIndex((v) => v.value === selected),
  );
  const count = items.length;
  const start = React.useRef<{ y: number; index: number; moved: boolean }>(null);
  const host = React.useRef<HTMLDivElement>(null);
  const off = disabled || !count;
  const at = React.useCallback(
    (i: number) => (loop && count ? ((i % count) + count) % count : Math.max(0, Math.min(count - 1, i))),
    [count, loop],
  );
  const go = React.useCallback(
    (i: number) => {
      const next = items[at(i)];
      if (!off && next && next.value !== selected) choose(next.value);
    },
    [items, off, selected, choose, at],
  );
  React.useEffect(() => {
    const el = host.current!;
    const onWheel = (e: WheelEvent) => {
      if (off || document.activeElement !== el || !e.deltaY) return;
      e.preventDefault();
      go(cursor + Math.sign(e.deltaY));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [cursor, go, off]);
  return (
    <div data-slot="wheel-picker" className="grid min-w-0 flex-1 content-start gap-(--ds-space-1) text-center">
      <Typography variant="caption">{label}</Typography>
      <div
        ref={host}
        role="spinbutton"
        aria-label={label}
        aria-disabled={off}
        tabIndex={off ? -1 : 0}
        aria-valuemin={1}
        aria-valuemax={count || 1}
        aria-valuenow={cursor + 1}
        aria-valuetext={items[cursor]?.label ?? "Empty"}
        className={cn(
          "grid min-w-0 touch-none grid-cols-1 grid-rows-3 gap-(--ds-space-1) rounded-lg text-ui-sm text-fg-muted select-none",
          off ? "cursor-default opacity-60" : "cursor-grab active:cursor-grabbing",
          focus,
          defaults,
        )}
        onPointerDown={(e) => {
          if (off || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.focus();
          start.current = { y: e.clientY, index: cursor, moved: false };
        }}
        onPointerMove={(e) => {
          const from = start.current;
          if (!from || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const delta = Math.round(((from.y - e.clientY) * 3) / e.currentTarget.clientHeight);
          if (delta || from.moved) {
            from.moved = true;
            go(from.index + delta);
          }
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onPointerUp={(e) => {
          const from = start.current;
          start.current = null;
          if (!from || from.moved) return;
          const box = e.currentTarget.getBoundingClientRect();
          go(cursor + Math.max(-1, Math.min(1, Math.floor(((e.clientY - box.top) * 3) / box.height) - 1)));
        }}
        onKeyDown={(e) => {
          const indices: Record<string, number> = {
            Home: 0,
            End: count - 1,
            ArrowDown: cursor + 1,
            ArrowUp: cursor - 1,
            PageDown: cursor + 5,
            PageUp: cursor - 5,
          };
          if (Object.hasOwn(indices, e.key)) {
            e.preventDefault();
            go(indices[e.key]);
          }
        }}
      >
        {[-1, 0, 1].map((offset) => (
          <div
            key={offset}
            aria-hidden
            className={cn(
              "grid min-w-0 place-items-center rounded-md p-(--ds-space-1) tabular-nums wrap-anywhere",
              offset === 0 && "bg-selected text-fg",
            )}
          >
            {(loop ? items[at(cursor + offset)] : items[cursor + offset])?.label ?? (offset === 0 ? "—" : "")}
          </div>
        ))}
      </div>
    </div>
  );
}
function WheelPickerGroup({ label, children }: React.PropsWithChildren<{ label: string }>) {
  const defaults = useComponentClass("Wheel picker group");
  return (
    <div
      data-slot="wheel-picker-group"
      role="group"
      aria-label={label}
      className={cn("flex min-w-0 gap-(--ds-space-2)", defaults)}
    >
      {children}
    </div>
  );
}
const pad = (n: number) => String(n).padStart(2, "0");
const range = (start: number, count: number, step = 1) =>
  Array.from({ length: count }, (_, i) => {
    const v = pad(start + i * step);
    return { value: v, label: v };
  });
type WheelTimeProps = State<string> & { minuteStep?: 1 | 5 | 10 | 15 | 30; disabled?: boolean; label?: string };
function WheelTimePicker({
  label = "Time",
  value,
  defaultValue = "09:00",
  onValueChange,
  minuteStep = 1,
  disabled,
}: WheelTimeProps) {
  const defaults = useComponentClass("Wheel time picker");
  const [time, set] = useControlState(value, defaultValue, onValueChange);
  const [h, m] = (isTime(time) ? time : "00:00").split(":");
  const minutes = range(0, 60 / minuteStep, minuteStep);
  if (Number(m) % minuteStep) minutes.push({ value: m, label: m });
  return (
    <div data-slot="wheel-time-picker" className={cn("grid min-w-0", defaults)}>
      <WheelPickerGroup label={label}>
        <WheelPicker
          label="Hour"
          items={range(0, 24)}
          loop
          disabled={disabled}
          value={h}
          onValueChange={(v) => set(v + ":" + m)}
        />
        <WheelPicker
          label="Minute"
          items={minutes.sort((a, b) => Number(a.value) - Number(b.value))}
          loop
          disabled={disabled}
          value={m}
          onValueChange={(v) => set(h + ":" + v)}
        />
      </WheelPickerGroup>
    </div>
  );
}
type DateTime = { date: string; time: string };
function WheelDateTimePicker({
  value,
  defaultValue,
  onValueChange,
  minuteStep,
  disabled,
}: State<DateTime> & Pick<WheelTimeProps, "minuteStep" | "disabled">) {
  const defaults = useComponentClass("Wheel date time picker");
  const [pair, change] = useControlState(value, defaultValue ?? { date: localDay(), time: "09:00" }, onValueChange);
  const date = isDay(pair.date) ? pair.date : localDay();
  const [year, month, day] = date.split("-");
  const [center] = React.useState(Number(year));
  const from = Math.max(1, Math.min(center, Number(year)) - 50),
    to = Math.min(9999, Math.max(center, Number(year)) + 50);
  const years = range(from, to - from + 1).map((d) => ({
    value: d.value.padStart(4, "0"),
    label: d.label.padStart(4, "0"),
  }));
  function pick(y = year, m = month, d = day) {
    const first = y + "-" + m + "-01";
    const end = Number(monthEnd(first).slice(8));
    change({ ...pair, date: y + "-" + m + "-" + pad(Math.min(Number(d), end)) });
  }
  return (
    <div data-slot="wheel-date-time-picker" className={cn("grid min-w-0 gap-(--ds-space-3)", defaults)}>
      <WheelPickerGroup label="Date">
        <WheelPicker label="Year" value={year} items={years} disabled={disabled} onValueChange={(v) => pick(v)} />
        <WheelPicker
          label="Month"
          value={month}
          items={range(1, 12)}
          disabled={disabled}
          onValueChange={(v) => pick(year, v)}
        />
        <WheelPicker
          label="Day"
          value={day}
          items={range(1, Number(monthEnd(date).slice(8)))}
          disabled={disabled}
          onValueChange={(v) => pick(year, month, v)}
        />
      </WheelPickerGroup>
      <WheelTimePicker
        value={pair.time}
        minuteStep={minuteStep}
        disabled={disabled}
        onValueChange={(time) => change({ ...pair, time })}
      />
    </div>
  );
}

function NumberPad({
  label = "Number",
  value,
  defaultValue = "",
  onValueChange,
  decimal = false,
  maxLength = 12,
  disabled,
}: State<string> & {
  label?: string;
  decimal?: boolean;
  maxLength?: number;
  disabled?: boolean;
}) {
  const defaults = useComponentClass("Number pad");
  const [digits, enter] = useControlState(value, defaultValue, onValueChange);
  function press(key: string) {
    if (disabled) return;
    if (key === "Backspace") return enter(digits.slice(0, -1));
    if (key === "Clear") return enter("");
    if (key === "." && (!decimal || digits.includes("."))) return;
    enter((digits + (key === "." && !digits ? "0." : key)).slice(0, maxLength));
  }
  return (
    <div
      data-slot="number-pad"
      role="group"
      aria-label={label}
      className={cn("grid min-w-0 grid-cols-3 gap-(--ds-space-2)", defaults)}
      onKeyDown={(e) => {
        if (!e.altKey && !e.ctrlKey && !e.metaKey && (/^[0-9.]$/.test(e.key) || e.key === "Backspace")) {
          e.preventDefault();
          press(e.key);
        }
      }}
    >
      <output aria-label={label} className="col-span-3 text-center text-heading-5 tabular-nums wrap-anywhere">
        {digits || "—"}
      </output>
      {["1", "2", "3", "4", "5", "6", "7", "8", "9", decimal ? "." : "Clear", "0", "Backspace"].map((key) => (
        <Button
          type="button"
          key={key}
          aria-label={key}
          variant="neutral"
          mode="outline"
          disabled={
            disabled ||
            (key === "Backspace" || key === "Clear"
              ? !digits
              : digits.length >= maxLength || (key === "." && digits.includes(".")))
          }
          onClick={() => press(key)}
        >
          {key === "Backspace" ? <Delete /> : key}
        </Button>
      ))}
    </div>
  );
}
type Phone = { prefix: string; number: string };
function validLocalNumber(value: string) {
  return /^[\d ()-]+$/.test(value) && /^[0-9]{4,14}$/.test(value.replace(/\D/g, ""));
}
const prefixes = ["+1", "+44", "+49", "+61", "+81", "+86", "+91"].map((value) => ({ label: value, value }));
function PhoneNumberField({
  label = "Phone number",
  value,
  defaultValue = { prefix: "+1", number: "" },
  onValueChange,
  disabled,
  name,
  codes = prefixes,
  required,
}: State<Phone> & {
  label?: string;
  disabled?: boolean;
  name?: string;
  codes?: WheelItem[];
  required?: boolean;
}) {
  const defaults = useComponentClass("Phone number field");
  const [phone, change] = useControlState(value, defaultValue, onValueChange);
  const ref = React.useRef<HTMLInputElement>(null);
  useFormReset(ref, () => {
    if (value === undefined) change(defaultValue);
  });
  return (
    <div data-slot="phone-number-field" className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-2)", defaults)}>
      <Typography variant="caption">Calling code</Typography>
      <InlineSelect
        items={codes}
        name={name ? name + "-prefix" : undefined}
        label="Calling code"
        disabled={disabled}
        value={phone.prefix}
        onValueChange={(prefix) => change({ ...phone, prefix })}
      />
      <TextField
        label={label}
        name={name}
        ref={ref}
        type="tel"
        required={required}
        disabled={disabled}
        autoComplete="tel-national"
        value={phone.number}
        onChange={(e) => change({ ...phone, number: e.target.value })}
        validate={(v) => (v && !validLocalNumber(v) ? "Enter a valid local number." : undefined)}
      />
    </div>
  );
}
export {
  WheelPicker,
  WheelPickerGroup,
  WheelTimePicker,
  WheelDateTimePicker,
  NumberPad,
  PhoneNumberField,
  validLocalNumber,
};
export type { WheelItem, WheelProps, Phone };
