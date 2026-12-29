"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { CheckboxGroup } from "@/components/ui/choice-group";
import { ListView } from "@/components/ui/collections";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field-controls";
import { Surface, Typography } from "@/components/ui/surface";
import { Stepper } from "@/components/ui/tags";
import { textMap, useTemplateDocument } from "../template-store";
import { Filter, options, Panel } from "./shared";

const policies = [
  {
    name: "Proof delivery",
    label: "Delivery method",
    choices: ["Private link", "PDF attachment"],
    flag: "Attach revision log",
    description: "Choose how external readers receive a review copy.",
  },
  {
    name: "Routing",
    label: "Review owner",
    choices: ["Copy desk", "Production", "Publisher"],
    flag: "Require sign-off",
    description: "Choose the team responsible for closing proof reviews.",
  },
  {
    name: "Archive",
    label: "Retention",
    choices: ["30 days", "90 days", "One year"],
    flag: "Keep source files",
    description: "Set the retention window for completed editions.",
  },
];
export function SettingsPanels() {
  const [section, pick] = React.useState(policies[0].name);
  const [state, set] = useTemplateDocument("press-publication-policy", {}, textMap);
  const panel = policies.find((p) => p.name === section)!;
  return (
    <Surface flow="section">
      <Panel
        title="Publication policy"
        description="Workspace preferences · changes apply to the local proof desk."
      >
        <Surface flow="columns">
          <ListView
            label="Policy sections"
            searchable={false}
            value={section}
            onValueChange={pick}
            items={options(policies.map((p) => p.name))}
          />
          <Surface flow="section">
            <Typography variant="heading">{panel.name}</Typography>
            <Typography>{panel.description}</Typography>
            <Filter
              label={panel.label}
              values={panel.choices}
              value={state[panel.name] ?? panel.choices[0]}
              onChange={(v) => set({ ...state, [panel.name]: v })}
            />
            <CheckboxGroup
              label="Additional requirement"
              options={options([panel.flag])}
              value={state[panel.flag] === "on" ? [panel.flag] : []}
              onValueChange={(v) => set({ ...state, [panel.flag]: v.length ? "on" : "off" })}
            />
          </Surface>
        </Surface>
      </Panel>
      <Panel title="Effective policy" description="Used for the next proof review">
        {policies.map((p) => (
          <Surface flow="split" key={p.name}>
            <Typography variant="label">{p.name}</Typography>
            <Typography>
              {state[p.name] ?? p.choices[0]}
              {state[p.flag] === "on" ? " · " + p.flag : ""}
            </Typography>
          </Surface>
        ))}
      </Panel>
    </Surface>
  );
}
const slots = ["Tuesday 10:00", "Wednesday 14:00", "Thursday 09:30"];
const steps = ["Brief", "Time", "Confirm"];
export function DialogWizard() {
  const [booking, save] = useTemplateDocument("press-review-booking", {}, textMap);
  const [policy] = useTemplateDocument("press-publication-policy", {}, textMap);
  const [open, show] = React.useState(false),
    [step, move] = React.useState(0);
  const [title, rename] = React.useState(""),
    [reviewer, assign] = React.useState(""),
    [slot, choose] = React.useState(slots[0]);
  const [notice, report] = React.useState("");
  function toggle(next: boolean) {
    if (next) {
      move(0);
      rename(booking.title ?? "Estuary cover proof");
      assign(booking.reviewer ?? policy.Routing ?? "Copy desk");
      choose(booking.slot ?? slots[0]);
      report("");
    }
    show(next);
  }
  return (
    <Panel title="Proof review calendar" description="Field Office · editorial review room · local schedule">
      <Surface tone="subtle">
        <Typography variant="heading">{booking.title || "No proof review scheduled"}</Typography>
        <Typography>
          {booking.slot
            ? booking.slot + " · " + booking.reviewer
            : "Reserve a review slot and attach the owner responsible for sign-off."}
        </Typography>
      </Surface>
      <Surface flow="row">
        <Dialog open={open} onOpenChange={toggle}>
          <DialogTrigger asChild>
            <Button>{booking.title ? "Edit booking" : "Schedule proof review"}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader
              title="Schedule proof review"
              description="Reserve an editorial review slot on this device."
            />
            <DialogBody>
              <Surface flow="section">
                <Stepper label="Booking steps" steps={steps} value={step} displayOnly />
                {step === 0 && (
                  <>
                    <TextField label="Review brief" value={title} onChange={(e) => rename(e.target.value)} />
                    <TextField
                      label="Review owner"
                      value={reviewer}
                      onChange={(e) => assign(e.target.value)}
                    />
                  </>
                )}
                {step === 1 && (
                  <>
                    <Typography variant="label">Available review slots · studio time</Typography>
                    <Filter label="Review slot" values={slots} value={slot} onChange={choose} />
                  </>
                )}
                {step === 2 && (
                  <Surface tone="subtle">
                    <Typography variant="heading">{title}</Typography>
                    <Typography>
                      {slot} · {reviewer}
                    </Typography>
                    <Typography>Proof delivery · {policy["Proof delivery"] || "Private link"}</Typography>
                  </Surface>
                )}
              </Surface>
            </DialogBody>
            <DialogFooter>
              {step > 0 && (
                <Button variant="neutral" mode="outline" onClick={() => move(step - 1)}>
                  Back
                </Button>
              )}
              <Button
                disabled={!title.trim() || !reviewer.trim()}
                onClick={() => {
                  if (step < 2) move(step + 1);
                  else {
                    save({ title: title.trim(), reviewer: reviewer.trim(), slot });
                    show(false);
                    report("Booking saved.");
                  }
                }}
              >
                {step === 2 ? "Reserve slot" : "Continue"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {booking.title && (
          <Button
            variant="neutral"
            mode="outline"
            onClick={() => {
              save({});
              report("Booking canceled.");
            }}
          >
            Cancel booking
          </Button>
        )}
      </Surface>
      {notice && <Typography role="status">{notice}</Typography>}
    </Panel>
  );
}
