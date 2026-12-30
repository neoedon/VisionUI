import { guidance } from "./docs/guidance";
import { formsDocs } from "./docs/forms";
import { colorsDocs } from "./docs/colors";
import { menusDocs } from "./docs/menus";
import { displayDocs } from "./docs/display";
import { dataDocs } from "./docs/data";
import { chartsDocs } from "./docs/charts";
import { workspaceKitDocs } from "./docs/workspaceKit";
import { messagingDocs } from "./docs/messaging";
import { audioDocs } from "./docs/audio";
import { touchDocs } from "./docs/touch";
import { mapsDocs } from "./docs/maps";
import { temporalDocs } from "./docs/dates";
import type { ComponentSettings } from "@/lib/component-options";
import { settingsPrompt } from "./component-settings";
import { aiContract } from "./ai-policy";
import { workflowGuidance } from "./workflow-guidance";
import type { Section } from "./catalog";
import type { Mode } from "./config";
import { alignmentRule, coloredContentRule, concentricRule, labelRowRule, primaryContrastGuidance, systemName } from "./guidelines";

// This order is shared by the index, the navigation rail and both pagers.
export const componentGroups = {
  Forms: ["Button", "Input", "Textarea", "Label", "Field message", "Select"],
  "Actions": ["Button group", "Close button", "Toggle button", "Toggle button group", "Toolbar"],
  "Fields": ["Input group", "Text field", "Search field", "Input OTP", "Number field", "Number stepper", "Control field"],
  "Form structure": ["Form", "Fieldset", "Description", "Field error", "Error message"],
  "Choice groups": ["Checkbox group", "Checkbox button group", "Radio button group"],
  "Color tools": ["Color area", "Color slider", "Color swatch", "Color swatch picker"],
  "Menus & search": ["Dropdown", "Context menu", "List box", "Combo box", "Autocomplete", "Command", "Inline select", "Native select"],
  "Wayfinding": ["Link", "Link button", "Breadcrumbs", "Pagination", "Disclosure", "Disclosure group", "Stepper"],
  "Content": ["Surface", "Typography", "Scroll shadow", "Empty state", "Chip", "Tag group", "Action bar", "Rating", "Timeline"],
  "Loading": ["Skeleton", "Skeleton group", "Spinner", "Loader"],
  "Metrics": ["Meter", "Progress circle", "Number value", "Trend chip", "KPI", "KPI group"],
  "Panels & notices": ["Alert dialog", "Drawer", "Sheet", "Bottom sheet", "Hover card", "Toast"],
  "Data tables": ["Table", "Data grid", "Cell select", "Cell slider", "Cell switch", "Cell color picker"],
  "Charts": ["Area chart", "Bar chart", "Line chart", "Composed chart", "Live chart", "Pie chart", "Radial chart", "Radar chart", "Stacked meter", "Widget", "Chart tooltip", "Chart indicator", "Chart crosshair"],
  "Collections": ["Text", "Pressable feedback", "Menu", "List group", "List view", "Item card", "Item card group", "File tree", "Carousel", "Kanban"],
  "Workspace": ["Artboard", "Navbar", "Sidebar", "App layout", "Floating TOC", "Resizable", "Split view"],
  "Writing": ["Copy button", "Code block", "Markdown", "Rich text editor", "Drop zone"],
  "Messaging": ["Prompt input", "Prompt suggestion", "Model selector", "Emoji picker", "Emoji reaction button", "Chat attachment", "Chat source", "Chat message actions", "Chat message", "Chat list view", "Chat conversation", "Chat loader", "Text shimmer"],
  "Task feedback": ["Agent progress", "Chain of thought", "Reasoning", "Chat tool", "Approval card"],
  "Audio": ["Audio player", "Mic selector", "Waveform", "Voice visualizer", "Speech input"],
  "Touch actions": ["Fab", "Morph button", "Progress button", "Social auth button", "Slide button", "Flip card", "Holo card", "Swipeable row", "Swipeable tabs", "Morph tabs"],
  "Mobile fields": ["Phone number field", "Number pad", "Wheel picker", "Wheel picker group", "Wheel time picker", "Wheel date time picker"],
  "Location": ["Map"],
  "Date & time": ["Calendar", "Range calendar", "Date field", "Time field", "Date picker", "Date range picker", "Time picker", "Time range picker", "Date and time picker", "Date and time range picker", "Agenda"],
  Selection: ["Checkbox", "Radio group", "Switch", "Slider", "Tile group"],
  Navigation: ["Tabs", "Segmented control", "Accordion"],
  Layout: ["Card", "Divider", "Separator"],
  Feedback: ["Badge", "Status badge", "Alert", "Progress"],
  Overlays: ["Dialog", "Tooltip", "Popover"],
  Display: ["Avatar", "Avatar group", "Kbd", "Image placeholder"],
  Studio: ["Color field", "Color picker", "Concentric corners"],
} as const;

