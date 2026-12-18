"use client";
import * as React from "react";
import { Widget } from "@/components/ui/charts";
import { PhoneNumberField, WheelDateTimePicker, validLocalNumber } from "@/components/ui/wheel";
import { SlideButton } from "@/components/ui/touch";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/surface";

export function CheckIn() {
  const [phone, change] = React.useState({ prefix: "+1", number: "" });
  const [slot, choose] = React.useState({ date: "2028-01-31", time: "09:00" });
  const [done, confirm] = React.useState(false);
  const valid = validLocalNumber(phone.number);
  return (
    <Widget title="Studio visit" description="This booking stays in the preview.">
      {done ? (
        <>
          <Typography variant="heading" role="status">
            Visit confirmed
          </Typography>
          <Typography>
            {phone.prefix} {phone.number} · {slot.date} at {slot.time}
          </Typography>
          <Button onClick={() => confirm(false)} size="small">
            Change visit
          </Button>
        </>
      ) : (
        <>
          <PhoneNumberField required value={phone} onValueChange={change} />
          <WheelDateTimePicker value={slot} onValueChange={choose} minuteStep={15} />
          <Typography>
            {slot.date} at {slot.time}
          </Typography>
          <SlideButton label="Confirm visit" disabled={!valid} onConfirm={() => confirm(true)} />
        </>
      )}
    </Widget>
  );
}
