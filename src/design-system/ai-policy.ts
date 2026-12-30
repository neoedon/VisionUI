import { typeScale } from "./theme";
import { chartBarWidths, dialogMaxWidths, selectMaxHeights, stepList, waveBarWidths } from "./foundation-values";
import { bridge, shadowLevels, stateColors, themeVariables } from "./tokens";
import { defaultConfig } from "./config";
import { peerControlHeightCheck } from "./guidelines";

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
    "Never nest a Button inside a Button. Group independent actions as siblings in ButtonGroup.",
    "In pages and patterns, place SelectTrigger and SelectContent under Select, SelectValue under SelectTrigger, and SelectItem under SelectContent or its SelectGroup. SelectLabel belongs in SelectGroup. Omit SelectTrigger.size for the default medium size.",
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

// The nearest Select part determines context. Intermediate layout wrappers are transparent.
export const selectParents: ReadonlyMap<string, readonly string[]> = new Map([
  ["SelectTrigger", ["Select"]],
  ["SelectValue", ["SelectTrigger"]],
  ["SelectContent", ["Select"]],
  ["SelectGroup", ["SelectContent"]],
  ["SelectLabel", ["SelectGroup"]],
  ["SelectItem", ["SelectContent", "SelectGroup"]],
]);

export type PlanDiagnostic = {
  code: string;
  severity: "error";
  path: string;
  message: string;
  suggestion: string;
  allowedValues?: readonly string[];
};

export function formatDiagnostic(issue: PlanDiagnostic) {
  return issue.message + " [" + issue.code + " at " + issue.path + "] " + issue.suggestion;
}

function fieldPath(path: string, key: string) {
  if (!/^[a-zA-Z_$][\w$]*$/.test(key)) return path + "[" + JSON.stringify(key) + "]";
  return path ? path + "." + key : key;
}

// All consumers share one traversal. Only inspect data, never render or execute a plan.
export function inspectPlan(plan: unknown) {
  const diagnostics: PlanDiagnostic[] = [];
  let truncated = false;
  const add = (code: string, path: string, message: string, suggestion: string, allowedValues?: readonly string[]) => {
    // Bound error amplification for large untrusted requests.
    if (diagnostics.length >= 32) {
      truncated = true;
      return;
    }
    diagnostics.push({ code, severity: "error", path, message, suggestion, ...(allowedValues && { allowedValues }) });
  };
  function only(obj: Record<string, unknown>, keys: string[], path: string, name?: string) {
    for (const key of Object.keys(obj)) {
      if (keys.includes(key)) continue;
      const suggestion = name === "SelectTrigger" && key === "size"
        ? "Omit size. SelectTrigger defaults to medium."
        : name && !keys.length ? "Omit props. " + name + " has no writable plan props."
        : "Remove the field. Allowed fields are " + keys.join(", ") + ".";
      add("FIELD_NOT_ALLOWED", fieldPath(path, key), 'Field "' + key + '" is not permitted.', suggestion, keys);
    }
  }

  function nodes(list: unknown, path: string, depth: number, inButton: boolean, selectPart?: string) {
    if (!Array.isArray(list) || !list.length || depth > 32) {
      add("INVALID_CHILDREN", path, "Expected a non-empty component list within 32 levels.",
        "Supply a non-empty array of component nodes and keep nesting within 32 levels.");
      return;
    }
    for (const [index, node] of list.entries()) {
      const here = path + "[" + index + "]";
      if (!record(node)) {
        add("INVALID_NODE", here, "Expected a registered component.", "Use an object with a component name.");
        continue;
      }
      only(node, ["component", "text", "props", "children"], here);
      const name = node.component;
      if (typeof name !== "string" || !Object.hasOwn(components, name)) {
        add("UNREGISTERED_COMPONENT", here + ".component", "Unregistered component.",
          "Use an exact registered name from the contract or search_components.");
        continue;
      }
      if ("text" in node && typeof node.text !== "string") {
        add("INVALID_TEXT", here + ".text", "Text must be a string.", "Provide plain text or omit text.");
      }
      if ("props" in node) {
        if (!record(node.props)) {
          add("INVALID_PROPS", here + ".props", "Expected component props.", "Provide an object or omit props.");
        } else {
          const allowed = components[name];
          only(node.props, Object.keys(allowed), here + ".props", name);
          for (const [key, value] of Object.entries(node.props)) {
            if (!Object.hasOwn(allowed, key)) continue;
            const values = allowed[key];
            if (typeof value !== "string" || !values.includes(value)) {
              add("UNSUPPORTED_PROP", fieldPath(here + ".props", key), "Unsupported " + name + "." + key + ".",
                "Choose one of " + values.join(", ") + " or omit the property.", values);
            }
          }
        }
      }
      if (name === "Button" && inButton) {
        add("NESTED_BUTTON", here, "Button cannot be nested inside Button.",
          "Keep one Button for one action. For independent actions use sibling Buttons in a ButtonGroup.");
      }
      const parents = selectParents.get(name);
      // Component plans can document a fragment, e.g. just a menu and its items.
      if (checkContext && parents && (!selectPart || !parents.includes(selectPart))) {
        add("SELECT_CONTEXT", here, name + " requires " + parents.join(" or ") + ".",
          "Use Select > SelectTrigger > SelectValue and Select > SelectContent > SelectItem. " +
          "For groups use SelectContent > SelectGroup with SelectLabel and SelectItem.", parents);
      }
      if ("children" in node) {
        nodes(node.children, here + ".children", depth + 1, inButton || name === "Button",
          name === "Select" || parents ? name : selectPart);
      }
    }
  }

  const checkContext = record(plan) && (plan.kind === "page" || plan.kind === "pattern");
  if (!record(plan)) {
    add("INVALID_PLAN", "$", "Expected a JSON object.", "Provide a page, pattern or component plan.");
  } else if (plan.kind === "component") {
    only(plan, ["kind", "tokens", "children"], "");
    if (!record(plan.tokens) || !Object.keys(plan.tokens).length) {
      add("INVALID_TOKENS", "tokens", "Expected named semantic token bindings.", "Choose an approved slot and its semantic token.");
    } else {
      only(plan.tokens, Object.keys(slots), "tokens");
      for (const [slot, token] of Object.entries(plan.tokens)) {
        if (!Object.hasOwn(slots, slot)) continue;
        if (typeof token !== "string" || !slots[slot].includes(token)) {
          add("INVALID_TOKEN", fieldPath("tokens", slot),
            slot + " cannot use " + (typeof token === "string" ? token : "a raw value") + ". Use an existing " + slot + " token.",
            "Choose from the approved tokens for this slot.", slots[slot]);
        }
      }
    }
    if ("children" in plan) nodes(plan.children, "children", 1, false);
  } else if (checkContext) {
    only(plan, ["kind", "children"], "");
    nodes(plan.children, "children", 1, false);
  } else {
    add("INVALID_KIND", "kind", "Only component, pattern and page plans are permitted.",
      "Choose a supported kind.", ["component", "pattern", "page"]);
  }
  const allowed = diagnostics.length === 0;
  return {
    allowed, scope: "declarative plan", diagnostics, truncated,
    ...(allowed && checkContext ? { renderedControlCheck: peerControlHeightCheck } : {}),
  };
}

// Keep the throwing API for existing template and release checks.
export function validatePlan(plan: unknown) {
  const { diagnostics } = inspectPlan(plan);
  if (diagnostics.length) throw Error(formatDiagnostic(diagnostics[0]));
}