export const componentNames = Object.values(componentGroups).flat();
export type ComponentName = (typeof componentNames)[number];
export const componentIndex = "All components";
export function isComponentName(name: string): name is ComponentName {
  return Object.hasOwn(componentDocs, name);
}

export type ComponentDoc = {
  description: string;
  source: string;
  parts: string[];
  anatomy: string;
  code: string;
  customize: string;
  foundations: Section[];
  api: [prop: string, accepts: string, initial: string][];
  related: ComponentName[];
};

const statusTypes = "neutral | primary | success | warning | danger | info | highlight | caution";
const singleChoice: ComponentDoc["api"] = [
  ["value", "string", "—"], ["defaultValue", "string", "—"],
  ["onValueChange", "(value: string) => void", "—"], ["disabled", "boolean", "false"],
];
const tabProps: ComponentDoc["api"] = [
  ...singleChoice.slice(0, 3), ["activationMode", "automatic | manual", "automatic"],
  ["orientation", "horizontal | vertical", "horizontal"],
];

// These are the human-facing React APIs. AI permissions always come from aiContract.
export const componentDocs: Record<ComponentName, ComponentDoc> = {
  ...formsDocs,
  ...colorsDocs,
  ...menusDocs,
  ...displayDocs,
  ...dataDocs,
  ...chartsDocs,
  ...workspaceKitDocs,
  ...messagingDocs,
  ...audioDocs,
  ...touchDocs,
  ...mapsDocs,
  ...temporalDocs,
  Button: {
    description: "Trigger an action such as saving a draft, inviting a teammate or deleting a file.",
    source: "button", parts: ["Button"],
    anatomy: "Put the action label inside Button. An optional icon can sit on either side of the label.",
    code: '<Button variant="primary">Save changes</Button>',
    customize: "Use a solid primary button for the main action. Use neutral for secondary actions and danger for destructive ones. Give icon-only buttons an accessible name.",
    foundations: ["Color", "Sizing", "Radius"],
    api: [["variant", "primary | neutral | danger | link", "primary"], ["mode", "solid | outline | soft | ghost | raised", "solid"],
      ["size", "medium | small | xsmall | xxsmall", "medium"], ["iconOnly", "boolean", "false"], ["flat", "boolean", "false"],
      ["disabled", "boolean", "false"], ["asChild", "boolean", "false"]],
    related: ["Dialog", "Tooltip", "Switch"],
  },
  Input: {
    description: "Collect a single line of text, with optional icons and validation feedback.",
    source: "input", parts: ["Input"],
    anatomy: "The field wraps a native input between the leading and trailing slots. The input receives the label and form attributes.",
    code: '<Input type="email" aria-label="Email" placeholder="hello@example.com" />',
    customize: "Use a leading icon to indicate the kind of entry and a trailing shortcut for search. Pair an invalid field with a message that explains how to correct it.",
    foundations: ["Sizing", "Stroke", "Icons"],
    api: [["size", "medium | small | xsmall", "medium"], ["type", "HTML input type", "text"], ["leading", "ReactNode", "—"],
      ["trailing", "ReactNode", "—"], ["hasError", "boolean", "aria-invalid"], ["disabled", "boolean", "false"]],
    related: ["Textarea", "Label", "Field message"],
  },
  Textarea: {
    description: "Collect several lines of text for a bio, comment or project brief.",
    source: "textarea", parts: ["Textarea"],
    anatomy: "Textarea forwards its name, value, description and validation state to a native multiline field.",
    code: '<Textarea aria-label="Bio" rows={3} placeholder="A few words about you…" />',
    customize: "Set rows to fit the expected response. Link instructions or an error with aria-describedby and set aria-invalid on failed validation.",
    foundations: ["Typography", "Radius", "Stroke"],
    api: [["rows", "number", "Browser"], ["maxLength", "number", "—"], ["placeholder", "string", "—"],
      ["aria-invalid", "boolean", "—"], ["disabled", "boolean", "false"]],
    related: ["Input", "Field message", "Label"],
  },
  Label: {
    description: "Give a form control a visible name and a larger click target.",
    source: "label", parts: ["Label", "LabelHint"],
    anatomy: "Match htmlFor to the control’s id. Place an optional LabelHint after the main text.",
    code: '<Label htmlFor="company">Company <LabelHint>(optional)</LabelHint></Label>',
    customize: "Keep the name short. Put optional status or a format hint in LabelHint, and longer help beneath the field.",
    foundations: ["Typography", "Color"],
    api: [["textOnly", "boolean", "false"], ["disabled", "boolean", "false"], ["htmlFor", "string", "—"], ["children", "ReactNode", "—"], ["asChild", "boolean", "false"]],
    related: ["Input", "Checkbox", "Field message"],
  },
  "Field message": {
    description: "Explain an input requirement or show how to fix a validation error.",
    source: "label", parts: ["FieldMessage"],
    anatomy: "Place FieldMessage below its field. Give it an id and reference that id in the field’s aria-describedby.",
    code: '<FieldMessage id="password-hint">Use at least eight characters.</FieldMessage>',
    customize: "Turn on hasError for validation feedback and mark the corresponding input invalid. Use a short instruction that makes the next step clear.",
    foundations: ["Color", "Typography"],
    api: [["id", "string", "—"], ["children", "ReactNode", "—"], ["hasError", "boolean", "false"]],
    related: ["Input", "Textarea", "Label"],
  },
  Select: {
    description: "Choose one value from a list of named options.",
    source: "select", parts: ["Select", "SelectTrigger", "SelectValue", "SelectContent", "SelectGroup", "SelectLabel", "SelectItem"],
    anatomy: "Select owns the value. SelectTrigger displays SelectValue and the arrow. SelectContent opens the list of SelectItem choices.",
    code: '<Select defaultValue="editor">\n  <SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger>\n  <SelectContent>\n    <SelectItem value="editor">Editor</SelectItem>\n    <SelectItem value="viewer">Viewer</SelectItem>\n  </SelectContent>\n</Select>',
    customize: "Max height caps the menu at the available space. Side offset separates it from the trigger. Viewport margin keeps the menu clear of screen edges. The list keeps one spacing step on all four sides, capped at 8px. Each option follows the menu’s inner radius. Use arrow keys to move and Escape to return focus.",
    foundations: ["Sizing", "Spacing", "Radius", "Elevation"],
    api: [...singleChoice, ["SelectTrigger.size", "medium | small | xsmall", "medium"], ["SelectValue.placeholder", "ReactNode", "—"],
      ["SelectItem.value", "string", "Required"], ["SelectItem.disabled", "boolean", "false"]],
    related: ["Native select", "Radio group", "Input", "Tile group"],
  },
  Checkbox: {
    description: "Toggle independent choices or show that part of a group is selected.",
    source: "checkbox", parts: ["Checkbox"],
    anatomy: "Checkbox includes a built-in indicator. Associate its id with a label so clicking the text also changes the selection.",
    code: '<Checkbox aria-label="Email notifications" defaultChecked />',
    customize: "Use a controlled indeterminate value for a parent checkbox when only some child options are checked.",
    foundations: ["Color", "Radius", "Stroke"],
    api: [["checked", "boolean | indeterminate", "—"], ["defaultChecked", "boolean | indeterminate", "false"],
      ["onCheckedChange", "(checked: boolean | 'indeterminate') => void", "—"], ["disabled", "boolean", "false"]],
    related: ["Radio group", "Switch", "Label"],
  },
  "Radio group": {
    description: "Show mutually exclusive choices side by side or in a short list.",
    source: "radio", parts: ["RadioGroup", "RadioItem"],
    anatomy: "RadioGroup manages one selected value. Each RadioItem needs a distinct value and an accessible label.",
    code: '<RadioGroup aria-label="Billing" defaultValue="monthly">\n  <RadioItem value="monthly" aria-label="Monthly" />\n  <RadioItem value="yearly" aria-label="Yearly" />\n</RadioGroup>',
    customize: "Use a visible label for each option. Disable unavailable items individually so people can still choose another option.",
    foundations: ["Color", "Spacing"],
    api: [...singleChoice, ["RadioItem.value", "string", "Required"], ["RadioItem.disabled", "boolean", "false"]],
    related: ["Tile group", "Checkbox", "Select"],
  },
  Switch: {
    description: "Turn a setting on or off. Press and hold the switch, then release to toggle it.",
    source: "switch", parts: ["Switch"],
    anatomy: "The thumb stretches inward on press and rounds out as it slides to the other end. The track stays in place. With reduced motion, the switch changes state immediately.",
    code: '<Switch aria-label="Two-factor authentication" defaultChecked />',
    customize: "Try the label or focus the switch and press Space. Use the small size in compact rows. Bind checked and onCheckedChange for a controlled switch.",
    foundations: ["Color", "Motion", "Spacing"],
    api: [["size", "default | sm", "default"], ["checked", "boolean", "—"], ["defaultChecked", "boolean", "false"],
      ["onCheckedChange", "(checked: boolean) => void", "—"], ["disabled", "boolean", "false"]],
    related: ["Checkbox", "Slider", "Label"],
  },
  Slider: {
    description: "Adjust a numeric value or select a range by moving one or more handles.",
    source: "slider", parts: ["Slider"],
    anatomy: "The track, filled range and thumbs are built in. Each entry in the value array creates one thumb.",
    code: '<Slider aria-label="Volume" defaultValue={[60]} min={0} max={100} step={5} />',
    customize: "The thumb outline follows the global Stroke setting. Use step to control precision. Supply two values for a range and use onValueCommit to save the final selection after a drag.",
    foundations: ["Color", "Stroke", "Spacing", "Elevation"],
    api: [["value", "number[]", "—"], ["defaultValue", "number[]", "[min]"], ["min", "number", "0"], ["max", "number", "100"],
      ["step", "number", "1"], ["onValueChange", "(values: number[]) => void", "—"], ["onValueCommit", "(values: number[]) => void", "—"]],
    related: ["Switch", "Progress", "Input"],
  },
  "Tile group": {
    description: "Choose one option using tiles with room for a title, detail or icon.",
    source: "tile-group", parts: ["TileGroup", "Tile"],
    anatomy: "TileGroup owns a single choice. Each Tile has a unique value and contains the information needed to compare options.",
    code: '<TileGroup aria-label="Plan" defaultValue="pro">\n  <Tile value="starter">Starter</Tile>\n  <Tile value="pro">Pro</Tile>\n</TileGroup>',
    customize: "Give each tile a clear name. Add supporting text for price or capacity. Keep the selected outline uniform on all four sides.",
    foundations: ["Radius", "Stroke", "Elevation"],
    api: [["columns", "pair | comparison", "—"], ...singleChoice, ["Tile.value", "string", "Required"], ["Tile.disabled", "boolean", "false"]],
    related: ["Radio group", "Select", "Card"],
  },
  Tabs: {
    description: "Move between related content panels while staying in the same view.",
    source: "tabs", parts: ["Tabs", "TabList", "TabTrigger", "TabsContent"],
    anatomy: "TabList holds the navigation labels. Each TabTrigger opens the TabsContent with the same value.",
    code: '<Tabs defaultValue="overview">\n  <TabList aria-label="Project">\n    <TabTrigger value="overview">Overview</TabTrigger>\n    <TabTrigger value="members">Members</TabTrigger>\n  </TabList>\n  <TabsContent value="overview">Project overview</TabsContent>\n  <TabsContent value="members">Team members</TabsContent>\n</Tabs>',
    customize: "Use short labels that describe the panels. For expensive content, use manual activation so arrow keys move focus and Enter or Space opens a panel.",
    foundations: ["Color", "Typography", "Spacing"],
    api: [...tabProps, ["TabTrigger.value", "string", "Required"], ["TabTrigger.disabled", "boolean", "false"], ["TabsContent.value", "string", "Required"]],
    related: ["Segmented control", "Accordion", "Card"],
  },
  "Segmented control": {
    description: "Switch the presentation or scope of one view using a compact set of options.",
    source: "tabs", parts: ["Tabs", "SegmentedList", "SegmentedTrigger"],
    anatomy: "Tabs holds the current value. SegmentedList creates the tray and each SegmentedTrigger supplies a choice. The selected item uses a raised surface.",
    code: '<Tabs defaultValue="grid">\n  <SegmentedList aria-label="View">\n    <SegmentedTrigger value="grid">Grid</SegmentedTrigger>\n    <SegmentedTrigger value="list">List</SegmentedTrigger>\n  </SegmentedList>\n</Tabs>',
    customize: "Keep the choices concise. Bind value and onValueChange to update the same view. The active segment follows the tray’s inner radius as spacing changes.",
    foundations: ["Radius", "Spacing", "Elevation"],
    api: [
      ...tabProps,
      ["SegmentedList.ghost / separators", "boolean", "false"],
      ["SegmentedTrigger.expandLabel", "string", "—"],
      ["SegmentedTrigger.value", "string", "Required"],
      ["SegmentedTrigger.disabled", "boolean", "false"],
    ],
    related: ["Tabs", "Tile group", "Concentric corners"],
  },
  Accordion: {
    description: "Reveal details on demand under a short list of headings.",
    source: "accordion", parts: ["Accordion", "AccordionItem", "AccordionTrigger", "AccordionContent"],
    anatomy: "AccordionItem pairs a trigger with its collapsible content. Give each item a stable value.",
    code: '<Accordion type="single" collapsible>\n  <AccordionItem value="delivery">\n    <AccordionTrigger>When will it arrive?</AccordionTrigger>\n    <AccordionContent>Within three business days.</AccordionContent>\n  </AccordionItem>\n</Accordion>',
    customize: "Use single for one open item and multiple for independent items. Add collapsible in single mode to allow every item to close.",
    foundations: ["Motion", "Typography", "Spacing"],
    api: [["type", "single | multiple", "Required"], ["collapsible", "boolean · single only", "false"],
      ["defaultValue", "string | string[]", "—"], ["value", "string | string[]", "—"], ["AccordionItem.value", "string", "Required"]],
    related: ["Tabs", "Card", "Dialog"],
  },
  Card: {
    description: "Group a single subject with its supporting information and actions.",
    source: "card", parts: ["Card", "CardHeader", "CardTitle", "CardDescription", "CardContent", "CardFooter", "CardDivider"],
    anatomy: "Card contains a header, body and optional footer. Supply title and description on CardHeader or compose the individual parts.",
    code: '<Card>\n  <CardHeader>\n    <CardTitle>Workspace</CardTitle>\n    <CardDescription>Team plan</CardDescription>\n  </CardHeader>\n  <CardContent>12 active members</CardContent>\n  <CardFooter>Renews monthly</CardFooter>\n</Card>',
    customize: "Put a contextual action in CardHeader and primary tasks in CardFooter. Keep nested surfaces concentric and all four edges consistent.",
    foundations: ["Radius", "Elevation", "Spacing"],
    api: [["media", "boolean", "false"], ["children", "ReactNode", "—"], ["CardHeader.title", "ReactNode", "—"], ["CardHeader.description", "ReactNode", "—"],
      ["CardHeader.icon", "ReactNode", "—"], ["CardHeader.action", "ReactNode", "—"]],
    related: ["Divider", "Avatar", "Button"],
  },
  Divider: {
    description: "Separate two blocks of content with a line and an optional caption.",
    source: "misc", parts: ["Divider"],
    anatomy: "A label splits the horizontal rule into two equal sections. Omit it for a continuous line.",
    code: '<Divider label="or" />',
    customize: "Use a short word or date to explain the change of context. For vertical separation, use Separator.",
    foundations: ["Color", "Typography"],
    api: [["label", "ReactNode", "—"], ["role", "ARIA role", "separator"]],
    related: ["Separator", "Card"],
  },
  Separator: {
    description: "Create a horizontal or vertical separation between adjacent content.",
    source: "separator", parts: ["Separator"],
    anatomy: "A single rule spans the available width or height of its parent. Vertical rules need a parent with a defined height.",
    code: '<Separator orientation="horizontal" decorative={false} />',
    customize: "Use decorative for visual spacing. Set it to false when the separation conveys meaning to assistive technology.",
    foundations: ["Color", "Spacing"],
    api: [["orientation", "horizontal | vertical", "horizontal"], ["decorative", "boolean", "true"], ["asChild", "boolean", "false"]],
    related: ["Divider", "Card"],
  },
  Badge: {
    description: "Show a status or an unread count. Try + to add a notification, − to read one, or the bell to clear all.",
    source: "badge", parts: ["Badge"],
    anatomy: "Wrap a trigger in Badge and pass its unread count. The indicator sits at the top corner and disappears at zero. The trigger stays in place as digits change.",
    code: `<Badge count={unread} status="primary" variant="solid" ring>
      <Button type="button" iconOnly variant="neutral" mode="outline"
        aria-label={\`Mark all as read, \${unread} unread\`}
        aria-disabled={!unread} onClick={() => setUnread(0)}>
        <Bell />
      </Button>
    </Badge>`,
    customize: "Omit count for a text badge. With count, dot hides the digits and ring gives the icon one cue per burst. Keep the full count in the trigger’s accessible name, even above the display limit.",
    foundations: ["Color", "Typography", "Elevation", "Motion"],
    api: [["status", statusTypes, "neutral"], ["variant", "solid | tint | soft | outline", "tint, solid for counts"],
      ["size", "small | medium", "medium, small for counts"], ["count", "number", "—"], ["max", "number", "99"],
      ["ring", "boolean", "false"], ["dot", "boolean", "false"], ["asChild", "boolean (text badges)", "false"]],
    related: ["Status badge", "Number value", "Button", "Avatar"],
  },
  "Status badge": {
    description: "Show a named state with a colored dot and a neutral label.",
    source: "badge", parts: ["StatusBadge"],
    anatomy: "StatusBadge provides the dot and pill. Its children supply the readable status.",
    code: '<StatusBadge status="success">Active</StatusBadge>',
    customize: "Use the same status for the same meaning across a list. Keep the wording brief and in sentence case.",
    foundations: ["Color", "Typography"],
    api: [["status", statusTypes, "neutral"], ["children", "ReactNode", "—"]],
    related: ["Badge", "Progress", "Alert"],
  },
  Alert: {
    description: "Call attention to a change, a warning or a problem within a view.",
    source: "alert", parts: ["Alert", "AlertTitle", "AlertDescription"],
    anatomy: "Use the title prop for a built-in status icon, or compose AlertTitle and AlertDescription for a custom message.",
    code: '<Alert status="success">\n  <AlertTitle>Changes saved</AlertTitle>\n  <AlertDescription>Your profile is up to date.</AlertDescription>\n</Alert>',
    customize: "Use a soft treatment for routine notices. Add onDismiss when users may clear the message and remove it from the view in that callback.",
    foundations: ["Color", "Radius", "Icons"],
    api: [["status", "info | success | danger | warning | highlight", "info"], ["variant", "soft | outline | solid", "soft"],
      ["title", "ReactNode", "—"], ["onDismiss", "() => void", "—"]],
    related: ["Dialog", "Field message", "Badge"],
  },
  Progress: {
    description: "Show how much of a task is complete or a resource has been used.",
    source: "misc", parts: ["Progress"],
    anatomy: "The filled length and the accessible progress value both come from the value prop.",
    code: '<Progress value={68} />',
    customize: "Provide a percentage between 0 and 100. Add a visible caption for context and use status to show completion or an issue.",
    foundations: ["Color", "Spacing"],
    api: [["marker", "ReactNode", "—"], ["ticks", "integer · 2–100", "—"], ["value", "number · 0–100", "Required"], ["status", "primary | success | warning | danger", "primary"]],
    related: ["Slider", "Status badge", "Card"],
  },
  Dialog: {
    description: "Open a focused task or ask for confirmation above the current view.",
    source: "dialog", parts: ["Dialog", "DialogTrigger", "DialogContent", "DialogHeader", "DialogTitle", "DialogDescription", "DialogBody", "DialogFooter", "DialogClose"],
    anatomy: "DialogTrigger opens the overlay. DialogContent contains a named header, the task and any footer actions. DialogClose returns focus to the trigger.",
    code: '<Dialog>\n  <DialogTrigger>View details</DialogTrigger>\n  <DialogContent>\n    <DialogHeader title="Team plan" description="Subscription details" />\n    <DialogBody>12 active members</DialogBody>\n    <DialogFooter><DialogClose>Done</DialogClose></DialogFooter>\n  </DialogContent>\n</Dialog>',
    customize: "Max width caps a centered dialog. Viewport margin sets its minimum space on each side on narrow screens. Docked sheets keep their own placement. Use the backdrop alone to separate the modal from the page. Keep its surface shadow-free and provide a title and a visible way to close it.",
    foundations: ["Sizing", "Spacing", "Elevation", "Radius", "Material"],
    api: [["open", "boolean", "—"], ["defaultOpen", "boolean", "false"], ["onOpenChange", "(open: boolean) => void", "—"],
      ["DialogContent.showClose", "boolean", "true"], ["DialogHeader.title", "ReactNode", "—"], ["DialogHeader.description", "ReactNode", "—"]],
    related: ["Button", "Alert", "Input"],
  },
  Tooltip: {
    description: "Show a brief explanation when a control receives focus or a pointer hovers over it.",
    source: "tooltip", parts: ["Tooltip", "TooltipTrigger", "TooltipContent"],
    anatomy: "Tooltip connects a focusable trigger with floating content. The shorthand content prop expects a TooltipProvider above it.",
    code: '<Tooltip>\n  <TooltipTrigger>Share</TooltipTrigger>\n  <TooltipContent side="top">Share this file</TooltipContent>\n</Tooltip>',
    customize: "Side offset sets the distance to the trigger. Viewport margin keeps the hint away from screen edges. Give icon buttons their own accessible name and keep essential instructions in the main view.",
    foundations: ["Spacing", "Elevation", "Typography", "Motion"],
    api: [["content", "ReactNode · shorthand", "—"], ["side", "top | right | bottom | left", "top"],
      ["TooltipContent.sideOffset", "number", "Side offset"], ["TooltipTrigger.asChild", "boolean", "false"]],
    related: ["Button", "Kbd", "Dialog"],
  },
  Avatar: {
    description: "Represent a person with a profile image or initials when the image is unavailable.",
    source: "avatar", parts: ["Avatar", "AvatarImage", "AvatarFallback"],
    anatomy: "Avatar sets the size and tone. AvatarImage displays a loaded photo and AvatarFallback fills the same space while it loads or if it fails.",
    code: '<Avatar size="40" color="blue">\n  <AvatarImage src="/profile.jpg" alt="Avery Lee" />\n  <AvatarFallback>AL</AvatarFallback>\n</Avatar>',
    customize: "Choose a size for the surrounding row. Use one or two initials for the fallback and provide alternative text when the image identifies the person.",
    foundations: ["Color", "Typography", "Spacing"],
    api: [["mark", "boolean", "false"], ["size", "24 | 32 | 40 | 48 | 64 · string", "40"], ["color", "gray | blue | orange | green | purple | yellow | red", "gray"],
      ["src", "string", "—"], ["alt", "string", "—"], ["children", "ReactNode", "—"]],
    related: ["Avatar group", "Status badge", "Card"],
  },
  "Avatar group": {
    description: "Show several people in one overlapping row with an optional remaining count.",
    source: "avatar", parts: ["AvatarGroup", "Avatar", "AvatarGroupCount"],
    anatomy: "AvatarGroup overlaps its direct children. Put AvatarGroupCount last and supply the number of people who are not shown.",
    code: '<AvatarGroup>\n  <Avatar size="32" color="blue">AL</Avatar>\n  <Avatar size="32" color="green">RW</Avatar>\n  <AvatarGroupCount>+3</AvatarGroupCount>\n</AvatarGroup>',
    customize: "Keep all avatars the same size. Use size 32 when the row includes a count and choose a short, consistent ordering for the visible members.",
    foundations: ["Spacing", "Color"],
    api: [["children", "Avatar and AvatarGroupCount", "—"], ["Avatar.size", "24 | 32 | 40 | 48 | 64 · string", "40"],
      ["AvatarGroupCount.children", "ReactNode", "—"]],
    related: ["Avatar", "Card", "Tooltip"],
  },
  Kbd: {
    description: "Display a key or keyboard shortcut next to the action it invokes.",
    source: "misc", parts: ["Kbd"],
    anatomy: "Kbd wraps the key name or symbol. By default it has more padding on the sides than above and below the text.",
    code: '<Kbd>⌘K</Kbd>',
    customize: "Adjust Horizontal padding and Vertical padding independently. Use separate keys for a sequence and match the shortcuts to the host platform.",
    foundations: ["Spacing", "Typography", "Radius", "Color"],
    api: [["children", "ReactNode", "—"], ["aria-label", "string", "—"]],
    related: ["Tooltip", "Input", "Button"],
  },
  "Image placeholder": {
    description: "Reserve space for a missing image with one of the built-in sky gradients.",
    source: "image-placeholder", parts: ["ImagePlaceholder"],
    anatomy: "The placeholder is decorative and hidden from screen readers. Choose a frame to reserve the image proportions.",
    code: '<ImagePlaceholder gradient="first-light" frame="banner" />',
    customize: "Pick an existing gradient by its identifier. Match the intended image proportions to keep the surrounding content still when the image arrives.",
    foundations: ["Radius", "Layout"],
    api: [["frame", "banner | preview | square | cover | icon", "—"], ["gradient", "GradientId", "Required"], ["aria-hidden", "boolean", "true"]],
    related: ["Card", "Avatar"],
  },
  "Color field": {
    description: "Open a color editor from a compact swatch and hexadecimal value in the studio.",
    source: "color-picker", parts: ["ColorField"],
    anatomy: "A trigger displays the current color. Its popover hosts the color picker and returns focus to the field when closed.",
    code: '<ColorField aria-label="Accent" value={color} onChange={setColor} />',
    customize: "The panel follows Popover positioning by default. Set Side offset or Viewport margin here to override that distance for color fields only. The panel shares the Select menu’s outline, shadow and motion.",
    foundations: ["Color", "Spacing", "Elevation", "Radius"],
    api: [["value", "Hex string", "Required"], ["onChange", "(hex: string) => void", "Required"], ["align", "start | center | end", "start"], ["aria-label", "string", "Color"]],
    related: ["Color picker", "Select", "Concentric corners"],
  },
  "Color picker": {
    description: "Explore saturation, brightness and hue or enter a six-digit hex color directly.",
    source: "color-picker", parts: ["ColorPicker"],
    anatomy: "The color area, hue slider and hex field share one value. Arrow keys move the selection and Shift increases the step.",
    code: '<ColorPicker value={color} onChange={setColor} />',
    customize: "Keep the draft in local state and commit it only after confirmation. The samples here stay local and leave the studio theme unchanged.",
    foundations: ["Color", "Radius"],
    api: [["value", "Hex string", "Required"], ["onChange", "(hex: string) => void", "Required"]],
    related: ["Color field", "Color area", "Color slider", "Color swatch picker"],
  },
  "Concentric corners": {
    description: "Inspect how a nested surface follows its container as radius and spacing change.",
    source: "studio/concentric-corners", parts: ["ConcentricCorners"],
    anatomy: "The studio measures a segmented tray and its active option at the same corner, then displays both radii and the inset.",
    code: '<ConcentricCorners titled={false} />',
    customize: "Choose Left or Right and change Radius or Spacing in Style. Inner radius equals the outer radius minus the visible inset, with a minimum of zero. Reuse the built-in concentric treatment.",
    foundations: ["Radius", "Spacing"],
    api: [["titled", "boolean", "true"]],
    related: ["Segmented control", "Color field", "Card"],
  },
};

