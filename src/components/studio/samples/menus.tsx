"use client";

import * as React from "react";
import { Archive, ChevronsUpDown, Copy, PenLine, Trash2 } from "lucide-react";
import { ContextMenu, Dropdown, InlineSelect } from "@/components/ui/action-menu";
import { Description, Fieldset, Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { NativeSelect } from "@/components/ui/native-select";
import { ListBox } from "@/components/ui/list-box";
import { Autocomplete, ComboBox, Command } from "@/components/ui/suggestions";
import type { Samples } from "../component-samples";

const locations = [
  { value: "tyo", label: "Tokyo" },
  { value: "lon", label: "London" },
  { value: "lim", label: "Lima", disabled: true },
  { value: "lis", label: "Lisbon" },
  { value: "mel", label: "Melbourne" },
  { value: "lon2", label: "London · Shoreditch office" },
];
const actions = [
  { value: "rename", label: "Rename", icon: <PenLine /> },
  { value: "copy", label: "Duplicate", shortcut: "⌘D", icon: <Copy /> },
  { value: "archive", label: "Archive", disabled: true, icon: <Archive /> },
  { value: "delete", label: "Move to trash", separate: true, icon: <Trash2 /> },
];
function NestedActions() {
  const [checked, toggle] = React.useState(false);
  const [choice, set] = React.useState("No destination");
  return (
    <>
      <ContextMenu
        label="Project options"
        items={[
          { label: "Show archived", value: "archive", checked },
          { label: "Move to", value: "move", items: locations, separate: true },
        ]}
        onAction={(key) =>
          key === "archive" ? toggle(!checked) : set(locations.find((item) => item.value === key)!.label)
        }
      />
      <Description role="status">
        {choice}
        {checked ? " · Including archived" : ""}
      </Description>
    </>
  );
}
function MenuDemo({ mode }: { mode: "dropdown" | "context" | "command" }) {
  const [chosen, choose] = React.useState("");
  const Root = { dropdown: Dropdown, context: ContextMenu, command: Command }[mode];
  const label = { dropdown: "Actions", context: "Right-click or hold", command: "Commands" }[mode];
  return (
    <Fieldset>
      <Root items={actions} onAction={choose} label={label} />
      {chosen && <Description role="status">Selected {actions.find((a) => a.value === chosen)?.label}</Description>}
    </Fieldset>
  );
}

function CityInput({ free = false }: { free?: boolean }) {
  const [value, select] = React.useState("");
  const Root = free ? Autocomplete : ComboBox;
  return (
    <Fieldset>
      <Root label="Destination" items={locations} value={value} onValueChange={select} />
      <Description role="status">{(free ? "Text" : "Location ID") + " · " + (value || "None")}</Description>
    </Fieldset>
  );
}

const offices = [
  { label: "Europe", options: [locations[1], locations[3], locations[5]] },
  { label: "Asia Pacific", options: [locations[0], locations[4]] },
  { label: "South America", options: [locations[2]] },
];

function OfficeForm() {
  const [saved, save] = React.useState("");
  return (
    <Form onValidSubmit={(data) => save(String(data.get("office")))} onReset={() => save("")}>
      <NativeSelect
        label="Office"
        name="office"
        items={offices}
        required
        placeholder="Select an office"
        onValueChange={() => save("")}
      />
      <ButtonGroup aria-label="Form actions">
        <Button type="reset" variant="neutral" mode="outline" size="small">
          Reset
        </Button>
        <Button type="submit" size="small">
          Save office
        </Button>
      </ButtonGroup>
      {saved && <Description role="status">Saved {locations.find((item) => item.value === saved)?.label}</Description>}
    </Form>
  );
}

function ControlledOffice() {
  const [office, pick] = React.useState("tyo");
  const [added, add] = React.useState(false);
  const items = added ? [...locations, { value: "ber", label: "Berlin" }] : locations;
  return (
    <Fieldset>
      <NativeSelect
        label="Destination"
        variant="secondary"
        indicator={ChevronsUpDown}
        items={items}
        value={office}
        onValueChange={pick}
        description={"Office code · " + office.toUpperCase()}
      />
      <Button
        type="button"
        variant="neutral"
        mode="outline"
        size="small"
        onClick={() => {
          if (added && office === "ber") pick("tyo");
          add(!added);
        }}
      >
        {added ? "Remove Berlin" : "Add Berlin"}
      </Button>
    </Fieldset>
  );
}

export const menusSamples = {
  "Native select": {
    wide: true,
    usage: (
      <NativeSelect
        label="Home office"
        items={offices}
        defaultValue="lon"
        description="Used for local working hours."
      />
    ),
    examples: [
      { label: "Required field and reset", content: <OfficeForm /> },
      { label: "Controlled selection and custom indicator", content: <ControlledOffice /> },
      {
        label: "Unavailable choice",
        content: (
          <NativeSelect label="Previous office" items={locations} defaultValue="lis" error="Choose a new office." />
        ),
      },
      {
        label: "Disabled field",
        content: (
          <NativeSelect label="Assigned office" items={locations} disabled defaultValue="mel" fullWidth={false} />
        ),
      },
    ],
  },
  Dropdown: {
    usage: <MenuDemo mode="dropdown" />,
    examples: [
      { label: "End alignment", content: <Dropdown items={locations} label="Locations" align="end" /> },
      { label: "No actions", content: <Dropdown items={[]} label="Unavailable" /> },
    ],
  },
  "Context menu": {
    usage: <MenuDemo mode="context" />,
    examples: [
      { label: "Selection and submenus", content: <NestedActions /> },
      { label: "Disabled target", content: <ContextMenu disabled label="Locked" items={actions} /> },
    ],
  },
  Command: {
    usage: <MenuDemo mode="command" />,
    examples: [
      {
        label: "Multi-term search with preview",
        content: (
          <Command
            label="Search offices"
            items={locations}
            preview={(item) => (
              <Description>
                {item.label} · {item.value.toUpperCase()}
              </Description>
            )}
          />
        ),
      },
      { label: "Search locations", content: <Command label="Go to" items={locations} /> },
      { label: "Empty", content: <Command label="History" items={[]} emptyText="No recent actions" /> },
    ],
  },
  "Inline select": {
    usage: (
      <Description>
        Office <InlineSelect label="Office" items={locations} defaultValue="lon" />
      </Description>
    ),
    examples: [
      { label: "Empty", content: <InlineSelect label="Choose office" items={locations} /> },
      {
        label: "Multiple offices",
        content: <InlineSelect label="Team offices" multiple items={locations} defaultValue={["lon", "tyo"]} />,
      },
      {
        label: "Custom indicator and top placement",
        content: (
          <InlineSelect
            label="Team location"
            side="top"
            indicator={ChevronsUpDown}
            items={locations}
            defaultValue="mel"
          />
        ),
      },
      {
        label: "Read-only",
        content: <InlineSelect label="Locked office" disabled items={locations} defaultValue="tyo" />,
      },
    ],
  },
  "List box": {
    wide: true,
    usage: <ListBox label="Office" items={locations} defaultValue="lon" />,
    examples: [
      {
        label: "Multiple selection",
        content: <ListBox multiple label="Destinations" items={locations} defaultValue={["tyo", "lis"]} />,
      },
      { label: "Empty collection", content: <ListBox label="Favorites" items={[]} emptyText="No saved places" /> },
    ],
  },
  "Combo box": {
    wide: true,
    usage: <CityInput />,
    examples: [
      { label: "Selected", content: <ComboBox label="Departure" items={locations} defaultValue="lis" /> },
      { label: "Loading options", content: <ComboBox label="Browse" items={[]} loading /> },
      { label: "Locked", content: <ComboBox label="Current city" items={locations} disabled defaultValue="mel" /> },
    ],
  },
  Autocomplete: {
    wide: true,
    usage: <CityInput free />,
    examples: [
      { label: "Custom value", content: <Autocomplete items={locations} label="Other city" defaultValue="Berlin" /> },
      { label: "No suggestions", content: <Autocomplete items={[]} label="City" emptyText="Enter the full name" /> },
    ],
  },
} satisfies Record<string, Samples>;
