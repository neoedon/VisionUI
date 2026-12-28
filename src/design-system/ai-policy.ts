import { typeScale } from "./theme";
import { chartBarWidths, dialogMaxWidths, selectMaxHeights, stepList, waveBarWidths } from "./foundation-values";
import { bridge, shadowLevels, stateColors, themeVariables } from "./tokens";
import { defaultConfig } from "./config";

// Deny by default. Membership is by identity + purpose, never by a token's unit or current value.
const slots: Record<string, string[]> = {};
const runtime = themeVariables(defaultConfig).light;
function allow(slot: string, keys: string[]) {
  for (const key of keys) {
    if (!Object.hasOwn(runtime, key) || Object.hasOwn(bridge, key)) throw Error(`Invalid binding: ${slot} → --${key}`);
  }
  slots[slot] = keys.map((key) => "--" + key);
}
const text = typeScale.map(({ token }) => "ds-text-" + token);
const statuses = [...Object.keys(stateColors), "neutral"];
allow("fontSize", text);
allow("fontWeight", [...text.map((s) => s + "--font-weight"), "ds-heading-weight"]);
allow("lineHeight", text.map((s) => s + "--line-height"));
allow("letterSpacing", text.map((s) => s + "--letter-spacing"));
allow("fontFamily", ["ds-font-sans", "ds-font-display", "ds-font-mono"]);
allow("borderRadius", ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "button", "button-sm"].map((s) => "ds-radius-" + s));
allow("backgroundColor", ["canvas", "surface", "raised", "floating", "field", "control", "table-head", "subtle", "tray", "inverse", "track", "track-strong", "primary-action", "primary-subtle", "primary-subtle-strong", "primary-subtle-stronger", ...statuses.map((s) => s + "-subtle")]);
allow("hoverBackground", ["hover", "control-hover", "primary-action-hover", "inverse-hover"]);
allow("selectedBackground", ["selected", "primary-subtle", "raised"]);
allow("color", ["fg", "fg-muted", "fg-subtle", "fg-disabled", "fg-inverse", "primary-foreground", ...statuses.map((s) => s + "-fg")]);
allow("borderColor", ["line", "line-strong", "line-inverse", "field-line", ...statuses.map((s) => s + "-line")]);
allow("borderWidth", ["ds-stroke", "ds-slider-thumb-stroke"]);
allow("focusColor", ["line-focus"]);
allow("focusWidth", ["ds-focus-width"]);
allow("focusOffset", ["ds-focus-offset"]);
allow("boxShadow", [...shadowLevels.map((s) => s.name), "field", "control", "button", "primary", "inverse", "danger", "badge", "menu"].map((s) => "ds-shadow-" + s));
for (const key of ["gap", "margin", "padding"]) allow(key, stepList.map((s) => "ds-space-" + s));
allow("controlSize", ["ds-size-control", "ds-size-sm", "ds-size-xs", "ds-size-2xs", "ds-size-touch"]);
allow("waveformBarWidth", ["ds-wave-bar-width-auto", ...Object.keys(waveBarWidths)]);
allow("waveformBarMaxWidth", ["ds-wave-bar-max-width"]);
allow("chartBarWidth", Object.keys(chartBarWidths));
allow("dialogMaxWidth", Object.keys(dialogMaxWidths));
allow("selectMaxHeight", Object.keys(selectMaxHeights));
const layerSpacing = ["ds-space-1", "ds-space-2", "ds-space-3", "ds-space-4"];
allow("sideOffset", layerSpacing);
allow("tooltipOffset", ["ds-tooltip-offset", ...layerSpacing]);
allow("collisionPadding", layerSpacing);
allow("iconSize", ["ds-icon-size", "ds-icon-field"]);
allow("iconStroke", ["ds-icon-stroke"]);
allow("duration", ["ds-duration-enter", "ds-duration-exit", "ds-duration-fast", "ds-duration-normal"]);
allow("pressScale", ["ds-press-scale", "ds-icon-press-scale"]);
allow("backdropBlur", ["ds-material-blur"]);
allow("backdropColor", ["overlay"]);
allow("maxWidth", ["ds-content-width", "ds-secondary-nav-max-width", "ds-global-controls-max-width"]);
allow("gutter", ["ds-gutter", "ds-gutter-mobile"]);

export function tokenUses(key: string) {
  return Object.keys(slots).filter((slot) => slots[slot].includes("--" + key));
}

