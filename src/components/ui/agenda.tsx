"use client";

import * as React from "react";
import { Move, MoveVertical } from "lucide-react";
import {
  formatDay,
  localDay,
  localStamp,
  shiftTime,
  asUTC,
  validInterval,
  type DateTimeSpan,
  includesDay,
  isDay,
  isTime,
  shiftDays,
  weekStart,
  type LocalDateTime,
} from "@/lib/civil-date";
import { useControlState } from "@/lib/control-state";
import { cn, surfaceClasses } from "@/lib/utils";
import { Badge } from "./badge";
import { Navbar } from "./layout";
import { Surface, Typography } from "./surface";
import { Button, CloseButton } from "./button";
import { Calendar, useToday } from "./calendar";
import { useComponentClass } from "./component-defaults";
import { FieldMessage } from "./label";

type AgendaEntry = {
  id: string;
  date: string;
  time: string;
  end?: LocalDateTime;
  title: string;
  detail?: string;
  tentative?: boolean;
  allDay?: boolean;
};

type AgendaProps = {
  view?: AgendaView;
  defaultView?: AgendaView;
  onViewChange?: (view: AgendaView) => void;
  views?: readonly AgendaView[];
  dayDetails?: boolean;
  startHour?: number;
  endHour?: number;
  slotDuration?: number;
  onEventCreate?: (interval: DateTimeSpan) => void;
  onEventMove?: (entry: AgendaEntry) => void;
  onEventResize?: (entry: AgendaEntry) => void;
  selectedEventId?: string;
  onEventSelect?: (entry: AgendaEntry) => void;
  items?: readonly AgendaEntry[];
  locale?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (day: string) => void;
  onRemove?: (id: string) => void;
  emptyMessage?: string;
  disabled?: boolean;
};

