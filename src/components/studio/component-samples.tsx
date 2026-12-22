"use client";

import * as React from "react";
import { Bell, Calendar, Download, Info, LayoutGrid, List, Lock, Mail, Minus, Plus, Settings, Share2, Trash2, User } from "lucide-react";
import { Surface, Typography } from "@/components/ui/surface";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardDivider, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorField, ColorPicker } from "@/components/ui/color-picker";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTrigger } from "@/components/ui/dialog";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { Input, Textarea } from "@/components/ui/input";
import { FieldMessage, Label, LabelHint } from "@/components/ui/label";
import { SearchField } from "@/components/ui/field-controls";
import { Divider, Kbd, Progress } from "@/components/ui/misc";
import { RadioGroup, RadioItem } from "@/components/ui/radio";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { SegmentedList, SegmentedTrigger, TabList, TabTrigger, Tabs, TabsContent } from "@/components/ui/tabs";
import { Tile, TileGroup } from "@/components/ui/tile-group";
import { Tooltip } from "@/components/ui/tooltip";
import type { ComponentName } from "@/design-system/component-docs";
import { sampleColor } from "./sample-colors";
import { formsSamples } from "./samples/forms";
import { colorsSamples } from "./samples/colors";
import { menusSamples } from "./samples/menus";
import { displaySamples } from "./samples/display";
import { dataSamples } from "./samples/data";
import { chartsSamples } from "./samples/charts";
import { workspaceKitSamples } from "./samples/workspaceKit";
import { messagingSamples } from "./samples/messaging";
import { audioSamples } from "./samples/audio";
import { touchSamples } from "./samples/touch";
import { mapsSamples } from "./samples/maps";
import { temporalSamples } from "./samples/dates";
import { ConcentricCorners } from "./concentric-corners";
import { BrandAvatar } from "./brand-image";
import { useTheme } from "./theme-provider";

function Stack({ children }: { children: React.ReactNode }) {
  return <Surface flow="stack">{children}</Surface>;
}

function Row({ children }: { children: React.ReactNode }) {
  return <Surface flow="row">{children}</Surface>;
}

function ButtonModes({ flat = false }: { flat?: boolean }) {
  return (
    <Stack>
      {(["primary", "neutral", "danger"] as const).map((variant) => (
        <Row key={variant}>
          <Typography variant="overline" as="span">{variant[0].toUpperCase() + variant.slice(1)}</Typography>
          {(["solid", "outline", "soft", "ghost"] as const).map((mode) => (
            <Button key={mode} variant={variant} mode={mode} size="small" flat={flat}>
              {variant === "danger" ? <Trash2 /> : <Plus />}{mode}
            </Button>
          ))}
        </Row>
      ))}
    </Stack>
  );
}

function ButtonDemo() {
  const [saved, setSaved] = React.useState(false);
  return <Button onClick={() => setSaved(!saved)}>{saved ? "Undo changes" : "Save changes"}</Button>;
}

function NotificationDemo({ dot = false, initial = 8 }: { dot?: boolean; initial?: number }) {
  const [unread, change] = React.useState(initial);
  return (
    <Surface flow="row" role="group" aria-label="Notification preview">
      <Button
        type="button" variant="neutral" mode="ghost" size="small" iconOnly
        aria-label="Read one notification" tooltip="Read one" disabled={!unread}
        onClick={() => change((n) => Math.max(0, n - 1))}
      >
        <Minus />
      </Button>
      <Badge count={unread} dot={dot} ring status="primary" variant="solid">
        <Button
          type="button" variant="neutral" mode="outline" iconOnly
          aria-label={unread ? `Mark all as read, ${unread} unread` : "No unread notifications"}
          aria-disabled={!unread} tooltip={unread ? "Mark all as read" : "All caught up"}
          onClick={() => change(0)}
        >
          <Bell />
        </Button>
      </Badge>
      <Button
        type="button" variant="neutral" mode="ghost" size="small" iconOnly
        aria-label="Add notification" tooltip="Add notification" onClick={() => change((n) => n + 1)}
      >
        <Plus />
      </Button>
    </Surface>
  );
}