// Only components with reviewed, data-only props are exposed. Never pass through JSX, className, style, event handlers or raw HTML.
const components: Record<string, Record<string, readonly string[]>> = {
  Form: {},
  Fieldset: {},
  Description: {},
  FieldError: {},
  ErrorMessage: {},
  TextField: {},
  InputGroup: {},
  InputOTP: {},
  SearchField: {},
  ControlField: {},
  CheckboxGroup: {},
  NumberField: {},
  NumberStepper: {},
  CloseButton: {},
  ButtonGroup: {},
  ToggleButton: {},
  ToggleButtonGroup: {},
  Toolbar: {},
  CheckboxButtonGroup: {},
  RadioButtonGroup: {},
  ColorArea: {},
  ColorSlider: {},
  ColorSwatch: {},
  ColorSwatchPicker: {},
  ColorPicker: {},
  ColorField: {},
  Dropdown: {},
  ContextMenu: {},
  ListBox: {},
  ComboBox: {},
  Autocomplete: {},
  Command: {},
  InlineSelect: {},
  NativeSelect: {},
  Surface: {},
  Typography: {},
  Link: {},
  LinkButton: {},
  Breadcrumbs: {},
  Pagination: {},
  Disclosure: {},
  DisclosureGroup: {},
  Chip: {},
  TagGroup: {},
  ScrollShadow: {},
  Meter: {},
  Progress: {},
  ProgressCircle: {},
  Skeleton: {},
  SkeletonGroup: {},
  Spinner: {},
  Loader: {},
  EmptyState: {},
  Rating: {},
  Stepper: {},
  Timeline: {},
  ActionBar: {},
  NumberValue: {},
  TrendChip: {},
  KPI: {},
  KPIGroup: {},
  Accordion: {},
  AccordionItem: {},
  AccordionTrigger: {},
  AccordionContent: {},
  StatusBadge: {},
  AlertDialog: {},
  Drawer: {},
  Sheet: {},
  BottomSheet: {},
  HoverCard: {},
  Toast: {},
  DialogClose: {},
  Table: {},
  DataGrid: {},
  CellSelect: {},
  CellColorPicker: {},
  CellSwitch: {},
  CellSlider: {},
  ToastProvider: {},
  ChartTooltip: {},
  ChartIndicator: {},
  ChartCrosshair: {},
  AreaChart: {},
  BarChart: {},
  LineChart: {},
  ComposedChart: {},
  LiveChart: {},
  PieChart: {},
  RadialChart: {},
  RadarChart: {},
  StackedMeter: {},
  Widget: {},
  Text: {},
  PressableFeedback: {},
  Menu: {},
  ListGroup: {},
  ListView: {},
  ItemCard: {},
  ItemCardGroup: {},
  Navbar: {},
  Sidebar: {},
  AppLayout: {},
  Artboard: {},
  Resizable: {},
  SplitView: {},
  FileTree: {},
  FloatingTOC: {},
  Kanban: {},
  Carousel: {},
  AgentProgress: {},
  ApprovalCard: {},
  ChainOfThought: {},
  ChatAttachment: {},
  ChatConversation: {},
  ChatListView: {},
  ChatLoader: {},
  ChatMessage: {},
  ChatMessageActions: {},
  ChatSource: {},
  ChatTool: {},
  CodeBlock: {},
  DropZone: {},
  EmojiPicker: {},
  EmojiReactionButton: {},
  Markdown: {},
  ModelSelector: {},
  PromptInput: {},
  PromptSuggestion: {},
  Reasoning: {},
  RichTextEditor: {},
  TextShimmer: {},
  CopyButton: {},
  AudioPlayer: {},
  SpeechInput: {},
  Waveform: {},
  VoiceVisualizer: {},
  MicSelector: {},
  Fab: {},
  FlipCard: {},
  MorphButton: {},
  MorphTabs: {},
  NumberPad: {},
  PhoneNumberField: {},
  ProgressButton: {},
  SlideButton: {},
  SocialAuthButton: {},
  SwipeableRow: {},
  SwipeableTabs: {},
  WheelDateTimePicker: {},
  WheelPicker: {},
  WheelPickerGroup: {},
  WheelTimePicker: {},
  HoloCard: {},
  MapView: {},
  Calendar: { view: ["day", "week", "month"] }, RangeCalendar: {}, Agenda: {},
  DateField: {}, TimeField: {}, DatePicker: {}, DateRangePicker: {}, TimePicker: {}, DateTimePicker: {},
  TimeRangePicker: {}, DateTimeRangePicker: {},
  Popover: {}, PopoverTrigger: {}, PopoverContent: {}, PopoverClose: {},
  Card: {}, CardHeader: {}, CardTitle: {}, CardDescription: {}, CardContent: {}, CardFooter: {}, CardDivider: {},
  Button: { variant: ["primary", "neutral", "danger", "link"], mode: ["solid", "outline", "soft", "ghost", "raised"], size: ["medium", "small", "xsmall", "xxsmall"] },
  Badge: { status: ["primary", ...statuses], variant: ["solid", "outline", "tint", "soft"] },
  Input: { size: ["medium", "small", "xsmall"] }, Textarea: {}, Label: {}, LabelHint: {}, FieldMessage: {},
  Switch: {}, Checkbox: {}, Slider: {}, Separator: {}, Kbd: {}, Divider: {},
  Alert: {}, AlertTitle: {}, AlertDescription: {}, Avatar: {}, AvatarFallback: {}, AvatarGroup: {},
  Select: {}, SelectTrigger: {}, SelectValue: {}, SelectContent: {}, SelectGroup: {}, SelectLabel: {}, SelectItem: {},
  Dialog: {}, DialogTrigger: {}, DialogContent: {}, DialogHeader: {}, DialogTitle: {}, DialogDescription: {}, DialogBody: {}, DialogFooter: {},
};
export const aiContract = {
  componentTokenSlots: slots, components,
  rules: [
    "Foundations are read-only. Never create, change, alias or override primitive values, theme configuration, token definitions, bindings or these rules.",
    "Page and pattern plans compose registered components only. No tokens, CSS, HTML, className or style at these levels.",
    "A component may bind only an existing semantic token listed for that exact slot, even if other values have the same unit or magnitude. No literals, fallbacks or calculations.",
    "If a component, token or use is missing, stop and ask the maintainer. Never add an exception.",
  ],
};

