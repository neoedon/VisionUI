"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TextField } from "@/components/ui/field-controls";
import { Form } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Surface, Typography } from "@/components/ui/surface";
import { Switch } from "@/components/ui/switch";

const sampleEmail = "maya@example.com";
export default function WeeklyReport() {
  const [email, setEmail] = React.useState(sampleEmail);
  const [includeChart, setIncludeChart] = React.useState(true);
  const [saved, setSaved] = React.useState(false);
  const id = React.useId();
  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={3}>Weekly report</CardTitle>
        <CardDescription>Preview Monday’s revenue email. No email will be sent.</CardDescription>
      </CardHeader>
      <CardContent>
        {saved ? (
          <Surface flow="section">
            <Surface flow="row"><Badge status="success">Preferences saved</Badge></Surface>
            <Typography role="status">Monday’s preview for {email} includes {includeChart ? "a summary and chart" : "a summary only"}.</Typography>
            <Button variant="neutral" mode="outline" size="small" onClick={() => setSaved(false)}>Edit preferences</Button>
          </Surface>
        ) : (
          <Form onValidSubmit={() => setSaved(true)} onReset={() => { setEmail(sampleEmail); setIncludeChart(true); }}>
            <TextField type="email" label="Work email" required value={email} onChange={event => setEmail(event.target.value)} />
            <Surface flow="split">
              <Label htmlFor={id}>Include chart</Label>
              <Switch id={id} checked={includeChart} onCheckedChange={setIncludeChart} />
            </Surface>
            <ButtonGroup>
              <Button size="small" type="submit">Save preferences</Button>
              <Button size="small" variant="neutral" mode="outline" type="reset">Reset</Button>
            </ButtonGroup>
          </Form>
        )}
      </CardContent>
    </Card>
  );
}