export function componentAnatomy(name: ComponentName) {
  const { source, parts, code } = componentDocs[name];
  const path = source.startsWith("studio/") ? source : "ui/" + source;
  const files = new Map<string, Set<string>>([[path, new Set(parts)]]);
  for (const [, part] of code.matchAll(/<([A-Z]\w*)\b/g)) {
    if (parts.includes(part)) continue;
    const owner = Object.values(componentDocs).find(doc => doc.parts.includes(part));
    if (!owner) continue;
    const ownerPath = owner.source.startsWith("studio/") ? owner.source : "ui/" + owner.source;
    const names = files.get(ownerPath) ?? new Set<string>();
    names.add(part);
    files.set(ownerPath, names);
  }
  const imports = Array.from(files, ([ownerPath, names]) =>
    'import { ' + [...names].join(", ") + ' } from "@/components/' + ownerPath + '"').join("\n");
  if (name === "Badge") {
    return [
      '"use client"', 'import { useState } from "react"', 'import { Bell } from "lucide-react"', imports, "",
      "export function Example() {", "  const [unread, setUnread] = useState(8)",
      "  return (", "    " + code, "  )", "}",
    ].join("\n");
  }
  if (name === "Emoji reaction button") {
    return [
      '"use client"', 'import { useState } from "react"', imports, "",
      "export function Example() {", '  const [emoji, setEmoji] = useState("👍")',
      "  return " + code, "}",
    ].join("\n");
  }
  if (name === "Color field" || name === "Color picker") {
    return [
      '"use client"', 'import { useState } from "react"', imports, "",
      "export function Example({ initialColor }: { initialColor: string }) {",
      "  const [color, setColor] = useState(initialColor)",
      "  return " + code, "}",
    ].join("\n");
  }
  return imports + "\n\n" + code;
}

