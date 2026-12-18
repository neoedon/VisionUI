"use client";

import * as React from "react";
import { Archive, Copy, PenLine, Trash2 } from "lucide-react";
import { ContextMenu, Dropdown, InlineSelect } from "@/components/ui/action-menu";
import { Description, Fieldset } from "@/components/ui/form";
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

export const menusSamples = {
  Dropdown: {
    usage: <MenuDemo mode="dropdown" />,
    examples: [
      { label: "End alignment", content: <Dropdown items={locations} label="Locations" align="end" /> },
      { label: "No actions", content: <Dropdown items={[]} label="Unavailable" /> },
    ],
  },
  "Context menu": {
    usage: <MenuDemo mode="context" />,
    examples: [{ label: "Disabled target", content: <ContextMenu disabled label="Locked" items={actions} /> }],
  },
  Command: {
    usage: <MenuDemo mode="command" />,
    examples: [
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
