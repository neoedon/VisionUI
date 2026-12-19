"use client";

import * as React from "react";
import { Bold, Check, Copy, Eye, EyeOff, Italic, Redo, Star, Underline, Undo } from "lucide-react";
import { Button, CloseButton } from "@/components/ui/button";
import { ButtonGroup, ToggleButton, ToggleButtonGroup, Toolbar } from "@/components/ui/button-group";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckboxButtonGroup, CheckboxGroup, RadioButtonGroup } from "@/components/ui/choice-group";
import { ControlField, InputGroup, InputOTP, SearchField, TextField } from "@/components/ui/field-controls";
import { Form, Description, FieldError, ErrorMessage, Fieldset } from "@/components/ui/form";
import { Kbd } from "@/components/ui/misc";
import { NumberField, NumberStepper } from "@/components/ui/number-field";
import { Switch } from "@/components/ui/switch";
import type { Samples } from "../component-samples";
import { AccessRequest } from "../access-request";

const channels = [
  { label: "Email", value: "mail" },
  { label: "Push", value: "push" },
  { label: "SMS", value: "sms", description: "Requires a verified phone", disabled: true },
];
const tools = ["Read", "Write", "Export"].map((label) => ({ label, value: label.toLowerCase() }));

function SubmitExample() {
  const [result, setResult] = React.useState("");
  return (
    <Form onValidSubmit={(data) => setResult("Ready to invite " + data.get("email"))} onReset={() => setResult("")}>
      <TextField name="email" label="Work email" placeholder="name@example.com" type="email" required />
      <ButtonGroup>
        <Button size="small" type="submit">
          Review invite
        </Button>
        <Button size="small" type="reset" variant="neutral" mode="ghost">
          Reset
        </Button>
      </ButtonGroup>
      {result && <Description role="status">{result}</Description>}
    </Form>
  );
}

function Verify() {
  const [code, setCode] = React.useState("");
  return (
    <InputOTP
      label="Verification code"
      value={code}
      onValueChange={setCode}
      description={code.length === 6 ? "Ready to verify" : "Paste or enter six digits."}
    />
  );
}

function Secret() {
  const [visible, show] = React.useState(false);
  return (
    <InputGroup
      aria-label="Passphrase"
      defaultValue="blue sandal"
      type={visible ? "text" : "password"}
      suffix={
        <Button
          type="button"
          size="xxsmall"
          variant="neutral"
          mode="ghost"
          iconOnly
          onClick={() => show(!visible)}
          aria-label={visible ? "Hide passphrase" : "Show passphrase"}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      }
    />
  );
}

function SearchExample() {
  const [q, search] = React.useState("");
  return (
    <Fieldset>
      <SearchField aria-label="Search people" placeholder="Search people" value={q} onValueChange={search} />
      <Description role="status">
        {["Ari", "Ming", "Sam", "Riley"].filter((v) => v.toLowerCase().includes(q.trim().toLowerCase())).join(", ") ||
          "No results"}
      </Description>
    </Fieldset>
  );
}

function Dismiss({ error = false }: { error?: boolean }) {
  const [visible, show] = React.useState(true);
  return !visible ? (
    <Button size="small" onClick={() => show(true)}>
      Show again
    </Button>
  ) : error ? (
    <ErrorMessage
      title="Invite failed"
      errors={["Choose a team.", "Check the email address."]}
      onDismiss={() => show(false)}
    />
  ) : (
    <CloseButton onClick={() => show(false)} />
  );
}

function Actions({ toolbar = false }: { toolbar?: boolean }) {
  const [last, log] = React.useState("");
  const Root = toolbar ? Toolbar : ButtonGroup;
  return (
    <Fieldset>
      <Root aria-label="History">
        <Button type="button" size="small" variant="neutral" mode="ghost" onClick={() => log("Undo")}>
          <Undo />
          Undo
        </Button>
        <Button type="button" size="small" variant="neutral" mode="ghost" onClick={() => log("Redo")}>
          <Redo />
          Redo
        </Button>
      </Root>
      {last && <Description role="status">Last action · {last}</Description>}
    </Fieldset>
  );
}

const formatting = (
  <ToggleButtonGroup type="multiple" aria-label="Formatting" defaultValue={["bold"]}>
    <ToggleButton iconOnly aria-label="Bold" value="bold">
      <Bold />
    </ToggleButton>
    <ToggleButton iconOnly aria-label="Italic" value="italic">
      <Italic />
    </ToggleButton>
    <ToggleButton iconOnly aria-label="Underline" value="underline">
      <Underline />
    </ToggleButton>
  </ToggleButtonGroup>
);

