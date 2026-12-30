"use client";

import * as React from "react";
import { ChevronDown, Mail, Star } from "lucide-react";
import { Button, CloseButton } from "@/components/ui/button";
import { ButtonGroup, ToggleButton } from "@/components/ui/button-group";
import { CopyButton } from "@/components/ui/copy-button";
import { Autocomplete, ComboBox } from "@/components/ui/suggestions";
import { SocialAuthButton } from "@/components/ui/touch";
import { InlineSelect, Dropdown } from "@/components/ui/action-menu";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { InputGroup, SearchField } from "@/components/ui/field-controls";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { LinkButton } from "@/components/ui/navigation";
import { NumberStepper } from "@/components/ui/number-field";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { componentSamples } from "../component-samples";
import type { ComponentName } from "@/design-system/component-docs";

export const alignmentSizes = { medium: "Medium", small: "Small", xsmall: "X-small", xxsmall: "2X-small" };
export type AlignmentSize = keyof typeof alignmentSizes;
export type AxisSample = { name: string; content: React.ReactNode };

const sorting = [{ value: "Newest", label: "Newest" }, { value: "Oldest", label: "Oldest" }];
function SortMenu({ size }: { size: AlignmentSize }) {
  const [sort, choose] = React.useState("Newest");
  return (
    <Dropdown label="Sort order" items={sorting} onAction={choose}>
      <Button size={size} variant="neutral" mode="outline">{sort}<ChevronDown /></Button>
    </Dropdown>
  );
}

function HistoryButtons({ size }: { size: AlignmentSize }) {
  const [step, move] = React.useState(1);
  return <ButtonGroup aria-label="History">
    <Button size={size} variant="neutral" mode="outline" disabled={step === 1} onClick={() => move(step - 1)}>Back</Button>
    <Button size={size} onClick={() => move(step + 1)}>Next · {step}</Button>
  </ButtonGroup>;
}

function SampleButton({ size }: { size: AlignmentSize }) {
  const [saved, save] = React.useState(false);
  return <Button size={size} onClick={() => save(!saved)}>{saved ? "Saved" : "Save"}</Button>;
}

// Use only standalone, single-line specimens from the catalog. Keep wrappers with
// instructions, panels, and destructive or device-dependent examples off the axis.
const intrinsic = [
  "Status badge", "Chip", "Kbd", "Color swatch", "Color swatch picker", "Link", "Breadcrumbs",
  "Pagination", "Rating", "Trend chip", "Spinner", "Progress circle", "Avatar group",
  "Toggle button group", "Morph button", "Progress button", "Slide button", "Emoji reaction button",
  "Chat message actions", "Chat attachment", "Chat source", "Chat loader", "Cell switch", "Cell slider",
  "Cell select", "Cell color picker", "Color field", "Color picker",
] satisfies ComponentName[];

export function alignmentSamples(size: AlignmentSize): AxisSample[] {
  const samples: AxisSample[] = [
    { name: "Button", content: <SampleButton size={size} /> },
    { name: "Segmented control", content: componentSamples["Segmented control"].usage },
    { name: "Dropdown", content: <SortMenu size={size} /> },
    { name: "Switch", content: <Switch aria-label="Notifications" defaultChecked /> },
  ];
  if (size !== "xxsmall") {
    samples.unshift(
      { name: "Select", content: <Select defaultValue="Editor"><SelectTrigger size={size} aria-label="Role"><SelectValue /></SelectTrigger>
        <SelectContent>{["Editor", "Reviewer", "Workspace administrator"].map(role => <SelectItem key={role} value={role}>{role}</SelectItem>)}</SelectContent>
      </Select> },
    );
    samples.push(
      { name: "Input", content: <Input size={size} aria-label="Name" placeholder="Name" /> },
      { name: "Search field", content: <SearchField size={size} aria-label="Search files" placeholder="Search files" /> },
      { name: "Input group", content: <InputGroup size={size} prefix={<Mail />} aria-label="Email" placeholder="Email" /> },
    );
  }
  return [...samples,
    { name: "Toggle button", content: <ToggleButton size={size}><Star />Favorite</ToggleButton> },
    { name: "Close button", content: <CloseButton size={size} aria-label="Close sample" /> },
    { name: "Copy button", content: <CopyButton size={size} text="Alignment lab" variant="neutral" mode="outline" /> },
    { name: "Link button", content: <LinkButton size={size} href="#components/link-button">View link</LinkButton> },
    { name: "Button group", content: <HistoryButtons size={size} /> },
    { name: "Number stepper", content: <NumberStepper label="Quantity" defaultValue={3} min={0} /> },
    { name: "Checkbox", content: <Checkbox aria-label="Include archived" defaultChecked /> },
    { name: "Switch · small", content: <Switch aria-label="Compact notifications" size="sm" /> },
    { name: "Badge", content: <Badge status="info">Info</Badge> },
    { name: "Avatar", content: <Avatar size={size === "medium" ? "40" : size === "small" ? "32" : "24"}>AL</Avatar> },
    { name: "Inline select", content: <InlineSelect label="Inline order" items={sorting} defaultValue="Newest" /> },
    { name: "Combo box", content: <ComboBox label="Choose order" items={sorting} placeholder="Choose order" /> },
    { name: "Autocomplete", content: <Autocomplete label="Find order" items={sorting} placeholder="Find order" /> },
    { name: "Social auth button", content: <SocialAuthButton provider="Google" onSignIn={() => { /* Local preview only. */ }} /> },
    ...intrinsic.map(name => ({ name, content: componentSamples[name].usage })),
  ];
}
