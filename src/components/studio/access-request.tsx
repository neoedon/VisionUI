"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle, CardHeader } from "@/components/ui/card";
import { CheckboxGroup } from "@/components/ui/choice-group";
import { TextField } from "@/components/ui/field-controls";
import { ErrorMessage, Fieldset, Form } from "@/components/ui/form";
import { FieldMessage } from "@/components/ui/label";
import { NumberField } from "@/components/ui/number-field";

const areas = [
  { label: "Design", value: "design" },
  { label: "Research", value: "research" },
  { label: "Analytics", value: "analytics" },
  { label: "Billing", value: "billing", disabled: true },
];

export function AccessRequest() {
  const [summary, setSummary] = React.useState("");
  const [errors, setErrors] = React.useState<string[]>([]);
  function clear() {
    setSummary("");
    setErrors([]);
  }
  function checkAccess(data: FormData) {
    const teams = data.getAll("area").map(String);
    const seats = Number(data.get("seats"));
    if (teams.includes("analytics") && seats > 5) {
      setErrors(["Analytics has 5 seats left. Reduce the number of seats or remove Analytics."]);
      return;
    }
    setErrors([]);
    setSummary(
      "Preview for " +
        data.get("email") +
        " · " +
        seats +
        (seats === 1 ? " seat" : " seats") +
        " · " +
        teams.join(", "),
    );
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Request team access</CardTitle>
      </CardHeader>
      <CardContent>
        <Form onValidSubmit={checkAccess} onChange={clear}>
          <Fieldset legend="Invite a teammate">
            <TextField label="Work email" required type="email" name="email" placeholder="alex@example.com" />
            <NumberField label="Seats" name="seats" required defaultValue={1} min={1} max={20} onValueChange={clear} />
            <CheckboxGroup label="Workspace access" options={areas} name="area" min={1} max={2} />
          </Fieldset>
          <ErrorMessage title="Adjust the request" errors={errors} onDismiss={() => setErrors([])} />
          {summary && <FieldMessage role="status">{summary}</FieldMessage>}
          <Button type="submit">Review access</Button>
        </Form>
      </CardContent>
    </Card>
  );
}