function RoleSelect({ small = false }: { small?: boolean }) {
  const id = React.useId();
  const options = small ? ["Workspace administrator", "Project contributor", "Read-only guest"] : ["Owner", "Admin", "Editor", "Viewer"];
  return (
    <Surface flow="field">
      <Label htmlFor={id}>{small ? "Workspace role" : "Role"}</Label>
      <Select defaultValue={small ? options[0] : "Editor"}>
        <SelectTrigger id={id} size={small ? "small" : "medium"}><User /><SelectValue /></SelectTrigger>
        <SelectContent>{options.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent>
      </Select>
    </Surface>
  );
}

function Toggle({ label, small, mixed, disabled, checked, toggle }: {
  label: string; small?: boolean; mixed?: boolean; disabled?: boolean; checked?: boolean; toggle?: boolean;
}) {
  const id = React.useId();
  const [state, setState] = React.useState<boolean | "indeterminate">(mixed ? "indeterminate" : !!checked);
  return (
    <Surface flow="inline">
      {toggle ? <Switch id={id} size={small ? "sm" : "default"} defaultChecked={checked} disabled={disabled} />
        : <Checkbox id={id} checked={state} onCheckedChange={setState} disabled={disabled} />}
      <Label htmlFor={id} disabled={disabled}>{label}</Label>
    </Surface>
  );
}

function RadioOptions({ plans = false }: { plans?: boolean }) {
  const id = React.useId();
  const options = plans ? ["Starter", "Pro", "Enterprise"] : ["Monthly", "Yearly", "Lifetime"];
  return (
    <RadioGroup aria-label={plans ? "Plan" : "Billing"} defaultValue={options[0]}>
      {options.map((name, index) => (
        <Surface key={name} flow="inline">
          <RadioItem id={id + index} value={name} disabled={plans && index === 2} />
          <Label htmlFor={id + index}>{name}</Label>
        </Surface>
      ))}
    </RadioGroup>
  );
}

function SliderDemo({ range = false }: { range?: boolean }) {
  const [values, setValues] = React.useState(range ? [20, 80] : [60]);
  const label = range ? "Price range" : "Volume";
  return <Stack>
    <Surface flow="split"><Label textOnly>{label}</Label><Typography variant="muted" as="output">{range ? "$" + values.join(" – $") : values[0] + "%"}</Typography></Surface>
    <Slider aria-label={label} value={values} min={0} max={100} step={5} onValueChange={setValues} />
  </Stack>;
}

function ProjectTabs({ manual = false }: { manual?: boolean }) {
  const panels = manual
    ? [["Files", "Four shared files"], ["Activity", "Avery shared a file yesterday."], ["Trash", "No deleted files"]]
    : [["Overview", "Project overview"], ["Members", "Avery Lee, Morgan Kim and three others"]];
  return (
    <Tabs defaultValue={panels[0][0]} activationMode={manual ? "manual" : "automatic"}>
      <TabList aria-label={manual ? "Workspace" : "Project"}>
        {panels.map(([name]) => <TabTrigger key={name} value={name} disabled={manual && name === "Trash"}>{name}</TabTrigger>)}
      </TabList>
      {panels.map(([name, content]) => (
        <TabsContent key={name} value={name}><Typography variant="muted">{content}</Typography></TabsContent>
      ))}
    </Tabs>
  );
}

function ViewControl({ icons = false, concentric = false }: { icons?: boolean; concentric?: boolean }) {
  return <Tabs defaultValue="grid">
    <SegmentedList aria-label="View" concentric={concentric}>
      <SegmentedTrigger value="grid">{icons && <LayoutGrid />}Grid</SegmentedTrigger>
      <SegmentedTrigger value="list">{icons && <List />}List</SegmentedTrigger>
    </SegmentedList>
  </Tabs>;
}

function DetailsDemo({ multiple = false }: { multiple?: boolean }) {
  const items = multiple
    ? [["Delivery", "Orders arrive within three business days."], ["Returns", "Return an unopened item within 30 days."]]
    : [["Can I use my own colors?", "Select a primary color in Style to see it across the studio."], ["Is dark mode supported?", "Switch themes in the toolbar to preview the same components in dark mode."]];
  return (
    <Accordion {...(multiple ? { type: "multiple" as const, defaultValue: ["Delivery", "Returns"] } : { type: "single" as const, collapsible: true })}>
      {items.map(([q, a]) => <AccordionItem key={q} value={q}>
        <AccordionTrigger>{q}</AccordionTrigger>
        <AccordionContent>{a}</AccordionContent>
      </AccordionItem>)}
    </Accordion>
  );
}

function DialogDemo({ confirm = false }: { confirm?: boolean }) {
  const { brandName } = useTheme();
  const [name, setName] = React.useState("");
  const id = React.useId();
  return <Dialog onOpenChange={() => setName("")}>
    <DialogTrigger asChild>
      {confirm ? <Button variant="danger" mode="outline"><Trash2 /> Delete project</Button> : <Button variant="neutral" mode="outline">View details</Button>}
    </DialogTrigger>
    <DialogContent>
      <DialogHeader title={confirm ? "Delete project?" : "Team plan"} description={confirm ? <>Type <Typography variant="label" as="bdi">{brandName}</Typography> to confirm this demo action.</> : "Subscription details"} />
      <DialogBody>{confirm ? <Stack><Label htmlFor={id}>Project name</Label><Input id={id} value={name} onChange={(e) => setName(e.target.value)} placeholder={brandName} /></Stack> : "12 active members"}</DialogBody>
      <DialogFooter>
        {confirm && <DialogClose asChild><Button variant="neutral" mode="outline" size="small">Cancel</Button></DialogClose>}
        <DialogClose asChild>
          <Button variant={confirm ? "danger" : "primary"} size="small" disabled={confirm && name !== brandName}>{confirm ? "Delete" : "Done"}</Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}

function DismissibleAlert() {
  const [visible, setVisible] = React.useState(true);
  return visible ? <Alert status="info" variant="outline" title="New version available" onDismiss={() => setVisible(false)}>Update to get the latest improvements.</Alert>
    : <Button size="small" variant="neutral" mode="outline" onClick={() => setVisible(true)}>Show alert</Button>;
}

function LocalColor({ field = false, alternative = false }: { field?: boolean; alternative?: boolean }) {
  const { config } = useTheme();
  const [draft, setDraft] = React.useState<string>();
  const value = draft ?? sampleColor(config, alternative);
  if (field) return <ColorField aria-label={alternative ? "Secondary sample" : "Accent"} value={value} onChange={setDraft} />;
  return <ColorPicker value={value} onChange={setDraft} />;
}

function FieldDemo({ invalid = false }: { invalid?: boolean }) {
  const id = React.useId();
  return <Stack>
    <Label htmlFor={id}>Password</Label>
    <Input id={id} type="password" defaultValue={invalid ? "short" : ""} aria-invalid={invalid} aria-describedby={id + "-hint"} leading={<Lock />} />
    <FieldMessage id={id + "-hint"} hasError={invalid}><Info />{invalid ? "Password is too short." : "Use at least eight characters."}</FieldMessage>
  </Stack>;
}

function CompanyLabel() {
  const id = React.useId();
  return <Stack><Label htmlFor={id}>Company <LabelHint>(optional)</LabelHint></Label><Input id={id} placeholder="Company name" /></Stack>;
}

function Storage({ value, status }: { value: number; status?: React.ComponentProps<typeof Progress>["status"] }) {
  return <Stack>
    <Surface flow="split"><Label textOnly>Storage used</Label><Typography variant="value" as="span">{value}%</Typography></Surface>
    <Progress aria-label="Storage used" value={value} status={status} />
  </Stack>;
}

export type Samples = {
  usage: React.ReactNode;
  examples: { label: string; content: React.ReactNode }[];
  // Scope interactive examples that share a single host, such as a toast viewport.
  host?: React.ComponentType<React.PropsWithChildren>;
  // A responsive workspace needs the whole preview to demonstrate its panes.
  wide?: boolean | "full";
};

// Only mounted React components are interactive. The documentation snippets are inert text.
export const componentSamples: Record<ComponentName, Samples> = {
  ...formsSamples,
  ...colorsSamples,
  ...menusSamples,
  ...displaySamples,
  ...dataSamples,
  ...chartsSamples,
  ...workspaceKitSamples,
  ...messagingSamples,
  ...audioSamples,
  ...touchSamples,
  ...mapsSamples,
  ...temporalSamples,
  Button: {
    usage: <ButtonDemo />,
    examples: [
      { label: "Variant and mode", content: <ButtonModes /> },
      { label: "Flat treatment", content: <ButtonModes flat /> },
      { label: "Sizes and states", content: <Row><Button>Medium</Button><Button size="small">Small</Button><Button size="xsmall">X-small</Button>
        <Button size="xxsmall">2X-small</Button><Button variant="neutral" mode="outline" iconOnly aria-label="Settings"><Settings /></Button><Button disabled>Disabled</Button></Row> },
      { label: "On canvas", content: <Surface tone="canvas"><Row><Button variant="neutral" mode="raised" size="small"><Plus /> Raised</Button><Button variant="neutral" mode="outline" size="small"><Plus /> Outline</Button></Row></Surface> },
    ],
  },
  Input: {
    wide: true, usage: <Input type="email" aria-label="Email" placeholder="hello@example.com" leading={<Mail />} />,
    examples: [
      { label: "Search with shortcut", content: <SearchField shortcut={<Kbd>⌘K</Kbd>} /> },
      { label: "Sizes and states", content: <Stack><Input aria-label="Small" size="small" placeholder="Small" /><Input aria-label="Extra small" size="xsmall" placeholder="X-small" /><Input disabled aria-label="Disabled" placeholder="Disabled" /></Stack> },
      { label: "Validation", content: <FieldDemo invalid /> },
    ],
  },
  Textarea: {
    wide: true, usage: <Textarea aria-label="Bio" rows={3} placeholder="A few words about you…" />,
    examples: [{ label: "With a character limit", content: <Textarea aria-label="Summary" maxLength={80} placeholder="Up to 80 characters" /> },
      { label: "Invalid entry", content: <Stack><Textarea aria-label="Description" aria-invalid defaultValue="Hi" /><FieldMessage hasError>Write a longer description.</FieldMessage></Stack> }],
  },
  Label: {
    wide: true, usage: <CompanyLabel />,
    examples: [{ label: "Clickable label", content: <Toggle label="Receive product news" /> }],
  },
  "Field message": {
    wide: true, usage: <FieldDemo />, examples: [{ label: "Validation error", content: <FieldDemo invalid /> }],
  },
  Select: {
    wide: true, usage: <RoleSelect />, examples: [{ label: "Small trigger with long labels", content: <RoleSelect small /> }],
  },
  Checkbox: {
    usage: <Toggle label="Email notifications" checked />,
    examples: [{ label: "Selection states", content: <Stack><Toggle label="Push notifications" /><Toggle label="Select all" mixed /><Toggle label="Disabled" disabled /></Stack> }],
  },
  "Radio group": {
    usage: <RadioOptions />, examples: [{ label: "Unavailable option", content: <RadioOptions plans /> }],
  },
  Switch: {
    usage: <Toggle label="Two-factor authentication" checked toggle />,
    examples: [{ label: "Sizes and states", content: <Stack><Toggle toggle label="Public profile" /><Toggle toggle small checked label="Compact" /><Toggle toggle disabled label="Disabled" /></Stack> }],
  },
  Slider: {
    wide: true, usage: <SliderDemo />, examples: [{ label: "Two handles", content: <SliderDemo range /> }, { label: "Disabled", content: <Slider aria-label="Disabled volume" defaultValue={[40]} disabled /> }],
  },
  "Tile group": {
    wide: true, usage: <TileGroup defaultValue="pro" aria-label="Plan" columns="pair">
      <Tile value="starter">Starter</Tile><Tile value="pro">Pro</Tile>
    </TileGroup>,
    examples: [{ label: "Plan comparison", content: <TileGroup defaultValue="Pro" aria-label="Subscription" columns="comparison">
      {["Starter", "Pro", "Team"].map((n, i) => <Tile key={n} value={n}>
        <Typography variant="label" as="span">{n}</Typography><Typography variant="caption" as="span">{["$0", "$24", "$64"][i]} / month</Typography>
      </Tile>)}
    </TileGroup> }],
  },
  Tabs: {
    wide: true, usage: <ProjectTabs />, examples: [{ label: "Manual activation and a disabled tab", content: <ProjectTabs manual /> }],
  },
  "Segmented control": {
    wide: true, usage: <ViewControl />, examples: [
      { label: "With icons", content: <ViewControl icons /> },
      {label:"Expand current label",content:<Tabs defaultValue="grid"><SegmentedList aria-label="Layout mode" ghost separators>
        <SegmentedTrigger value="grid" expandLabel="Cards"><LayoutGrid/></SegmentedTrigger>
        <SegmentedTrigger value="list" expandLabel="Rows"><List/></SegmentedTrigger>
        <SegmentedTrigger value="calendar" disabled expandLabel="Calendar"><Calendar/></SegmentedTrigger>
      </SegmentedList></Tabs>},
      { label: "Time range", content: <Tabs defaultValue="Week"><SegmentedList aria-label="Range">{["Day", "Week", "Month"].map((v) => <SegmentedTrigger key={v} value={v}>{v}</SegmentedTrigger>)}</SegmentedList></Tabs> },
    ],
  },
  Accordion: {
    wide: true, usage: <DetailsDemo />, examples: [{ label: "Multiple open items", content: <DetailsDemo multiple /> }],
  },
  Card: {
    wide: true, usage: <Card><CardHeader><CardTitle>Workspace</CardTitle><CardDescription>Team plan</CardDescription></CardHeader><CardContent>12 active members</CardContent></Card>,
    examples: [{ label: "Header with an icon and divider", content: <Card><CardHeader icon={<Calendar />} title="Design review" description="Thursday, 10 AM" /><CardDivider /><CardContent>Review the latest prototype and collect feedback.</CardContent></Card> }],
  },
  Divider: {
    wide: true, usage: <Divider label="or" />, examples: [{ label: "Without a label", content: <Stack>Yesterday<Divider />Today</Stack> }],
  },
  Separator: {
    wide: true, usage: <Stack>Account<Separator decorative={false} />Preferences</Stack>,
    examples: [{ label: "Vertical", content: <Surface flow="row">Draft<Separator orientation="vertical" />Published</Surface> }],
  },
  Badge: {
    usage: <NotificationDemo />,
    examples: [
      { label: "Unread dot", content: <NotificationDemo dot initial={1} /> },
      { label: "Count above 99", content: <NotificationDemo initial={100} /> },
      ...(["tint", "soft", "solid", "outline"] as const).map((variant) => ({
        label: variant[0].toUpperCase() + variant.slice(1),
        content: <Row>{(["neutral", "primary", "success", "warning", "danger", "info", "highlight", "caution"] as const).map((status) =>
          <Badge key={status} variant={variant} status={status}>{status[0].toUpperCase() + status.slice(1)}</Badge>)}</Row>,
      })),
    ],
  },
  "Status badge": {
    usage: <StatusBadge status="success">Active</StatusBadge>,
    examples: [{ label: "Workflow states", content: <Row><StatusBadge status="caution">Pending</StatusBadge><StatusBadge status="danger">Failed</StatusBadge><StatusBadge status="neutral">Draft</StatusBadge></Row> }],
  },
  Alert: {
    wide: true, usage: <Alert status="success"><AlertTitle>Changes saved</AlertTitle><AlertDescription>Your profile is up to date.</AlertDescription></Alert>,
    examples: [{ label: "Dismissible", content: <DismissibleAlert /> }, { label: "Solid", content: <Alert status="danger" variant="solid" title="Payment failed. Please update your card." /> }],
  },
  Progress: {
    wide: true, usage: <Storage value={68} />, examples: [{ label: "Approaching capacity", content: <Storage value={92} status="warning" /> }, { label: "At capacity", content: <Storage value={100} status="danger" /> }],
  },
  Dialog: {
    usage: <DialogDemo />, examples: [{ label: "Confirmation with validation", content: <DialogDemo confirm /> }],
  },
  Tooltip: {
    usage: <Tooltip content="Share this file"><Button variant="neutral" mode="outline" aria-label="Share"><Share2 /> Share</Button></Tooltip>,
    examples: [{ label: "Placement", content: <Row><Tooltip content="Download" side="right"><Button variant="neutral" mode="outline" iconOnly aria-label="Download"><Download /></Button></Tooltip>
      <Tooltip content="Settings" side="bottom"><Button variant="neutral" mode="outline" iconOnly aria-label="Settings"><Settings /></Button></Tooltip></Row> }],
  },
  Avatar: {
    usage: <Avatar color="blue">AL</Avatar>,
    examples: [
      { label: "Sizes", content: <Row>{(["64", "48", "40", "32", "24"] as const).map((size) => <Avatar key={size} size={size} color="blue">AL</Avatar>)}</Row> },
      { label: "Colors", content: <Row>{(["gray", "blue", "orange", "green", "purple", "yellow", "red"] as const).map((color, i) =>
        <Avatar key={color} color={color}>{["AL", "MK", "JS", "RW", "EP", "SK", "DN"][i]}</Avatar>)}</Row> },
      { label: "Image and fallback", content: <Row><BrandAvatar /><Avatar><User aria-label="Guest" /></Avatar><Avatar>MK</Avatar></Row> },
    ],
  },
  "Avatar group": {
    usage: <AvatarGroup><Avatar size="32" color="blue">AL</Avatar><Avatar size="32" color="green">RW</Avatar><AvatarGroupCount>+3</AvatarGroupCount></AvatarGroup>,
    examples: [{ label: "All members visible", content: <AvatarGroup><Avatar color="orange">JS</Avatar><Avatar color="green">RW</Avatar><Avatar color="purple">MK</Avatar></AvatarGroup> }],
  },
  Kbd: {
    usage: <Kbd>⌘K</Kbd>, examples: [{ label: "Key sequence", content: <Row><Kbd>⌘</Kbd><Kbd>Shift</Kbd><Kbd>P</Kbd></Row> }],
  },
  "Image placeholder": {
    wide: true, usage: <ImagePlaceholder gradient="first-light" frame="preview" />,
    examples: [{ label: "Day, sunset and night", content: <Surface flow="triple">{(["coastal", "dusk", "midnight"] as const).map((id) =>
      <ImagePlaceholder key={id} gradient={id} frame="square" />)}</Surface> }],
  },
  "Color field": {
    wide: true, usage: <LocalColor field />, examples: [{ label: "Another starting color", content: <LocalColor field alternative /> }],
  },
  "Color picker": {
    wide: true, usage: <LocalColor />, examples: [{ label: "An independent draft", content: <LocalColor alternative /> }],
  },
  "Concentric corners": {
    wide: true, usage: <ConcentricCorners titled={false} />, examples: [{ label: "Raised selection", content: <ViewControl icons concentric /> }],
  },
};
