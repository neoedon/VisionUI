"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, CalendarPlus, Settings } from "lucide-react";
import { Agenda, type AgendaEntry } from "@/components/ui/agenda";
import { Button } from "@/components/ui/button";
import { Calendar, RangeCalendar } from "@/components/ui/calendar";
import { DateField, TimeField } from "@/components/ui/date-field";
import {
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  DateTimeRangePicker,
  TimePicker,
  TimeRangePicker,
} from "@/components/ui/date-picker";
import { FieldMessage, Label } from "@/components/ui/label";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { asUTC, type DateSpan } from "@/lib/civil-date";
import type { Samples } from "../component-samples";
import { sessionExamples } from "../scheduling";

const focus = "2028-02-24";
const span = { start: "2028-02-24", end: "2028-02-28" };
const hours = { start: "09:00", end: "10:30" };
const overnight = { start: { date: focus, time: "22:00" }, end: { date: "2028-02-25", time: "01:30" } };
const markers = { "2028-02-16": "Team lunch", "2028-02-24": ["Design critique", "Prototype review"], "2028-02-29": "Release" };
const weekend = (day: string) => [0, 6].includes(asUTC(day).getUTCDay());

function Planner() {
  const [items, set] = React.useState<AgendaEntry[]>([
    { id: "all", date: focus, time: "00:00", title: "Launch day", allDay: true },
    { id: "design", date: focus, time: "10:00", title: "Design review", end: { date: focus, time: "10:30" } },
  ]);
  const [id, select] = React.useState("");
  const replace = (event: AgendaEntry) => set((prev) => prev.map((item) => (item.id === event.id ? event : item)));
  const revision = React.useRef(0);
  return (
    <Agenda
      defaultValue={focus}
      defaultView="day"
      views={["day", "week", "month", "list"]}
      items={items}
      startHour={9}
      endHour={18}
      slotDuration={30}
      onEventSelect={(event) => select(event.id)}
      selectedEventId={id}
      onEventCreate={({ start, end }) => {
        const next = { ...start, id: String(++revision.current), title: "Session " + revision.current, end };
        set((prev) => [...prev, next]);
        select(next.id);
      }}
      onEventMove={replace}
      onEventResize={replace}
      onRemove={(key) => set((prev) => prev.filter((e) => e.id !== key))}
    />
  );
}

function ControlledCalendar() {
  const [date, select] = React.useState(focus);
  return (
    <>
      <Calendar label="Project start" value={date} onValueChange={select} />
      <FieldMessage role="status">Start date · {date}</FieldMessage>
    </>
  );
}

function Availability() {
  const [days, select] = React.useState([focus, "2028-02-25"]);
  return (
    <>
      <Calendar label="Availability" multiple value={days} onValueChange={select} defaultFocusedDate={focus} />
      <FieldMessage role="status">{days.length ? days.join(" · ") : "Choose your available days"}</FieldMessage>
    </>
  );
}

function ControlledRange() {
  const [dates, change] = React.useState<DateSpan>(span);
  return (
    <>
      <RangeCalendar label="Project window" value={dates} onValueChange={change} />
      <FieldMessage role="status">
        {dates.start} → {dates.end || "…"}
      </FieldMessage>
    </>
  );
}

function EditableAgenda() {
  const [items, update] = React.useState(sessionExamples);
  return (
    <Agenda items={items} defaultValue={focus} onRemove={(id) => update(items.filter((item) => item.id !== id))} />
  );
}

function Reminders({ side = "bottom" }: { side?: "top" | "bottom" | "left" | "right" }) {
  const id = React.useId();
  const [enabled, set] = React.useState(true);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="small" variant="neutral" mode="raised">
          <Settings />
          Reminders
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Session reminders" side={side}>
        <Label htmlFor={id}>
          <Switch id={id} checked={enabled} onCheckedChange={set} />
          Session reminders
        </Label>
        <FieldMessage>{enabled ? "15 minutes before the call" : "Reminders are off"}</FieldMessage>
        <PopoverClose asChild>
          <Button size="small" variant="neutral" mode="raised">
            Done
          </Button>
        </PopoverClose>
      </PopoverContent>
    </Popover>
  );
}

