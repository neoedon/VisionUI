"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  asUTC,
  available,
  clampDay,
  formatDay,
  isDay,
  localDay,
  monthEnd,
  monthRows,
  monthStart,
  selectRange,
  shiftDays,
  shiftMonths,
  weekStart,
  type DateSpan,
  type DayLimits,
} from "@/lib/civil-date";
import { useControlState } from "@/lib/control-state";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { useComponentClass } from "./component-defaults";
import { FieldMessage } from "./label";

type ValueProps<T> = { value?: T; defaultValue?: T; onValueChange?: (value: T) => void };
type CalendarOptions = DayLimits & {
  label?: string;
  locale?: string;
  firstDay?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  fixedWeeks?: boolean;
  view?: "day" | "week" | "month";
  months?: 1 | 2 | 3;
  focusedDate?: string;
  defaultFocusedDate?: string;
  onFocusChange?: (day: string) => void;
  readOnly?: boolean;
  disabled?: boolean;
  showYearPicker?: boolean;
  intrinsic?: boolean;
  animated?: boolean;
  markers?: Record<string, string | readonly string[]> | ((day: string) => readonly string[]);
  previousIcon?: React.ReactNode;
  nextIcon?: React.ReactNode;
};

type CalendarProps = CalendarOptions &
  (({ multiple?: false } & ValueProps<string>) | ({ multiple: true } & ValueProps<string[]>));
type RangeCalendarProps = CalendarOptions & ValueProps<DateSpan>;

function subscribeDay(listener: () => void) {
  const timer = window.setInterval(listener, 60_000);
  return () => window.clearInterval(timer);
}

function useToday() {
  return React.useSyncExternalStore(subscribeDay, localDay, () => "");
}

function Calendar(props: CalendarProps) {
  const [single, setSingle] = useControlState(
    props.multiple ? undefined : props.value,
    (!props.multiple && props.defaultValue) || "",
    props.multiple ? undefined : props.onValueChange,
  );
  const [many, setMany] = useControlState(
    props.multiple ? props.value : undefined,
    (props.multiple && props.defaultValue) || [],
    props.multiple ? props.onValueChange : undefined,
  );
  const defaults = useComponentClass("Calendar");
  return (
    <DateGrid
      {...props}
      defaults={defaults}
      selected={props.multiple ? many : [single]}
      onPick={(day) => {
        if (!props.multiple) setSingle(day);
        else setMany(many.includes(day) ? many.filter((d) => d !== day) : [...many, day].sort());
      }}
    />
  );
}

function RangeCalendar(props: RangeCalendarProps) {
  const [span, change] = useControlState(
    props.value,
    props.defaultValue ?? { start: "", end: "" },
    props.onValueChange,
  );
  const [message, announce] = React.useState("");
  const base = useComponentClass("Calendar");
  const defaults = useComponentClass("Range calendar");
  return (
    <DateGrid
      {...props}
      defaults={cn(base, defaults)}
      selected={[span.start, span.end]}
      range
      message={message || (span.start && !span.end ? "Choose an end date." : "")}
      onPick={(day) => {
        const next = selectRange(span, day, props);
        announce(next ? "" : "This range includes an unavailable day. Choose another end date.");
        if (next) change(next);
      }}
    />
  );
}

type GridProps = CalendarOptions & {
  selected: string[];
  onPick: (day: string) => void;
  defaults: string | undefined;
  range?: boolean;
  multiple?: boolean;
  message?: string;
};

