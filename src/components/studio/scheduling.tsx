"use client";

import * as React from "react";
import { Agenda, type AgendaEntry } from "@/components/ui/agenda";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { DateTimePicker } from "@/components/ui/date-picker";
import { Form } from "@/components/ui/form";
import { TextField } from "@/components/ui/field-controls";
import { FieldMessage } from "@/components/ui/label";
import { isDay, isTime } from "@/lib/civil-date";

export const sessionExamples: AgendaEntry[] = [
  { id: "review", date: "2028-02-24", time: "11:30", title: "Prototype review", detail: "Studio B", tentative: true },
  { id: "design", date: "2028-02-24", time: "09:00", title: "Design critique", detail: "Meeting room 2" },
  { id: "research", date: "2028-02-25", time: "10:30", title: "Research readout" },
];

export function Scheduling({ showAgenda = false }: { showAgenda?: boolean }) {
  const [entries, setEntries] = React.useState(sessionExamples);
  const [slot, setSlot] = React.useState({ date: sessionExamples[0].date, time: "10:00" });
  const [title, setTitle] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const clash = entries.some((item) => item.date === slot.date && item.time === slot.time);
  function add() {
    if (clash || !title.trim() || !isDay(slot.date) || !isTime(slot.time)) return;
    const entry = { ...slot, id: slot.date + "T" + slot.time, title: title.trim() };
    setEntries([...entries, entry]);
    setTitle("");
    setNotice("Added " + entry.title + " on " + slot.date + " at " + slot.time + ".");
  }
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Book a session</CardTitle>
          <CardDescription>Choose a day and start time. Bookings stay in this preview.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form onValidSubmit={add}>
            <DateTimePicker
              required
              value={slot}
              onValueChange={(next) => {
                setNotice("");
                setSlot(next);
              }}
            />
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
                  This time is booked. Choose another start time.
                </FieldMessage>
              )
            )}
            <Button type="submit" disabled={clash || !title.trim() || !isDay(slot.date) || !isTime(slot.time)}>
              Add session
            </Button>
          </Form>
        </CardContent>
      </Card>
      {showAgenda && (
        <Card>
          <CardHeader>
            <CardTitle>Schedule</CardTitle>
            <CardDescription>Select a day to review bookings.</CardDescription>
          </CardHeader>
          <CardContent>
            <Agenda
              items={entries}
              value={slot.date || sessionExamples[0].date}
              onValueChange={(date) => {
                setSlot({ ...slot, date });
                setNotice("");
              }}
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
