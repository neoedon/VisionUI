"use client";

import * as React from "react";
import { formatDay, isDay, isTime } from "@/lib/civil-date";
import { useControlState } from "@/lib/control-state";
import { surfaceClasses } from "@/lib/utils";
import { Badge } from "./badge";
import { CloseButton } from "./button";
import { Calendar, useToday } from "./calendar";
import { useComponentClass } from "./component-defaults";
import { FieldMessage } from "./label";

type AgendaEntry = {
  id: string;
  date: string;
  time: string;
  title: string;
  detail?: string;
  tentative?: boolean;
};

type AgendaProps = {
  items?: readonly AgendaEntry[];
  locale?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (day: string) => void;
  onRemove?: (id: string) => void;
  emptyMessage?: string;
  disabled?: boolean;
};

function Agenda({
  items = [],
  locale = "en-US",
  value,
  defaultValue = "",
  onValueChange,
  onRemove,
  emptyMessage = "Nothing scheduled for this day.",
  disabled,
}: AgendaProps) {
  const defaults = useComponentClass("Agenda");
  const today = useToday();
  const [active, change] = useControlState(value, defaultValue, onValueChange);
  const date = active || today;
  const entries = items
    .filter((entry) => entry.date === date && isTime(entry.time))
    .sort((a, b) => a.time.localeCompare(b.time));
  const markers = Object.fromEntries(items.map((entry) => [entry.date, "Has events"]));
  if (!isDay(date)) return null;
  return (
    <section
      aria-label="Daily agenda"
      data-slot="agenda"
      className={surfaceClasses("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}
    >
      <Calendar
        view="week"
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
      {entries.length === 0 ? (
        <FieldMessage role="status">{emptyMessage}</FieldMessage>
      ) : (
        <ol className="grid min-w-0 gap-(--ds-space-2)">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex min-w-0 flex-wrap items-center gap-(--ds-space-2) rounded-lg bg-subtle p-(--ds-space-2)"
            >
              <time dateTime={date + "T" + entry.time} className="text-ui-sm text-fg-muted tabular-nums">
                {entry.time}
              </time>
              <div className="grid min-w-0 flex-1 gap-(--ds-space-1) wrap-anywhere">
                <span className="text-ui-sm text-fg">{entry.title}</span>
                {entry.detail && <span className="text-body-xs text-fg-muted">{entry.detail}</span>}
              </div>
              {entry.tentative && <Badge status="warning">Tentative</Badge>}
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
      )}
    </section>
  );
}

export { Agenda };
export type { AgendaEntry, AgendaProps };