type AgendaView = "list" | "day" | "week" | "month";
const timeMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
function addTime(from: LocalDateTime, offset: number) {
  return {
    date: shiftDays(from.date, Math.floor((timeMinutes(from.time) + offset) / 1440)),
    time: shiftTime(from.time, offset),
  };
}
function eventEnd(event: AgendaEntry, step: number) {
  return event.end ?? addTime(event, event.allDay ? 1440 : step);
}
function shiftEntry(event: AgendaEntry, to: LocalDateTime, step: number) {
  const end = eventEnd(event, step);
  const days = (asUTC(end.date).getTime() - asUTC(event.date).getTime()) / 86400000;
  return { ...event, ...to, end: addTime(to, days * 1440 + timeMinutes(end.time) - timeMinutes(event.time)) };
}
type DraftMove = {
  action: "create" | "move" | "resize";
  event?: AgendaEntry;
  start: LocalDateTime;
  target: LocalDateTime;
};
function AgendaSlots({
  days,
  value,
  items,
  startHour = 0,
  endHour = 24,
  slotDuration = 60,
  locale,
  disabled,
  onEventCreate,
  onEventMove,
  onEventResize,
  onEventSelect,
  selectedEventId,
  onRemove,
}: AgendaProps & { days: string[]; items: readonly AgendaEntry[]; locale: string }) {
  const [drag, update] = React.useState<DraftMove | null>(null);
  const [now, tick] = React.useState<Date | null>(null);
  React.useEffect(() => {
    const sync = () => tick(new Date());
    sync();
    const timer = setInterval(sync, 60000);
    return () => clearInterval(timer);
  }, []);
  const step = Number.isFinite(slotDuration) && slotDuration >= 1 ? Math.round(slotDuration) : 60;
  const from = Math.max(0, Math.min(23, Math.floor(startHour))) * 60;
  const to = Math.max(from + 1, Math.min(24, Math.ceil(endHour)) * 60);
  const slots = Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => shiftTime("00:00", from + i * step));
  const region = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const node = region.current;
    const column = node?.querySelector<HTMLElement>('[data-slotday="' + value + '"]');
    if (node && column) {
      const center = column.getBoundingClientRect().left - node.getBoundingClientRect().left + column.offsetWidth / 2;
      node.scrollLeft += center - node.clientWidth / 2;
    }
  }, [value, days.length]);
  const [message, say] = React.useState("");
  function finish({ action, event, start, target }: DraftMove) {
    if (disabled) return;
    if (action === "create") {
      const [a, b] = localStamp(target) < localStamp(start) ? [target, start] : [start, target];
      onEventCreate?.({ start: a, end: addTime(b, step) });
      say("Created " + a.date + " " + a.time);
    } else if (event && action === "move") {
      const next = shiftEntry(event, target, step);
      if (validInterval({ start: next, end: next.end })) {
        onEventMove?.(next);
        say("Moved " + event.title + " to " + target.date + " " + target.time);
      }
    } else if (event) {
      const end = addTime(target, step);
      if (validInterval({ start: event, end })) {
        onEventResize?.({ ...event, end });
        say("Ends " + end.date + " " + end.time);
      } else say("End must follow start");
    }
    update(null);
  }
  function gesture(action: DraftMove["action"], start: LocalDateTime, event?: AgendaEntry) {
    return {
      onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
        if (e.button !== 0 || !e.isPrimary || disabled) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        update({ action, start, event, target: start });
      },
      className: action === "create" ? "touch-auto" : "touch-none",
      onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
        if (e.key === "Escape") {
          update(null);
          return;
        }
        const delta: Record<string, number> = { ArrowDown: step, ArrowUp: -step, ArrowRight: 1440, ArrowLeft: -1440 };
        if (!Object.hasOwn(delta, e.key)) return;
        e.preventDefault();
        if (event) finish({ action, start, event, target: addTime(start, delta[e.key]) });
        else
          region.current
            ?.querySelector<HTMLButtonElement>('[data-create="' + localStamp(addTime(start, delta[e.key])) + '"]')
            ?.focus();
      },
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        if (e.detail === 0)
          finish({ action, start, event, target: action === "resize" ? addTime(start, step) : start });
      },
    };
  }
  return (
    <div
      ref={region}
      role="group"
      aria-label="Time slots"
      className="grid max-h-96 min-w-0 grid-cols-1 gap-(--ds-space-2) overflow-auto overscroll-contain"
      onPointerCancel={() => update(null)}
      onPointerMove={(e) => {
        if (!drag) return;
        const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-timeslot]");
        if (!cell || !region.current?.contains(cell)) return;
        const [date, time] = cell.dataset.timeslot!.split("T");
        if (localStamp(drag.target) !== cell.dataset.timeslot) update({ ...drag, target: { date, time } });
      }}
      onPointerUp={(e) => {
        if (!drag) return;
        const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-timeslot]");
        if (cell && region.current?.contains(cell)) {
          const [date, time] = cell.dataset.timeslot!.split("T");
          if (drag.action === "create" || localStamp(drag.start) !== cell.dataset.timeslot)
            finish({ ...drag, target: { date, time } });
        }
        update(null);
      }}
    >
      <div
        className="grid w-max min-w-full auto-cols-fr grid-flow-col gap-(--ds-space-2)"
        style={{ gridTemplateRows: "repeat(" + (slots.length + 1) + ",auto)" }}
      >
        {days.map((date) => {
          const events = items.filter((item) => includesDay({ start: item, end: eventEnd(item, step) }, date));
          const weekend = [0, 6].includes(asUTC(date).getUTCDay());
          return (
            <div
              key={date}
              data-slotday={date}
              style={{ gridRow: "1 / -1" }}
              className={cn(
                "grid grid-rows-subgrid min-w-32 gap-(--ds-space-1) rounded-lg p-(--ds-space-1)",
                weekend && "bg-subtle",
              )}
            >
              <div className="sticky top-0 z-10 grid gap-(--ds-space-1) rounded-lg bg-surface p-(--ds-space-2)">
                <Typography variant="label">{formatDay(date, locale, { weekday: "short", day: "numeric" })}</Typography>
                {events
                  .filter((event) => event.allDay)
                  .map((ev) => (
                    <Button
                      key={ev.id}
                      type="button"
                      size="small"
                      layout="row"
                      variant="neutral"
                      mode="outline"
                      disabled={disabled}
                      onClick={() => onEventSelect?.(ev)}
                    >
                      {ev.title}
                    </Button>
                  ))}
              </div>
              {slots.map((time) => {
                const start = { date, time },
                  stamp = localStamp(start);
                const current =
                  now &&
                  localDay(now) === date &&
                  timeMinutes(time) <= now.getHours() * 60 + now.getMinutes() &&
                  now.getHours() * 60 + now.getMinutes() < timeMinutes(time) + step;
                const highlight =
                  drag &&
                  (drag.action === "create"
                    ? [localStamp(drag.start), localStamp(drag.target)]
                        .sort()
                        .every((x, i) => (i ? x >= stamp : x <= stamp))
                    : stamp === localStamp(drag.target));
                return (
                  <div
                    key={time}
                    data-timeslot={stamp}
                    className={cn(
                      "grid min-w-0 gap-(--ds-space-1) rounded-lg p-(--ds-space-1)",
                      highlight ? "bg-selected" : current ? "bg-primary-subtle" : "bg-surface",
                    )}
                  >
                    <Button
                      type="button"
                      size="small"
                      layout="row"
                      mode="ghost"
                      variant="neutral"
                      disabled={disabled || !onEventCreate}
                      aria-label={"Create " + date + " " + time}
                      data-create={stamp}
                      {...gesture("create", start)}
                    >
                      {time}
                      {current && <Badge>Now</Badge>}
                    </Button>
                    {events
                      .filter(
                        (item) =>
                          !item.allDay &&
                          (item.date === date ? timeMinutes(item.time) : 0) >= timeMinutes(time) &&
                          (item.date === date ? timeMinutes(item.time) : 0) < timeMinutes(time) + step,
                      )
                      .map((item) => (
                        <Surface key={item.id} tone="raised" className="max-w-48">
                          <Button
                            type="button"
                            size="small"
                            layout="row"
                            variant="neutral"
                            mode={item.id === selectedEventId ? "soft" : "ghost"}
                            aria-pressed={item.id === selectedEventId}
                            disabled={disabled}
                            onClick={() => onEventSelect?.(item)}
                          >
                            {item.title}
                          </Button>
                          <Typography variant="caption">
                            {item.time} – {eventEnd(item, step).time}
                          </Typography>
                          <div className="flex flex-wrap gap-(--ds-space-1)">
                            {onEventMove && (
                              <Button
                                type="button"
                                iconOnly
                                size="small"
                                mode="ghost"
                                variant="neutral"
                                disabled={disabled}
                                aria-label={"Move " + item.title}
                                tooltip="Drag or use arrows to move"
                                {...gesture("move", { date: item.date, time: item.time }, item)}
                              >
                                <Move />
                              </Button>
                            )}
                            {onEventResize && (
                              <Button
                                type="button"
                                iconOnly
                                size="small"
                                mode="ghost"
                                variant="neutral"
                                disabled={disabled}
                                aria-label={"Resize " + item.title}
                                tooltip="Drag or use arrows to change end"
                                {...gesture("resize", addTime(eventEnd(item, step), -step), item)}
                              >
                                <MoveVertical />
                              </Button>
                            )}
                            {onRemove && (
                              <CloseButton
                                type="button"
                                disabled={disabled}
                                aria-label={"Remove " + item.title}
                                onClick={() => onRemove(item.id)}
                              />
                            )}
                          </div>
                        </Surface>
                      ))}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <span className="sr-only" role="status">
        {message}
      </span>
    </div>
  );
}

function onDay(entry: AgendaEntry, day: string) {
  if (!entry.end) return entry.date === day && isTime(entry.time);
  if (entry.date > day || entry.end.date < day) return false;
  return includesDay({ start: entry, end: entry.end }, day);
}

function AgendaMonth({
  date,
  locale,
  markers,
  disabled,
  select,
  count,
  children,
}: React.PropsWithChildren<{
  date: string;
  locale: string;
  markers: (day: string) => string[];
  disabled?: boolean;
  select: (date: string) => void;
  count: number;
}>) {
  // Browsing a month must not edit a linked booking until a day is activated.
  const [panel, setPanel] = React.useState({ date, cursor: date, open: false });
  if (panel.date !== date || (disabled && panel.open)) setPanel({ date, cursor: date, open: false });
  const { cursor, open } = panel;
  const title = formatDay(date, locale, { dateStyle: "full" });
  const heading = React.useId();
  const calendar = React.useRef<HTMLDivElement>(null);
  const close = React.useRef<HTMLButtonElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const restore = React.useRef(false);
  React.useLayoutEffect(() => {
    if (open) {
      content.current?.scrollTo({ top: 0 });
      close.current?.focus();
    } else if (restore.current) {
      restore.current = false;
      calendar.current?.querySelector<HTMLButtonElement>('[data-day][tabindex="0"]')?.focus();
    }
  }, [open]);
  // Removing the focused session can otherwise leave Escape without a target.
  React.useLayoutEffect(() => {
    if (open && document.activeElement === document.body) close.current?.focus();
  }, [open, count]);
  function dismiss() {
    restore.current = true;
    setPanel({ ...panel, open: false });
  }
  return (
    <div className="relative min-w-0">
      <div
        ref={calendar}
        inert={open}
        aria-hidden={open}
        className={cn(
          "motion-safe:transition-opacity motion-safe:duration-(--ds-duration-normal) motion-safe:ease-tactile",
          open && "opacity-0",
        )}
      >
        <Calendar
          label="Schedule dates"
          locale={locale}
          disabled={disabled}
          value={date}
          fixedWeeks
          focusedDate={cursor}
          markers={markers}
          onFocusChange={(day) => setPanel({ ...panel, cursor: day })}
          onValueChange={(day) => {
            setPanel({ date: day, cursor: day, open: true });
            select(day);
          }}
        />
      </div>
      <Surface
        data-slot="agenda-day"
        role="region"
        aria-labelledby={heading}
        inert={!open}
        aria-hidden={!open}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || event.defaultPrevented) return;
          event.preventDefault();
          event.stopPropagation();
          dismiss();
        }}
        className={cn(
          "absolute inset-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)]",
          "motion-safe:duration-(--ds-duration-normal) motion-safe:ease-tactile",
          open
            ? "motion-safe:transition-[opacity,scale]"
            : "invisible opacity-0 motion-safe:scale-(--ds-press-scale) motion-safe:transition-[opacity,scale,visibility]",
        )}
      >
        <div className="flex min-w-0 items-center gap-(--ds-space-2)">
          <h4 id={heading} aria-label={title} className="min-w-0 flex-1 text-ui-md wrap-anywhere">
            {formatDay(date, locale, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
          </h4>
          <Badge status="neutral">{count}</Badge>
          <CloseButton ref={close} type="button" aria-label="Close day details" onClick={dismiss} />
        </div>
        <div ref={content} className="min-h-0 min-w-0 overflow-y-auto overscroll-contain scroll-p-2">
          {children}
        </div>
      </Surface>
    </div>
  );
}

function Agenda({
  items = [],
  locale = "en-US",
  value,
  defaultValue = "",
  onValueChange,
  onRemove,
  emptyMessage = "Nothing scheduled for this day.",
  disabled,
  views,
  dayDetails = false,
  view,
  defaultView = "list",
  onViewChange,
  ...actions
}: AgendaProps) {
  const defaults = useComponentClass("Agenda");
  const today = useToday();
  const [mode, switchTo] = useControlState(view, defaultView, onViewChange);
  const [active, change] = useControlState(value, defaultValue, onValueChange);
  const date = active || today;
  const ordered = React.useMemo(
    () => [...items].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)),
    [items],
  );
  if (!isDay(date)) return null;
  // Resolve both visible months during a transition, including overnight events.
  const markers = (day: string) => ordered.filter((item) => onDay(item, day)).map((item) => item.title);
  const entries = ordered.filter((entry) => onDay(entry, date));
  const start = weekStart(date, locale === "en-US" ? 0 : 1);
  const days = Array.from({ length: 7 }, (_, i) => shiftDays(start, i));
  const list =
    entries.length === 0 ? (
      <FieldMessage role="status">{emptyMessage}</FieldMessage>
    ) : (
      <ol className="@container/events grid min-w-0 gap-(--ds-space-2)">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="flex min-w-0 items-start gap-(--ds-space-2) rounded-lg bg-subtle p-(--ds-space-2) @sm/events:items-center"
          >
            <div className="flex min-w-0 flex-1 flex-col items-start gap-(--ds-space-2) @sm/events:flex-row @sm/events:items-center">
              <span className="text-ui-sm text-fg-muted tabular-nums">
                <time dateTime={entry.date + "T" + entry.time}>
                  {entry.allDay ? "All day" : date === entry.date ? entry.time : "00:00"}
                </time>
                {entry.end && !entry.allDay && (
                  <>
                    {" "}
                    –{" "}
                    <time dateTime={entry.end.date + "T" + entry.end.time}>
                      {date === entry.end.date ? entry.end.time : "24:00"}
                    </time>
                  </>
                )}
              </span>
              <div className="grid min-w-0 flex-1 gap-(--ds-space-1) wrap-anywhere">
                {actions.onEventSelect ? (
                  <Button
                    type="button"
                    layout="row"
                    variant="neutral"
                    mode={actions.selectedEventId === entry.id ? "soft" : "ghost"}
                    disabled={disabled}
                    onClick={() => actions.onEventSelect?.(entry)}
                  >
                    {entry.title}
                  </Button>
                ) : (
                  <span className="text-ui-sm text-fg">{entry.title}</span>
                )}
                {entry.detail && <span className="text-body-xs text-fg-muted">{entry.detail}</span>}
              </div>
              {entry.tentative && <Badge status="warning">Tentative</Badge>}
            </div>
            {onRemove && (
              <CloseButton
                disabled={disabled}
                aria-label={"Remove " + entry.title}
                onClick={() => onRemove(entry.id)}
              />
            )}
          </li>
        ))}
      </ol>
    );
  return (
    <section
      aria-label="Daily agenda"
      data-slot="agenda"
      className={surfaceClasses("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}
    >
      {views && (
        <Navbar
          label="Agenda view"
          segmented
          value={mode}
          onValueChange={(v) => switchTo(v as AgendaView)}
          items={views.map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1), disabled }))}
        />
      )}
      {mode === "month" && dayDetails ? (
        <AgendaMonth date={date} locale={locale} markers={markers} disabled={disabled} count={entries.length} select={change}>
          {list}
        </AgendaMonth>
      ) : (
        <>
          <Calendar
            view={mode === "month" ? "month" : "week"}
            label="Schedule dates"
            locale={locale}
            disabled={disabled}
            value={date}
            focusedDate={date}
            onFocusChange={change}
            markers={markers}
          />
          <div className="flex flex-wrap items-center justify-between gap-(--ds-space-2)">
            <h4 aria-live="polite" className="text-ui-sm text-fg">
              {formatDay(date, locale, { weekday: "long", month: "short", day: "numeric" })}
            </h4>
            <Badge status="neutral">{entries.length}</Badge>
          </div>
          {mode === "day" || mode === "week" ? (
            <AgendaSlots
              {...actions}
              value={date}
              items={items}
              locale={locale}
              days={mode === "day" ? [date] : days}
              disabled={disabled}
              onRemove={onRemove}
            />
          ) : list}
        </>
      )}
    </section>
  );
}

export { Agenda };
export type { AgendaEntry, AgendaProps };