export const formsSamples = {
  Form: {
    wide: true,
    usage: <SubmitExample />,
    examples: [{ label: "Group limits and submission feedback", content: <AccessRequest /> }],
  },
  Fieldset: {
    wide: true,
    usage: (
      <Fieldset legend="Shipping">
        <TextField label="City" />
        <TextField label="Postal code" />
      </Fieldset>
    ),
    examples: [
      {
        label: "Unavailable delivery",
        content: (
          <Fieldset disabled legend="Express">
            <TextField label="Time slot" defaultValue="8–10 AM" />
          </Fieldset>
        ),
      },
    ],
  },
  Description: {
    usage: <Description>Changes are visible to your team.</Description>,
    examples: [
      { label: "With a control", content: <TextField label="Name" description="Shown on your public profile." /> },
    ],
  },
  "Field error": {
    usage: <FieldError>Choose at least one recipient.</FieldError>,
    examples: [
      {
        label: "Inline feedback",
        content: <TextField label="Username" defaultValue="alex" error="This name is taken." />,
      },
    ],
  },
  "Error message": {
    wide: true,
    usage: <Dismiss error />,
    examples: [
      { label: "Persistent", content: <ErrorMessage errors={["The attachment exceeds your storage quota."]} /> },
    ],
  },
  "Control field": {
    wide: true,
    usage: (
      <ControlField label="Email updates" description="A weekly summary">
        <Switch defaultChecked />
      </ControlField>
    ),
    examples: [
      {
        label: "Leading checkbox",
        content: (
          <ControlField direction="start" label="Accept terms" error="Required to continue">
            <Checkbox />
          </ControlField>
        ),
      },
    ],
  },
  "Text field": {
    wide: true,
    usage: <TextField label="Display name" placeholder="Your name" description="Visible to teammates" />,
    examples: [
      {
        label: "Validate on blur",
        content: (
          <TextField
            required
            label="Project slug"
            validate={(v) => (/^[a-z-]+$/.test(v) ? undefined : "Use lowercase letters and dashes.")}
          />
        ),
      },
      {
        label: "Read-only and disabled",
        content: (
          <Fieldset>
            <TextField label="Owner" readOnly defaultValue="Nia" />
            <TextField label="Billing" disabled defaultValue="Team" />
          </Fieldset>
        ),
      },
    ],
  },
  "Input group": {
    wide: true,
    usage: <InputGroup aria-label="Address" prefix="https://" placeholder="workspace" suffix=".test" />,
    examples: [
      { label: "Reveal passphrase", content: <Secret /> },
      { label: "Units", content: <InputGroup aria-label="Weight" suffix="kg" defaultValue="27" /> },
    ],
  },
  "Input OTP": {
    wide: true,
    usage: <Verify />,
    examples: [
      { label: "Masked", content: <InputOTP label="PIN" masked length={4} required /> },
      {
        label: "Expired",
        content: <InputOTP label="Previous code" defaultValue="018211" disabled error="Request a new code." />,
      },
    ],
  },
  "Search field": {
    wide: true,
    usage: <SearchExample />,
    examples: [
      { label: "Shortcut hint", content: <SearchField shortcut={<Kbd>/</Kbd>} /> },
      { label: "Disabled", content: <SearchField disabled defaultValue="Archive" /> },
    ],
  },
  "Number field": {
    wide: true,
    usage: <NumberField label="Price" step={0.25} min={0} max={10} defaultValue={2.5} prefix="$" />,
    examples: [
      {
        label: "Keyboard only",
        content: <NumberField label="Temperature" suffix="°C" hideControls min={-20} max={50} defaultValue={-4} />,
      },
      {
        label: "Limits",
        content: <NumberField label="Seats" defaultValue={3} min={1} max={3} description="One to three seats" />,
      },
      { label: "Read-only", content: <NumberField label="Total" readOnly defaultValue={75} /> },
    ],
  },
  "Number stepper": {
    usage: <NumberStepper label="Copies" min={1} max={8} defaultValue={2} />,
    examples: [
      {
        label: "Reversed with currency",
        content: (
          <NumberStepper
            label="Budget"
            defaultValue={250}
            min={0}
            step={25}
            reversed
            format={{ style: "currency", currency: "USD" }}
          />
        ),
      },
      { label: "Fractional steps", content: <NumberStepper label="Weight" step={0.1} min={0} /> },
      { label: "Disabled", content: <NumberStepper label="Quantity" disabled defaultValue={1} /> },
    ],
  },
  "Checkbox group": {
    wide: true,
    usage: <CheckboxGroup label="Channels" options={channels} defaultValue={["mail"]} selectAll />,
    examples: [
      { label: "Choose two", content: <CheckboxGroup label="Permissions" options={tools} min={1} max={2} /> },
      {
        label: "Disabled",
        content: <CheckboxGroup label="Current" options={tools} disabled defaultValue={["read"]} />,
      },
    ],
  },
  "Checkbox button group": {
    wide: true,
    usage: <CheckboxButtonGroup label="Permissions" options={tools} defaultValue={["read"]} max={2} />,
    examples: [
      {
        label: "Icon cards",
        content: (
          <CheckboxButtonGroup
            label="Project tools"
            layout="grid"
            indicator="hidden"
            defaultValue={["read"]}
            options={[
              { label: "View", value: "read", icon: <Eye /> },
              { label: "Copy", value: "copy", icon: <Copy /> },
            ]}
          />
        ),
      },
      {
        label: "With descriptions and bulk selection",
        content: <CheckboxButtonGroup label="Notifications" options={channels} selectAll />,
      },
    ],
  },
  "Radio button group": {
    wide: true,
    usage: <RadioButtonGroup label="Contact method" options={channels} defaultValue="mail" />,
    examples: [
      {
        label: "Plan comparison",
        content: (
          <RadioButtonGroup
            layout="grid"
            indicator={(checked) => (checked ? <Check /> : <Star />)}
            label="Subscription"
            defaultValue="Starter"
            options={["Starter", "Team"].map((label) => ({
              label,
              value: label,
              content: (selected) => (selected ? label + " · Selected" : label),
            }))}
          />
        ),
      },
      { label: "Locked", content: <RadioButtonGroup label="Action" options={tools} defaultValue="read" disabled /> },
    ],
  },
  "Button group": {
    usage: <Actions />,
    examples: [
      {
        label: "Vertical",
        content: (
          <ButtonGroup aria-label="Vertical commands" orientation="vertical">
            <ToggleButton>
              <Check />
              Approve
            </ToggleButton>
            <Button disabled variant="neutral" mode="outline">
              Archive
            </Button>
          </ButtonGroup>
        ),
      },
    ],
  },
  "Close button": {
    usage: <Dismiss />,
    examples: [
      {
        label: "Sizes",
        content: (
          <ButtonGroup>
            <CloseButton size="medium" disabled />
            <CloseButton size="small" disabled />
            <CloseButton size="xxsmall" disabled />
          </ButtonGroup>
        ),
      },
    ],
  },
  "Toggle button": {
    usage: (
      <ToggleButton>
        <Star />
        Favorite
      </ToggleButton>
    ),
    examples: [
      {
        label: "Pressed and locked",
        content: (
          <ToggleButton defaultPressed disabled>
            Following
          </ToggleButton>
        ),
      },
      {
        label: "Icon only",
        content: (
          <ToggleButton iconOnly aria-label="Bold">
            <Bold />
          </ToggleButton>
        ),
      },
    ],
  },
  "Toggle button group": {
    usage: formatting,
    examples: [
      {
        label: "Exclusive",
        content: (
          <ToggleButtonGroup aria-label="Units" type="single" defaultValue="day">
            <ToggleButton value="day">Day</ToggleButton>
            <ToggleButton value="week">Week</ToggleButton>
            <ToggleButton disabled value="year">
              Year
            </ToggleButton>
          </ToggleButtonGroup>
        ),
      },
    ],
  },
  Toolbar: {
    usage: <Actions toolbar />,
    examples: [
      {
        label: "Vertical",
        content: (
          <Toolbar aria-label="Review tools" orientation="vertical">
            <ToggleButton iconOnly aria-label="Favorite">
              <Star />
            </ToggleButton>
            <Button size="small" variant="neutral" mode="ghost" iconOnly aria-label="Copy" disabled>
              <Copy />
            </Button>
            <ToggleButton iconOnly aria-label="Approved">
              <Check />
            </ToggleButton>
          </Toolbar>
        ),
      },
    ],
  },
} satisfies Record<string, Samples>;
