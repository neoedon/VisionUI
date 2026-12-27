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
type WheelItem = { label: string; value: string; disabled?: boolean };
type WheelProps = State<string> & { label: string; items: readonly WheelItem[]; disabled?: boolean; loop?: boolean };

function WheelPicker({ label, items, disabled = false, value, defaultValue, loop = false, onValueChange }: WheelProps) {
  const defaults = useComponentClass("Wheel picker");
  const first = items.findIndex((item) => !item.disabled);
  const [selected, choose] = useControlState(value, defaultValue ?? items[first]?.value ?? "", onValueChange);
  const match = items.findIndex((item) => item.value === selected && !item.disabled);
  const cursor = match < 0 ? first : match;
  const count = items.length;
  const off = disabled || cursor < 0;
  const host = React.useRef<HTMLDivElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const gesture = React.useRef<{ id: number; y: number; step: number; origin: number; moved: boolean } | null>(null);
  const [drag, preview] = React.useState<number | null>(null);
  const [moving, move] = React.useState(false);
  const position = drag ?? cursor;
  const center = Math.round(position);
  const previous = React.useRef(center);
  const destination = React.useRef<number | null>(null);
  const wrap = React.useCallback((i: number) => loop && count ? ((i % count) + count) % count : i, [loop, count]);
  const itemAt = (i: number) => items[wrap(i)];
  function commit(index: number) {
    const next = itemAt(index);
    if (off || !next || next.disabled) return;
    destination.current = index;
    move(true);
    if (next.value !== selected) choose(next.value);
  }
  function step(index: number, sign: number) {
    if (off || gesture.current) return;
    if (!loop) index = Math.max(0, Math.min(index, count - 1));
    for (let n = 0; n < count; n++, index += sign) {
      const item = itemAt(index);
      if (!item || wrap(index) === cursor) return;
      if (!item.disabled) return commit(index);
    }
  }
  // Only the middle page is at rest. Neighbouring rows give the finger room
  // to move without mounting a long date list or committing intermediate dates.
  React.useLayoutEffect(() => {
    const el = track.current!;
    const middle = el.children[1] as HTMLElement;
    const align = () => { el.scrollTop = middle.offsetTop; };
    align();
    const resize = new ResizeObserver(align);
    resize.observe(el);
    return () => resize.disconnect();
  }, []);
  React.useLayoutEffect(() => {
    const el = track.current!;
    const home = (el.children[1] as HTMLElement).offsetTop;
    const requested = destination.current;
    destination.current = null;
    const delta = (requested !== null && wrap(requested) === center ? requested : center) - previous.current;
    previous.current = center;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (drag !== null) {
      el.scrollTop = home + (reduce ? 0 : (drag - center) * home / 3);
      return;
    }
    if (delta && moving && !reduce) el.scrollTop = home - Math.sign(delta) * home / 3;
    const smooth = moving && !reduce && el.scrollTop !== home;
    el.scrollTo({ top: home, behavior: smooth ? "smooth" : "instant" });
    if (moving && !smooth) {
      const frame = requestAnimationFrame(() => move(false));
      return () => cancelAnimationFrame(frame);
    }
  }, [center, drag, moving, wrap]);
  const handleWheel = React.useEffectEvent((e: WheelEvent) => {
    if (off || document.activeElement !== host.current || !e.deltaY || e.ctrlKey || gesture.current) return;
    e.preventDefault();
    const sign = Math.sign(e.deltaY);
    step(cursor + sign, sign);
  });
  React.useEffect(() => {
    const el = host.current!;
    const wheel = (e: WheelEvent) => handleWheel(e);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);
  function cancel() {
    gesture.current = null;
    preview(null);
    move(false);
  }
  const rows = [-1, 0, 1];
  const row = "grid min-w-0 place-items-center rounded-md p-(--ds-space-1) tabular-nums wrap-anywhere";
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
        aria-valuenow={Math.max(cursor, 0) + 1}
        aria-valuetext={items[cursor]?.label ?? "Empty"}
        className={cn(
          "relative grid min-w-0 touch-none grid-cols-1 grid-rows-3 gap-(--ds-space-1) rounded-lg text-ui-sm text-fg-muted select-none",
          off ? "cursor-default opacity-60" : "cursor-grab active:cursor-grabbing",
          focus,
          defaults,
        )}
        onPointerDown={(e) => {
          if (off || !e.isPrimary || e.button !== 0) return;
          const el = e.currentTarget;
          el.focus({ preventScroll: true });
          el.setPointerCapture(e.pointerId);
          const height = el.children[1].getBoundingClientRect().top - el.children[0].getBoundingClientRect().top;
          gesture.current = { id: e.pointerId, y: e.clientY, step: height, origin: cursor, moved: false };
        }}
        onPointerMove={(e) => {
          const from = gesture.current;
          if (!from || from.id !== e.pointerId || off) return;
          const distance = (from.y - e.clientY) / from.step;
          if (!from.moved && Math.abs(distance) < 0.1) return;
          from.moved = true;
          const target = from.origin + distance;
          preview(loop ? target : Math.max(0, Math.min(count - 1, target)));
        }}
        onPointerCancel={cancel}
        onLostPointerCapture={() => { if (gesture.current) cancel(); }}
        onPointerUp={(e) => {
          const from = gesture.current;
          if (!from || from.id !== e.pointerId) return;
          gesture.current = null;
          preview(null);
          if (off || from.origin !== cursor) return;
          if (!from.moved) {
            const rect = e.currentTarget.children[1].getBoundingClientRect();
            const sign = e.clientY < rect.top ? -1 : e.clientY > rect.bottom ? 1 : 0;
            if (sign) step(cursor + sign, sign);
            return;
          }
          const target = from.origin + (from.y - e.clientY) / from.step;
          const bounded = loop ? target : Math.max(0, Math.min(count - 1, target));
          // Search outwards from the finger, breaking ties in the drag direction.
          const forward = target > from.origin;
          const lower = forward ? Math.floor(bounded) : Math.ceil(bounded) - 1;
          const fraction = bounded - lower;
          const preferHigher = fraction > 0.5 || (fraction === 0.5 && forward);
          for (let n = 0; n < count; n++) {
            const left = lower - n, right = lower + 1 + n;
            for (const index of preferHigher ? [right, left] : [left, right]) {
              const item = itemAt(index);
              if (item && !item.disabled) return commit(index);
            }
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && gesture.current) {
            e.preventDefault();
            cancel();
            return;
          }
          const indices: Record<string, [number, number]> = {
            Home: [0, 1], End: [count - 1, -1],
            ArrowDown: [cursor + 1, 1], ArrowUp: [cursor - 1, -1],
            PageDown: [cursor + 5, 1], PageUp: [cursor - 5, -1],
          };
          if (Object.hasOwn(indices, e.key)) {
            e.preventDefault();
            step(...indices[e.key]);
          }
        }}
      >
        {rows.map((offset) => (
          <div key={offset} aria-hidden className={cn(row, !offset && "bg-selected")}>
            <span className="invisible">{itemAt(center + offset)?.label ?? "—"}</span>
          </div>
        ))}
        <div
          ref={track}
          aria-hidden
          data-slot="wheel-track"
          className="pointer-events-none absolute inset-0 flex flex-col gap-[inherit] overflow-hidden mask-t-from-80% mask-b-from-80%"
          onScrollEnd={() => { if (!gesture.current) move(false); }}
        >
          {rows.map((page) => (
            <div key={page} className="grid h-full min-w-0 shrink-0 grid-cols-1 grid-rows-3 gap-[inherit]">
              {rows.map((offset) => {
                const distance = page * 3 + offset;
                const item = itemAt(center + distance);
                return (
                  <div key={offset} className={cn(row,
                    "motion-safe:transition-colors motion-safe:duration-(--ds-duration-normal) motion-safe:ease-tactile",
                    !distance && "text-fg", item?.disabled && "text-fg-disabled line-through",
                  )}>
                    {(!page || moving || drag !== null) && (item?.label ?? (!distance ? "—" : ""))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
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