export const temporalSamples = {
  Calendar: {
    wide: true,
    usage: <Calendar defaultValue={focus} fixedWeeks showYearPicker markers={markers} />,
    examples: [
      { label: "Controlled selection", content: <ControlledCalendar /> },
      { label: "Choose several days", content: <Availability /> },
      {
        label: "Bookable weekdays · February 21–29",
        content: <Calendar defaultFocusedDate={focus} min="2028-02-21" max="2028-02-29" unavailable={weekend} />,
      },
      {
        label: "Year navigation · leap day",
        content: <Calendar defaultValue="2028-02-29" showYearPicker min="2020-01-01" max="2040-12-31" />,
      },
      { label: "Two consecutive months", content: <Calendar months={2} defaultValue={focus} /> },
      {
        label: "Week · Monday first",
        content: <Calendar view="week" firstDay={1} defaultValue={focus} markers={markers} />,
      },
      {
        label: "Day · custom navigation",
        content: <Calendar view="day" defaultValue={focus} previousIcon={<ArrowLeft />} nextIcon={<ArrowRight />} />,
      },
      {
        label: "Localized dates · Chinese, fixed six weeks",
        content: <Calendar locale="zh-CN" fixedWeeks defaultValue={focus} />,
      },
      { label: "Read-only · browse the month", content: <Calendar readOnly defaultValue={focus} /> },
      { label: "Disabled", content: <Calendar disabled defaultValue={focus} /> },
    ],
  },
  "Range calendar": {
    wide: true,
    usage: <RangeCalendar defaultValue={span} />,
    examples: [
      { label: "Controlled range", content: <ControlledRange /> },
      {
        label: "Cross a month boundary",
        content: <RangeCalendar months={2} defaultValue={{ ...span, end: "2028-03-02" }} />,
      },
      {
        label: "Exclude weekends from the entire range",
        content: <RangeCalendar defaultFocusedDate={focus} unavailable={weekend} />,
      },
      { label: "Read-only booking", content: <RangeCalendar defaultValue={span} readOnly /> },
      { label: "Disabled dates", content: <RangeCalendar defaultValue={span} disabled /> },
    ],
  },
  "Date field": {
    wide: true,
    usage: <DateField defaultValue={focus} label="Start date" />,
    examples: [
      {
        label: "Required · calendar limits",
        content: <DateField required min="2028-01-01" max="2028-12-31" description="Enter a date in 2028." />,
      },
      {
        label: "Invalid leap day",
        content: <DateField defaultValue="2027-02-29" error="February 2027 has 28 days." readOnly />,
      },
      { label: "Disabled", content: <DateField disabled defaultValue={focus} /> },
    ],
  },
  "Time field": {
    wide: true,
    usage: <TimeField label="Start time" defaultValue="09:30" />,
    examples: [
      {
        label: "Shift minutes with arrow keys",
        content: <TimeField step={15} defaultValue="11:45" description="Edit minutes in 15-minute steps." />,
      },
      { label: "Opening hours", content: <TimeField min="09:00" max="17:00" required /> },
      { label: "Disabled", content: <TimeField defaultValue="18:00" disabled /> },
    ],
  },
  "Date picker": {
    wide: true,
    usage: <DatePicker label="Delivery date" defaultValue={focus} />,
    examples: [
      { label: "Start and end dates with times", content: <DateTimeRangePicker defaultValue={overnight} /> },
      {
        label: "Weekdays only",
        content: (
          <DatePicker
            label="Visit"
            unavailable={weekend}
            defaultFocusedDate={focus}
            description="Weekends are closed."
          />
        ),
      },
      {
        label: "Localized calendar and year menu",
        content: <DatePicker locale="fr-FR" label="Date de départ" showYearPicker defaultValue={focus} />,
      },
      { label: "Read-only", content: <DatePicker defaultValue={focus} readOnly /> },
      { label: "Disabled", content: <DatePicker defaultValue={focus} disabled /> },
    ],
  },
  "Date range picker": {
    wide: true,
    usage: <DateRangePicker label="Stay" defaultValue={span} />,
    examples: [
      { label: "Two months · cancel with Escape", content: <DateRangePicker months={2} defaultFocusedDate={focus} /> },
      { label: "Dates with start and end times", content: <DateTimeRangePicker defaultValue={overnight} /> },
      {
        label: "Business days only",
        content: <DateRangePicker label="Sprint" unavailable={weekend} defaultFocusedDate={focus} />,
      },
      { label: "Confirmed dates", content: <DateRangePicker readOnly defaultValue={span} /> },
      { label: "Disabled", content: <DateRangePicker disabled defaultValue={span} /> },
    ],
  },
  "Time picker": {
    wide: true,
    usage: <TimePicker label="Check-in" defaultValue="14:30" />,
    examples: [
      { label: "Start and end on the same day", content: <TimeRangePicker defaultValue={hours} /> },
      {
        label: "Half-hour intervals",
        content: <TimePicker defaultValue="12:00" minuteStep={30} min="09:30" max="17:00" />,
      },
      { label: "Disabled", content: <TimePicker disabled defaultValue="09:00" /> },
    ],
  },
  "Time range picker": {
    wide: true,
    usage: <TimeRangePicker defaultValue={hours} />,
    examples: [
      {
        label: "Business hours · 30-minute steps",
        content: <TimeRangePicker min="09:00" max="18:00" minuteStep={30} />,
      },
      { label: "Finish after the start", content: <TimeRangePicker defaultValue={{ start: "12:00", end: "11:30" }} /> },
      { label: "Read-only", content: <TimeRangePicker readOnly defaultValue={hours} /> },
    ],
  },
  "Date and time range picker": {
    wide: true,
    usage: <DateTimeRangePicker defaultValue={overnight} />,
    examples: [
      {
        label: "Same day",
        content: (
          <DateTimeRangePicker
            defaultValue={{ start: { date: focus, time: hours.start }, end: { date: focus, time: hours.end } }}
          />
        ),
      },
      {
        label: "Weekdays only",
        content: <DateTimeRangePicker unavailable={weekend} defaultFocusedDate={focus} minuteStep={5} />,
      },
      { label: "Disabled", content: <DateTimeRangePicker disabled defaultValue={overnight} /> },
    ],
  },
  "Date and time picker": {
    wide: true,
    usage: <DateTimePicker defaultValue={{ date: focus, time: "10:00" }} />,
    examples: [
      {
        label: "Weekdays with five-minute intervals",
        content: <DateTimePicker minuteStep={5} unavailable={weekend} />,
      },
      { label: "Read-only", content: <DateTimePicker readOnly defaultValue={{ date: focus, time: "14:00" }} /> },
    ],
  },
  Agenda: {
    wide: "full",
    usage: <Agenda defaultView="month" dayDetails defaultValue={focus} items={sessionExamples} />,
    examples: [
      { label: "Drag to book, move or resize", content: <Planner /> },
      { label: "Remove sessions", content: <EditableAgenda /> },
      { label: "Empty day", content: <Agenda defaultValue="2028-02-26" items={sessionExamples} /> },
      {
        label: "Localized, locked schedule",
        content: <Agenda locale="fr-FR" disabled defaultValue={focus} items={sessionExamples} />,
      },
    ],
  },
  Popover: {
    usage: <Reminders />,
    examples: [
      { label: "Open above", content: <Reminders side="top" /> },
      { label: "Open beside the button", content: <Reminders side="right" /> },
      {
        label: "Accessible trigger",
        content: (
          <Popover>
            <PopoverTrigger asChild>
              <Button size="small" variant="neutral" mode="raised" iconOnly aria-label="Show next date">
                <CalendarPlus />
              </Button>
            </PopoverTrigger>
            <PopoverContent aria-label="Next date">Next session · February 24</PopoverContent>
          </Popover>
        ),
      },
    ],
  },
} satisfies Record<string, Samples>;