export function componentPrompt(name: ComponentName, mode: Mode, native: boolean, components: ComponentSettings = {}) {
  const doc = componentDocs[name];
  const parts = doc.parts.filter((part) => Object.hasOwn(aiContract.components, part));
  const context = [
    "# " + systemName + " · " + name,
    doc.description,
    "Use the installed " + mode + " theme in the " + (native ? "Native-sized React preview" : "Web preview") + ".",
    doc.anatomy,
    ...guidance[name],
    ...(Object.keys(components).length ? [settingsPrompt(components)] : []),
    ...aiContract.rules,
    workflowGuidance(),
    labelRowRule,
    coloredContentRule,
    alignmentRule,
    concentricRule,
    "Use built-in treatments only. Never calculate or override styles.",
    primaryContrastGuidance,
  ];
  if (!parts.includes(doc.parts[0])) {
    return [...context,
      "This component is available for preview only under the current AI contract.",
      "Existing React parts for maintainer review: " + doc.parts.join(", ") + ".",
      doc.customize,
      "Write a plain-language handoff for the maintainer covering " + name + " behavior, states and accessibility. Do not generate a plan, implementation or substitute.",
    ].join("\n");
  }
  return [...context,
    "Compose a JSON pattern plan for " + name + " using only these registered parts and permitted props.",
    JSON.stringify(Object.fromEntries(parts.map((part) => [part, aiContract.components[part]])), null, 2),
    'Return only a JSON object with kind "pattern" and a children array. Each child has component, optional plain text, permitted props and optional children.',
    "If essential behavior requires an unavailable prop or part, identify it for the maintainer and stop. Validate the plan with pnpm check:ai before use.",
  ].join("\n");
}