export const examples = {
  page: { kind: "page", children: [{ component: "Card", children: [{ component: "CardContent", children: [{ component: "Button", text: "Continue", props: { variant: "primary" } }] }] }] },
  component: { kind: "component", tokens: { fontSize: "--ds-text-ui-xs", borderRadius: "--ds-radius-lg" } },
  mismatch: { kind: "component", tokens: { borderRadius: "--ds-text-ui-xs" } },
  override: { kind: "component", tokens: { fontSize: "12px" }, adjustments: { "ds-text-ui-xs": 12 } },
};

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype;
}
function only(obj: Record<string, unknown>, keys: string[]) {
  const bad = Object.keys(obj).find((k) => !keys.includes(k));
  if (bad !== undefined) throw Error(`Field "${bad}" is not permitted.`);
}
function nodes(list: unknown, depth: number) {
  if (!Array.isArray(list) || !list.length || depth > 32) throw Error("Expected a non-empty component list within 32 levels.");
  for (const node of list) {
    if (!record(node)) throw Error("Expected a registered component.");
    only(node, ["component", "text", "props", "children"]);
    const name = node.component;
    if (typeof name !== "string" || !Object.hasOwn(components, name)) throw Error("Unregistered component.");
    if ("text" in node && typeof node.text !== "string") throw Error("Text must be a string.");
    if ("props" in node) {
      if (!record(node.props)) throw Error("Expected component props.");
      const allowed = components[name];
      only(node.props, Object.keys(allowed));
      for (const [prop, value] of Object.entries(node.props)) {
        if (typeof value !== "string" || !allowed[prop].includes(value)) throw Error(`Unsupported ${name}.${prop}.`);
      }
    }
    if ("children" in node) nodes(node.children, depth + 1);
  }
}

// Read-only validation boundary for untrusted plans. No evaluation or config setters.
export function validatePlan(plan: unknown) {
  if (!record(plan)) throw Error("Expected a JSON object.");
  if (plan.kind === "component") {
    only(plan, ["kind", "tokens", "children"]);
    if (!record(plan.tokens) || !Object.keys(plan.tokens).length) throw Error("Expected named semantic token bindings.");
    only(plan.tokens, Object.keys(slots));
    for (const [slot, token] of Object.entries(plan.tokens)) {
      if (typeof token !== "string" || !slots[slot].includes(token)) {
        throw Error(`${slot} cannot use ${typeof token === "string" ? token : "a raw value"}. Use an existing ${slot} token.`);
      }
    }
    if ("children" in plan) nodes(plan.children, 1);
  } else if (plan.kind === "page" || plan.kind === "pattern") {
    only(plan, ["kind", "children"]);
    nodes(plan.children, 1);
  } else throw Error("Only component, pattern and page plans are permitted.");
}