function DateGrid(props: GridProps) {
  const {
    selected,
    onPick,
    range,
    multiple,
    message,
    defaults,
    view = "month",
    locale = "en-US",
    firstDay = locale === "en-US" ? 0 : 1,
    readOnly,
    disabled,
    markers,
    showYearPicker,
  } = props;
  const today = useToday();
  const origin = props.defaultFocusedDate || selected.find(isDay) || today;
  const [focused, setFocused] = useControlState(props.focusedDate, "", props.onFocusChange);
  const cursor = clampDay(focused || origin, props);
  const host = React.useRef<HTMLDivElement>(null);
  const requested = React.useRef("");
  const [anchor, setAnchor] = React.useState("");
  const count = view === "month" ? (props.months ?? 1) : 1;
  const month = monthStart(cursor);
  const first = anchor && anchor <= month && month <= shiftMonths(anchor, count - 1) ? anchor : month;
  const week = cursor ? weekStart(cursor, firstDay) : "";
  const [start, end] = selected;
  // Keep only the adjacent frames. A quick reversal reuses the same keyed elements.
  const page = isDay(cursor) && view === "month" && count === 1 && props.animated !== false ? first : "";
  const [frame, setFrame] = React.useState({ current: page, previous: "" });
  if (page !== frame.current) setFrame({ current: page, previous: page && frame.current });
  const incoming = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    if (!frame.previous) return;
    let live = true;
    const transitions = incoming.current?.getAnimations() ?? [];
    // Reduced motion and zero-duration themes have no transitionend event.
    Promise.allSettled(transitions.map((item) => item.finished)).then(() => {
      if (live) setFrame({ current: frame.current, previous: "" });
    });
    return () => { live = false; };
  }, [frame]);
  const labels = React.useMemo(() => {
    const format = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale, {
        calendar: "gregory",
        timeZone: "UTC",
        ...options,
      });
    return {
      heading: format({ month: "long", year: "numeric" }),
      compact: format({ month: "short", year: showYearPicker && count === 1 ? undefined : "numeric" }),
      full: format({ dateStyle: "full" }),
      number: format({ day: "numeric" }),
      dayName: format({ weekday: "short" }),
      short: format({ weekday: "narrow" }),
    };
  }, [locale, showYearPicker, count]);

  React.useLayoutEffect(() => {
    const root = host.current;
    if (!root || !cursor) return;
    if (requested.current === cursor) {
      root.querySelector<HTMLButtonElement>('[data-day="' + cursor + '"]')?.focus();
      requested.current = "";
    }
    // Wait for the grid's final position before revealing an offscreen day.
    const target = !frame.previous && root.querySelector("[data-day]:focus");
    if (target && root.scrollWidth > root.clientWidth) target.scrollIntoView({ block: "nearest", inline: "center" });
  }, [cursor, first, view, frame.previous]);

  if (!isDay(cursor)) return null;

  function move(next: string, refocus = false, reset = false) {
    if (disabled) return;
    const day = clampDay(next, props);
    if (reset || count === 1) setAnchor(monthStart(day));
    else if (day < first) setAnchor(monthStart(day));
    else if (day > monthEnd(shiftMonths(first, count - 1))) setAnchor(monthStart(shiftMonths(day, 1 - count)));
    else setAnchor(first);
    if (refocus && cursor !== day) requested.current = day;
    if (cursor !== day) setFocused(day);
  }

  function keyDown(event: React.KeyboardEvent, day: string) {
    const backwards = getComputedStyle(event.currentTarget).direction === "rtl";
    const jumps: Record<string, () => string> = {
      ArrowLeft: () => shiftDays(day, backwards ? 1 : -1),
      ArrowRight: () => shiftDays(day, backwards ? -1 : 1),
      ArrowUp: () => shiftDays(day, -7),
      ArrowDown: () => shiftDays(day, 7),
      Home: () => weekStart(day, firstDay),
      End: () => shiftDays(weekStart(day, firstDay), 6),
      PageUp: () => shiftMonths(day, event.shiftKey ? -12 : -1),
      PageDown: () => shiftMonths(day, event.shiftKey ? 12 : 1),
    };
    if (Object.hasOwn(jumps, event.key)) {
      event.preventDefault();
      move(jumps[event.key](), true);
    }
  }

  const step = (n: number) =>
    view === "month" ? shiftMonths(cursor, n) : shiftDays(cursor, n * (view === "week" ? 7 : 1));
  const currentYear = Number(cursor.slice(0, 4));
  const fromYear = Math.max(1, props.min ? Number(props.min.slice(0, 4)) : currentYear - 100);
  const toYear = Math.min(9999, props.max ? Number(props.max.slice(0, 4)) : currentYear + 100);
  const heading = (period: string) => {
    if (view === "day") return labels.full.format(asUTC(cursor));
    if (showYearPicker && count === 1 && view === "month")
      return formatDay(period, locale, { month: "long", calendar: "gregory" });
    return labels.heading.format(asUTC(period));
  };
  const forward = first > frame.previous;
  const transition = "motion-safe:transition motion-safe:duration-(--ds-duration-normal) motion-safe:ease-tactile";
  const enter = frame.previous && (forward
    ? "motion-safe:starting:translate-x-1/4 rtl:motion-safe:starting:-translate-x-1/4 motion-safe:starting:opacity-0"
    : "motion-safe:starting:-translate-x-1/4 rtl:motion-safe:starting:translate-x-1/4 motion-safe:starting:opacity-0");
  const exit = cn(
    "pointer-events-none absolute inset-x-0 top-0 opacity-0 motion-reduce:hidden",
    forward ? "-translate-x-1/4 rtl:translate-x-1/4" : "translate-x-1/4 rtl:-translate-x-1/4",
  );
  const frames = frame.previous ? [frame.previous, first] : [first];
  const calendars = Array.from({ length: count }, (_, i) => shiftMonths(first, i)).filter(
    (v, i, a) => !i || v.slice(0, 7) !== a[i - 1].slice(0, 7),
  );
  const header = (n: -1 | 1) => (
    <Button
      type="button"
      iconOnly
      variant="neutral"
      mode="ghost"
      size="small"
      disabled={disabled || clampDay(step(n), props) === cursor}
      aria-label={(n < 0 ? "Previous " : "Next ") + view}
      onClick={() => move(step(n), false, true)}
    >
      {n < 0 ? (props.previousIcon ?? <ChevronLeft />) : (props.nextIcon ?? <ChevronRight />)}
    </Button>
  );
  const label = props.label ?? (range ? "Choose a date range" : multiple ? "Choose dates" : "Choose a date");
  return (
    <div
      ref={host}
      role="group"
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-slot={range ? "range-calendar" : "calendar"}
      className={cn(
        "flex w-full min-w-0 flex-col gap-(--ds-space-2) overflow-x-auto overscroll-contain scroll-p-2 rounded-xl bg-surface p-(--ds-space-3) text-ui-sm text-fg tabular-nums [scrollbar-width:thin]",
        !props.intrinsic && "@container/calendar",
        defaults,
      )}
    >
      <div className="sticky start-0 grid min-w-0 grid-cols-[auto_1fr_auto] items-center justify-items-center gap-(--ds-space-1)">
        {header(-1)}
        <div className="flex min-w-0 flex-wrap items-center justify-center gap-(--ds-space-1) text-center @max-3xs/calendar:contents">
          <span aria-live="polite" aria-atomic="true" className="relative grid min-w-0 overflow-clip text-center wrap-anywhere">
            {frames.map((period) => (
              <span key={period} aria-hidden={period !== first} className={cn(transition, period === first ? enter : exit)}>
                <span className={view === "month" ? "@max-3xs/calendar:sr-only" : undefined}>{heading(period)}</span>
                {view === "month" && (
                  <span aria-hidden className="hidden @max-3xs/calendar:block">
                    {labels.compact.format(asUTC(period))}
                  </span>
                )}
              </span>
            ))}
          </span>
          {showYearPicker && count === 1 && view === "month" && (
            <Select
              value={String(currentYear)}
              disabled={disabled}
              onValueChange={(y) => move(shiftMonths(cursor, (Number(y) - currentYear) * 12), false, true)}
            >
              <SelectTrigger size="small" aria-label="Year" className="w-fit @max-3xs/calendar:col-span-3 @max-3xs/calendar:order-last">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: Math.max(0, toYear - fromYear + 1) }, (_, i) => (
                  <SelectItem key={i + fromYear} value={String(i + fromYear)}>
                    {i + fromYear}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        {header(1)}
      </div>
      <div
        className={cn(
          "relative grid min-w-min grid-cols-[1fr] gap-(--ds-space-3)",
          frame.previous && "motion-safe:overflow-clip",
          count > 1 && "@xl/stage:grid-cols-2",
          count === 3 && "@3xl/stage:grid-cols-3",
        )}
      >
        {(frame.previous ? frames : calendars).map((period) => {
          const leaving = period === frame.previous;
          const rows =
            view === "week"
              ? [Array.from({ length: 7 }, (_, i) => shiftDays(week, i))]
              : view === "day"
                ? [[cursor]]
                : monthRows(period, firstDay, props.fixedWeeks ?? count > 1);
          const title = labels.heading.format(asUTC(period));
          const columns = view === "day" ? "grid-cols-1" : "grid-cols-7";
          return (
            <div
              key={period}
              ref={period === first ? incoming : undefined}
              inert={leaving}
              aria-hidden={leaving || undefined}
              role="grid"
              aria-label={title}
              aria-readonly={readOnly || undefined}
              aria-multiselectable={range || multiple || undefined}
              className={cn(
                "grid min-w-min grid-cols-[1fr] content-start gap-(--ds-space-1)",
                page && transition,
                leaving ? exit : enter,
              )}
            >
              {count > 1 && (
                <div role="presentation" className="text-center">
                  {title}
                </div>
              )}
              <div role="row" className={cn("grid text-center text-ui-xs text-fg-muted", columns)}>
                {Array.from({ length: view === "day" ? 1 : 7 }, (_, i) => {
                  const reference = asUTC(view === "day" ? cursor : shiftDays(week, i));
                  return (
                    <span key={i} role="columnheader" aria-label={labels.dayName.format(reference)}>
                      {labels.short.format(reference)}
                    </span>
                  );
                })}
              </div>
              {/* Let controls shrink to their columns. Only the compact layout needs the text's intrinsic width. */}
              <div role="rowgroup" className="grid min-w-0 auto-rows-fr gap-(--ds-space-1) @max-3xs/calendar:min-w-max">
                {rows.map((row, r) => (
                  <div key={r} role="row" className={cn("grid", columns)}>
                    {row.map((day, i) => {
                      if (!day) return <span role="gridcell" aria-disabled key={i} />;
                      const picked = selected.includes(day);
                      const inside = !!(range && start && end && day > start && day < end);
                      const blocked = !available(day, props);
                      const marker = typeof markers === "function" ? markers(day) : markers?.[day];
                      const events = typeof marker === "string" ? [marker] : marker;
                      const caption = labels.full.format(asUTC(day)) + (events?.length ? ", " + events.join(", ") : "");
                      return (
                        <div
                          key={i}
                          role="gridcell"
                          aria-selected={leaving ? undefined : picked || inside}
                          className="flex min-w-0 justify-center"
                        >
                          <Button
                            type="button"
                            size="small"
                            variant={picked ? "primary" : "neutral"}
                            mode={picked ? "solid" : "ghost"}
                            data-day={leaving ? undefined : day}
                            aria-label={caption}
                            aria-current={day === today ? "date" : undefined}
                            disabled={disabled}
                            aria-disabled={blocked || readOnly || undefined}
                            tabIndex={!leaving && cursor === day ? 0 : -1}
                            className={cn(
                              "h-(--ds-size-sm) min-h-min w-(--ds-size-sm) max-w-full min-w-min rounded-sm p-(--ds-space-1) focus-visible:z-10 @max-3xs/calendar:w-full",
                              markers && "flex-col gap-0",
                              !picked && !blocked && "text-fg",
                              inside && "bg-primary-subtle",
                              blocked && "cursor-not-allowed text-fg-disabled line-through",
                              day === today && !picked && "ring-(length:--ds-stroke) ring-inset ring-line-strong",
                            )}
                            onKeyDown={(event) => keyDown(event, day)}
                            onClick={() => {
                              move(day);
                              if (!blocked && !readOnly && !disabled) onPick(day);
                            }}
                          >
                            {labels.number.formatToParts(asUTC(day)).find(part => part.type === "day")?.value}
                            {markers && (
                              <span aria-hidden className="flex h-1 shrink-0 gap-(--ds-space-1)">
                                {events?.slice(0, 3).map((_, index) => (
                                  <span key={index} className="size-1 rounded-full bg-current" />
                                ))}
                              </span>
                            )}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {message && <FieldMessage role="status">{message}</FieldMessage>}
    </div>
  );
}

export { Calendar, RangeCalendar, useToday };
export type { CalendarOptions, CalendarProps, RangeCalendarProps };
