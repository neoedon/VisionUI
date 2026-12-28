// Stable field names identify individual parts (e.g. Slider track, fill and thumb).
// Only utilities from this table can be rendered, never a class from saved data.
type Box = "Select menu" | "Dialog frame";
type PlacementProp = "sideOffset" | "collisionPadding";
type Field = {
  label: string;
  slot: string;
  choices: Record<string, string>;
  part?: Box;
  placement?: { prop: PlacementProp; initial: string };
};
function field(label: string, slot: string, choices: Record<string, string>, part?: Box): Field {
  return { label, slot, choices, part };
}

// Radix positions portals using numbers. Keep the references here and
// resolve them against the active theme only at the Radix boundary.
function placementField(label: string, slot: string, prop: PlacementProp, initial: string): Field {
  const tokens = ["--ds-space-1", "--ds-space-2", "--ds-space-3", "--ds-space-4"];
  if (!tokens.includes(initial)) tokens.unshift(initial);
  return { label, slot, choices: Object.fromEntries(tokens.map(token => [token, token])), placement: { prop, initial } };
}
const sideOffset = placementField("Side offset", "sideOffset", "sideOffset", "--ds-space-2");
const tooltipOffset = placementField("Side offset", "tooltipOffset", "sideOffset", "--ds-tooltip-offset");
const collisionPadding = placementField("Viewport margin", "collisionPadding", "collisionPadding", "--ds-space-3");
const dialogMargin = field("Viewport margin", "margin", {
  "--ds-space-1": "inset-x-(--ds-space-1)", "--ds-space-2": "inset-x-(--ds-space-2)",
  "--ds-space-3": "inset-x-(--ds-space-3)", "--ds-space-4": "inset-x-(--ds-space-4)",
  "--ds-space-5": "inset-x-(--ds-space-5)", "--ds-space-6": "inset-x-(--ds-space-6)",
}, "Dialog frame");
const dialogMaxWidth = field("Max width", "dialogMaxWidth", {
  "--ds-dialog-max-width-sm": "max-w-(--ds-dialog-max-width-sm)",
  "--ds-dialog-max-width-md": "max-w-(--ds-dialog-max-width-md)",
  "--ds-dialog-max-width-lg": "max-w-(--ds-dialog-max-width-lg)",
  "--ds-dialog-max-width-xl": "max-w-(--ds-dialog-max-width-xl)",
}, "Dialog frame");
const selectMaxHeight = field("Max height", "selectMaxHeight", {
  "--ds-select-max-height-sm": "max-h-[min(var(--radix-select-content-available-height),var(--ds-select-max-height-sm))]",
  "--ds-select-max-height-md": "max-h-[min(var(--radix-select-content-available-height),var(--ds-select-max-height-md))]",
  "--ds-select-max-height-lg": "max-h-[min(var(--radix-select-content-available-height),var(--ds-select-max-height-lg))]",
  "--ds-select-max-height-xl": "max-h-[min(var(--radix-select-content-available-height),var(--ds-select-max-height-xl))]",
}, "Select menu");
const chartBarWidth = field("Bar width", "chartBarWidth", {
  "--ds-chart-bar-width-xs": "[&_[data-bar]]:w-(--ds-chart-bar-width-xs)",
  "--ds-chart-bar-width-sm": "[&_[data-bar]]:w-(--ds-chart-bar-width-sm)",
  "--ds-chart-bar-width-md": "[&_[data-bar]]:w-(--ds-chart-bar-width-md)",
  "--ds-chart-bar-width-lg": "[&_[data-bar]]:w-(--ds-chart-bar-width-lg)",
  "--ds-chart-bar-width-xl": "[&_[data-bar]]:w-(--ds-chart-bar-width-xl)",
});
const background = field("Background", "backgroundColor", {
  "--surface": "bg-surface", "--raised": "bg-raised", "--field": "bg-field",
  "--subtle": "bg-subtle", "--primary-subtle": "bg-primary-subtle",
});
const text = field("Text", "color", { "--fg": "text-fg", "--fg-muted": "text-fg-muted" });
const family = field("Font family", "fontFamily", {
  "--ds-font-sans": "font-sans", "--ds-font-display": "font-display", "--ds-font-mono": "font-mono",
});
const type = field("Type style", "fontSize", {
  "--ds-text-ui-xs": "text-ui-xs", "--ds-text-ui-sm": "text-ui-sm", "--ds-text-ui-md": "text-ui-md",
  "--ds-text-body-xs": "text-body-xs", "--ds-text-body-sm": "text-body-sm", "--ds-text-body-md": "text-body-md",
});
const radius = field("Corner radius", "borderRadius", {
  "--ds-radius-xs": "rounded-xs", "--ds-radius-sm": "rounded-sm", "--ds-radius-md": "rounded-md",
  "--ds-radius-lg": "rounded-lg", "--ds-radius-xl": "rounded-xl", "--ds-radius-2xl": "rounded-2xl", "--ds-radius-3xl": "rounded-3xl",
});
const parentRadius = field("Outer radius", "borderRadius", {
  "--ds-radius-sm": "rounded-parent-sm", "--ds-radius-lg": "rounded-parent-lg",
  "--ds-radius-xl": "rounded-parent-xl", "--ds-radius-2xl": "rounded-parent-2xl", "--ds-radius-3xl": "rounded-parent-3xl",
});
const gap = field("Gap", "gap", {
  "--ds-space-1": "gap-(--ds-space-1)", "--ds-space-2": "gap-(--ds-space-2)",
  "--ds-space-3": "gap-(--ds-space-3)", "--ds-space-4": "gap-(--ds-space-4)",
});
const padding = field("Padding", "padding", {
  "--ds-space-1": "p-(--ds-space-1)", "--ds-space-2": "p-(--ds-space-2)",
  "--ds-space-3": "p-(--ds-space-3)", "--ds-space-4": "p-(--ds-space-4)",
});
const waveBarWidth = field("Bar width", "waveformBarWidth", {
  "--ds-wave-bar-width-1": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-1)",
  "--ds-wave-bar-width-2": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-2)",
  "--ds-wave-bar-width-3": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-3)",
  "--ds-wave-bar-width-4": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-4)",
  "--ds-wave-bar-width-5": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-5)",
  "--ds-wave-bar-width-6": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-6)",
  "--ds-wave-bar-width-7": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-7)",
  "--ds-wave-bar-width-8": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-8)",
  "--ds-wave-bar-width-9": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-9)",
  "--ds-wave-bar-width-10": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-10)",
  "--ds-wave-bar-width-11": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-11)",
  "--ds-wave-bar-width-12": "[&_[data-wave-bar]]:w-(--ds-wave-bar-width-12)",
});
// Old version-1 files and links used pixel strings. Only migrate exact choices.
const legacyWaveWidths = new Map(Object.keys(waveBarWidth.choices).map(token => [
  token.slice("--ds-wave-bar-width-".length) + "px", token,
]));
const horizontalPadding = field("Horizontal padding", "padding", {
  "--ds-space-1": "px-(--ds-space-1)", "--ds-space-2": "px-(--ds-space-2)",
  "--ds-space-3": "px-(--ds-space-3)", "--ds-space-4": "px-(--ds-space-4)",
});
const verticalPadding = field("Vertical padding", "padding", {
  "--ds-space-1": "py-(--ds-space-1)", "--ds-space-2": "py-(--ds-space-2)",
  "--ds-space-3": "py-(--ds-space-3)", "--ds-space-4": "py-(--ds-space-4)",
});
const swatchBorder = field("Stroke", "borderColor", {
  "--line": "border-line", "--line-strong": "border-line-strong",
});
const kbdStroke = field("Stroke", "borderColor", {
  "--line": "ring-line", "--line-strong": "ring-line-strong",
});
const legacyKbd = [background, text, family, type, padding, radius, kbdStroke];
const track = field("Track", "backgroundColor", { "--track": "bg-track", "--track-strong": "bg-track-strong" });
const elevation = field("Elevation", "boxShadow", {
  "--ds-shadow-xs": "shadow-xs", "--ds-shadow-sm": "shadow-sm", "--ds-shadow-md": "shadow-md",
});
const tray = [field("Tray", "backgroundColor", { "--tray": "bg-tray", "--subtle": "bg-subtle", "--primary-subtle": "bg-primary-subtle" }), gap, parentRadius];

