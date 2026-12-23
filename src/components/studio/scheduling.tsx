"use client";

import * as React from "react";
import { Agenda, type AgendaEntry } from "@/components/ui/agenda";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { DatePicker, DateTimeRangePicker, TimeRangePicker } from "@/components/ui/date-picker";
import { Form } from "@/components/ui/form";
import { ControlField, TextField } from "@/components/ui/field-controls";
import { FieldMessage } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { localStamp, overlaps, shiftDays, validInterval, type DateTimeSpan } from "@/lib/civil-date";

type Booking = AgendaEntry & { end: DateTimeSpan["end"] };
export const sessionExamples: Booking[] = [
  {
    id: "review",
    date: "2028-02-24",
    time: "11:30",
    end: { date: "2028-02-24", time: "12:00" },
    title: "Prototype review",
    detail: "Studio B",
    tentative: true,
  },
  {
    id: "design",
    date: "2028-02-24",
    time: "09:00",
    end: { date: "2028-02-24", time: "10:00" },
    title: "Design critique",
    detail: "Meeting room 2",
  },
  {
    id: "research",
    date: "2028-02-25",
    time: "10:30",
    end: { date: "2028-02-25", time: "11:00" },
    title: "Research readout",
  },
];

export function Scheduling({ showAgenda = false }: { showAgenda?: boolean }) {
  const first = sessionExamples[0].date;
  const [entries, setEntries] = React.useState(sessionExamples);
  const [slot, setSlot] = React.useState<DateTimeSpan>({
    start: { date: first, time: "10:00" },
    end: { date: first, time: "11:00" },
  });
  const [multiple, setMultiple] = React.useState(false);
  const [day, view] = React.useState(first);
  const [title, setTitle] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const { start, end } = slot;
  const clash = entries.find((item) => overlaps(slot, { start: item, end: item.end }));
  const ready = !!title.trim() && validInterval(slot) && !clash;
  function update(next: DateTimeSpan) {
    setSlot(next);
    if (next.start.date) view(next.start.date);
    setNotice("");
  }
  function changeDay(date: string) {
    update({ start: { ...start, date }, end: { ...end, date } });
  }
  function add() {
    if (!ready) return;
    const entry = { ...start, end, id: localStamp(start), title: title.trim() };
    setEntries([...entries, entry]);
    view(start.date);
    setTitle("");
    const finish = start.date === end.date ? end.time : end.date + " " + end.time;
    setNotice("Added " + entry.title + " · " + start.date + " " + start.time + " – " + finish);
  }
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Book a session</CardTitle>
          <CardDescription>Choose a start and end time. Bookings stay in this preview.</CardDescription>
          <ControlField label="Across dates" direction="start">
            <Switch
              size="sm"
              checked={multiple}
              onCheckedChange={(next) => {
                setMultiple(next);
                update({ start, end: { ...end, date: next && start.date ? shiftDays(start.date, 1) : start.date } });
              }}
            />
          </ControlField>
        </CardHeader>
        <CardContent>
          <Form onValidSubmit={add}>
            {multiple ? (
              <DateTimeRangePicker required name="session" value={slot} onValueChange={update} />
            ) : (
              <>
                <DatePicker required label="Date" name="date" value={start.date} onValueChange={changeDay} />
                <TimeRangePicker
                  required
                  name="session"
                  value={{ start: start.time, end: end.time }}
                  onValueChange={(times) =>
                    update({ start: { ...start, time: times.start }, end: { ...end, time: times.end } })
                  }
                />
              </>
            )}
            <TextField
              label="Session name"
              required
              value={title}
              placeholder="e.g. Product demo"
              onChange={(e) => {
                setNotice("");
                setTitle(e.target.value);
              }}
            />
            {notice ? (
              <FieldMessage role="status">{notice}</FieldMessage>
            ) : (
              clash && (
                <FieldMessage hasError role="alert">
                  Overlaps {clash.title} · {clash.date} {clash.time} –{" "}
                  {clash.end.date !== clash.date && clash.end.date + " "}
                  {clash.end.time}
                </FieldMessage>
              )
            )}
            <Button type="submit" disabled={!ready}>
              Add session
            </Button>
          </Form>
        </CardContent>
      </Card>
      {showAgenda && (
        <Card>
          <CardHeader>
            <CardTitle>Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <Agenda
              views={["list", "month"]}
              dayDetails
              items={entries}
              value={day}
              onValueChange={multiple ? view : changeDay}
              onRemove={(id) => {
                setEntries(entries.filter((e) => e.id !== id));
                setNotice("Session removed.");
              }}
            />
          </CardContent>
        </Card>
      )}
    </>
  );
}