// Keep action pairs, disabled states and focus rings under component control.
export const fields = {
  "Artboard": [radius],
  "Map": [gap, radius],
  "Fab": [gap, padding],
  "Morph button": [family, type],
  "Progress button": [gap, padding],
  "Social auth button": [gap, padding],
  "Slide button": [gap],
  "Flip card": [gap, padding],
  "Holo card": [gap, padding],
  "Swipeable row": [gap, padding],
  "Swipeable tabs": [gap, padding],
  "Morph tabs": [gap, padding],
  "Phone number field": [gap],
  "Number pad": [gap, padding],
  "Wheel picker": [gap, family, type],
  "Wheel picker group": [gap, padding],
  "Wheel time picker": [padding],
  "Wheel date time picker": [gap, padding],
  "Audio player": [gap, padding],
  "Mic selector": [gap],
  "Waveform": [padding, waveBarWidth],
  "Voice visualizer": [gap],
  "Speech input": [gap, padding],
  "Copy button": [family, type],
  "Code block": [padding, type, text],
  "Markdown": [gap, padding],
  "Rich text editor": [gap],
  "Drop zone": [padding, radius],
  "Prompt input": [gap, padding],
  "Prompt suggestion": [family, type],
  "Model selector": [horizontalPadding],
  "Emoji picker": [padding],
  "Emoji reaction button": [gap, type],
  "Chat attachment": [gap, padding, radius],
  "Chat source": [gap, padding],
  "Chat message actions": [gap, padding],
  "Chat message": [gap, padding],
  "Chat list view": [padding],
  "Chat conversation": [gap, padding],
  "Chat loader": [gap],
  "Text shimmer": [family, type, text],
  "Agent progress": [gap, padding],
  "Chain of thought": [padding],
  "Reasoning": [gap, padding],
  "Chat tool": [gap, padding],
  "Approval card": [gap, padding],
  "Text": [gap],
  "Pressable feedback": [padding, radius],
  "Menu": [gap],
  "List group": [gap, padding],
  "List view": [gap],
  "Item card": [gap, padding],
  "Item card group": [gap],
  "File tree": [gap],
  "Carousel": [gap],
  "Kanban": [gap],
  "Navbar": [gap],
  "Sidebar": [gap],
  "App layout": [gap],
  "Floating TOC": [padding],
  "Resizable": [gap],
  "Split view": [gap],
  "Area chart": [gap, padding],
  "Bar chart": [gap, padding, chartBarWidth],
  "Line chart": [gap, padding],
  "Composed chart": [gap, padding, chartBarWidth],
  "Live chart": [gap, padding],
  "Pie chart": [gap, padding],
  "Radial chart": [gap, padding],
  "Radar chart": [gap, padding],
  "Stacked meter": [gap],
  "Widget": [gap, padding],
  "Chart tooltip": [gap],
  "Chart indicator": [radius],
  "Chart crosshair": [text],
  "Alert dialog": [gap],
  "Sheet": [gap, padding],
  "Drawer": [gap],
  "Bottom sheet": [gap],
  "Hover card": [gap, padding, radius, sideOffset, collisionPadding],
  "Toast": [gap, padding, radius],
  "Table": [family, type, text],
  "Data grid": [gap],
  "Cell select": [padding],
  "Cell slider": [gap],
  "Cell switch": [gap],
  "Cell color picker": [padding],
  "Link": [family, type, gap],
  "Link button": [family, type, radius],
  "Breadcrumbs": [family, type, gap],
  "Pagination": [gap],
  "Disclosure": [padding, family, type],
  "Disclosure group": [gap],
  "Stepper": [gap],
  "Surface": [background, padding, gap, radius],
  "Typography": [text, family, type],
  "Scroll shadow": [padding, radius],
  "Empty state": [padding, gap],
  "Chip": [gap, radius],
  "Tag group": [gap],
  "Action bar": [gap, padding],
  "Rating": [gap],
  "Timeline": [gap],
  "Skeleton": [track, radius],
  "Skeleton group": [gap],
  "Spinner": [gap, text, family, type],
  "Loader": [gap],
  "Meter": [gap],
  "Progress circle": [text, family, type],
  "Number value": [text, family, type],
  "Trend chip": [gap, radius],
  "KPI": [gap, padding],
  "KPI group": [gap],
  "Dropdown": [gap, family, type, sideOffset, collisionPadding],
  "Context menu": [gap, family, type, collisionPadding],
  "List box": [gap, family, type],
  "Combo box": [gap],
  "Autocomplete": [gap],
  "Command": [gap],
  "Inline select": [horizontalPadding],
  "Native select": [gap, padding, radius, background],
  "Color area": [swatchBorder],
  "Color slider": [horizontalPadding],
  "Color swatch": [radius, swatchBorder],
  "Color swatch picker": [gap],
  "Form": [gap, padding],
  "Fieldset": [gap],
  "Description": [family, type, gap],
  "Field error": [family, type, gap],
  "Error message": [gap, type, family],
  "Input group": [gap],
  "Search field": [gap],
  "Input OTP": [family, type],
  "Text field": [gap],
  "Control field": [gap],
  "Number field": [family, type],
  "Number stepper": [family, type, text],
  "Checkbox group": [gap],
  "Checkbox button group": [gap],
  "Radio button group": [gap],
  "Button group": [gap],
  "Toggle button": [radius, type, family],
  "Toggle button group": [gap, padding],
  "Toolbar": [gap, padding, radius, background],
  "Close button": [radius],
  Button: [family, type, radius],
  Input: [background, text, family, type, horizontalPadding, radius],
  Textarea: [background, text, family, type, padding, radius],
  Label: [text, family, type],
  "Field message": [family, type, gap],
  Select: [text, family, type, gap, radius, sideOffset, collisionPadding, selectMaxHeight],
  Checkbox: [radius, elevation],
  "Radio group": [gap],
  Switch: [field("On track", "backgroundColor", {
    "--primary-action": "enabled:data-[state=checked]:bg-primary-action", "--inverse": "enabled:data-[state=checked]:bg-inverse",
  })],
  Slider: [
    field("Track", "backgroundColor", {
      "--track": "[&_[data-slot=slider-track]]:bg-track", "--track-strong": "[&_[data-slot=slider-track]]:bg-track-strong",
    }),
    field("Fill", "backgroundColor", {
      "--primary-action": "[&_[data-slot=slider-fill]]:bg-primary-action", "--inverse": "[&_[data-slot=slider-fill]]:bg-inverse",
    }),
    field("Thumb", "backgroundColor", {
      "--surface": "[&_[role=slider]]:bg-surface", "--raised": "[&_[role=slider]]:bg-raised",
      "--primary-action": "[&_[role=slider]]:bg-primary-action", "--inverse": "[&_[role=slider]]:bg-inverse",
    }),
  ],
  "Tile group": [gap],
  Tabs: [gap],
  "Segmented control": tray,
  Accordion: [family, type, gap, padding],
  Card: [background, radius, elevation],
  Divider: [text, family, type, gap],
  Separator: [field("Spacing", "margin", {
    "--ds-space-1": "data-[orientation=horizontal]:my-(--ds-space-1) data-[orientation=vertical]:mx-(--ds-space-1)",
    "--ds-space-2": "data-[orientation=horizontal]:my-(--ds-space-2) data-[orientation=vertical]:mx-(--ds-space-2)",
    "--ds-space-3": "data-[orientation=horizontal]:my-(--ds-space-3) data-[orientation=vertical]:mx-(--ds-space-3)",
  })],
  Badge: [family, horizontalPadding, radius],
  "Status badge": [background, text, family, gap, radius],
  Alert: [gap, radius],
  Progress: [track, field("Corners", "borderRadius", {
    "--ds-radius-xs": "rounded-xs [&>div]:rounded-xs", "--ds-radius-sm": "rounded-sm [&>div]:rounded-sm",
    "--ds-radius-md": "rounded-md [&>div]:rounded-md",
  })],
  Dialog: [field("Background", "backgroundColor", {
    "--floating": "bg-floating", "--surface": "bg-surface", "--raised": "bg-raised",
  }), family, radius, dialogMaxWidth, dialogMargin],
  Tooltip: [family, type, padding, radius, tooltipOffset, collisionPadding],
  Avatar: [family, radius],
  "Avatar group": [family, radius],
  Kbd: [background, text, family, type, horizontalPadding, verticalPadding, radius, kbdStroke],
  "Image placeholder": [radius],
  "Color field": [background, gap, radius, sideOffset, collisionPadding],
  "Color picker": [parentRadius, elevation],
  "Concentric corners": tray,
  Popover: [background, padding, gap, radius, sideOffset, collisionPadding],
  Calendar: [background, family, type, gap, padding, radius],
  "Range calendar": [background, family, type, gap, padding, radius],
  "Date field": [gap],
  "Time field": [gap],
  "Date picker": [background, padding, radius],
  "Date range picker": [gap, padding, radius, background],
  "Time picker": [background, padding, radius],
  "Time range picker": [gap, padding, radius, background],
  "Date and time picker": [gap, padding, radius, background],
  "Date and time range picker": [gap, padding, radius, background],
  Agenda: [gap, padding, radius, background],
};

export type ConfigurableComponent = keyof typeof fields;
export type ComponentSettings = Partial<Record<ConfigurableComponent, Record<string, string>>>;
type Part = ConfigurableComponent | "Input text" | Box;
export type LayerName = "Tooltip" | "Popover" | "Select" | "Color field" | "Dropdown" | "Context menu" | "Hover card";

export function layerTokens(settings: ComponentSettings, name: LayerName) {
  const tokens: Partial<Record<PlacementProp, string>> = {};
  for (const { label, choices, placement } of fields[name]) {
    if (!placement) continue;
    // A Color field uses Popover. An explicit field override wins locally.
    const selected = settings[name]?.[label] ?? (name === "Color field" ? settings.Popover?.[label] : undefined);
    tokens[placement.prop] = selected && Object.hasOwn(choices, selected) ? selected : placement.initial;
  }
  return tokens;
}

export function componentFile(settings: ComponentSettings) {
  return { version: 1, components: settings };
}

function record(input: unknown): input is Record<string, unknown> {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

// Normalize in catalog order so equivalent snapshots have the same share URL.
// Reject the entire snapshot on a version, component, field or token mismatch.
export function readComponentSnapshot(input: unknown) {
  if (!record(input) || input.version !== 1 || !record(input.components) || Object.keys(input).length !== 2) return null;
  const data = input.components;
  if (Object.keys(data).some((name) => !Object.hasOwn(fields, name))) return null;
  const result: ComponentSettings = {};
  for (const name of Object.keys(fields) as ConfigurableComponent[]) {
    if (!Object.hasOwn(data, name)) continue;
    const values = data[name];
    if (!record(values)) return null;
    const selected: Record<string, string> = {};
    const options = name === "Kbd" && Object.hasOwn(values, padding.label) ? legacyKbd : fields[name];
    for (const option of options) {
      const { label, choices } = option;
      if (!Object.hasOwn(values, label)) continue;
      const token = values[label];
      if (typeof token !== "string") return null;
      if (!Object.hasOwn(choices, token) && !(option === waveBarWidth && legacyWaveWidths.has(token))) return null;
      selected[label] = token;
    }
    const count = Object.keys(selected).length;
    if (count !== Object.keys(values).length) return null;
    if (count) result[name] = selected;
  }
  // Verify old links against the original values and order before migrating.
  const settings = { ...result };
  const width = result.Waveform?.[waveBarWidth.label];
  const mapped = width && legacyWaveWidths.get(width);
  if (mapped) settings.Waveform = { ...result.Waveform, [waveBarWidth.label]: mapped };
  if (!result.Kbd?.Padding) return { source: result, settings };
  const kbd: Record<string, string> = {};
  for (const [label, token] of Object.entries(result.Kbd)) {
    if (label === padding.label) {
      kbd[horizontalPadding.label] = token;
      kbd[verticalPadding.label] = token;
    } else {
      kbd[label] = token;
    }
  }
  return { source: result, settings: { ...settings, Kbd: kbd } };
}

export function readComponentFile(input: unknown): ComponentSettings | null {
  return readComponentSnapshot(input)?.settings ?? null;
}

export function resolveComponentClasses(settings: ComponentSettings) {
  const classes: Partial<Record<Part, string>> = {};
  for (const name of Object.keys(fields) as ConfigurableComponent[]) {
    const selected = settings[name];
    if (!selected) continue;
    for (const { label, slot, choices, part: target, placement } of fields[name]) {
      const token = selected[label];
      if (placement || !Object.hasOwn(choices, token)) continue;
      const part = target ?? (name === "Input" && ["color", "fontFamily", "fontSize"].includes(slot) ? "Input text" : name);
      classes[part] = [classes[part], choices[token]].filter(Boolean).join(" ");
    }
  }
  return classes;
}
