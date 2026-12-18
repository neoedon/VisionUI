// Stable field names identify individual parts (e.g. Slider track, fill and thumb).
// Only utilities from this table can be rendered, never a class from saved data.
function field(label: string, slot: string, choices: Record<string, string>) {
  return { label, slot, choices };
}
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
const horizontalPadding = field("Horizontal padding", "padding", {
  "--ds-space-1": "px-(--ds-space-1)", "--ds-space-2": "px-(--ds-space-2)",
  "--ds-space-3": "px-(--ds-space-3)", "--ds-space-4": "px-(--ds-space-4)",
});
const verticalPadding = field("Vertical padding", "padding", {
  "--ds-space-1": "py-(--ds-space-1)", "--ds-space-2": "py-(--ds-space-2)",
  "--ds-space-3": "py-(--ds-space-3)", "--ds-space-4": "py-(--ds-space-4)",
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
  Button: [family, type, radius],
  Input: [background, text, family, type, horizontalPadding, radius],
  Textarea: [background, text, family, type, padding, radius],
  Label: [text, family, type],
  "Field message": [family, type, gap],
  Select: [text, family, type, gap, radius],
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
  }), family, radius],
  Tooltip: [family, type, padding, radius],
  Avatar: [family, radius],
  "Avatar group": [family, radius],
  Kbd: [background, text, family, type, horizontalPadding, verticalPadding, radius, kbdStroke],
  "Image placeholder": [radius],
  "Color field": [background, gap, radius],
  "Color picker": [parentRadius, elevation],
  "Concentric corners": tray,
};

export type ConfigurableComponent = keyof typeof fields;
export type ComponentSettings = Partial<Record<ConfigurableComponent, Record<string, string>>>;
type Part = ConfigurableComponent | "Input text";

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
    for (const { label, choices } of options) {
      if (!Object.hasOwn(values, label)) continue;
      const token = values[label];
      if (typeof token !== "string" || !Object.hasOwn(choices, token)) return null;
      selected[label] = token;
    }
    const count = Object.keys(selected).length;
    if (count !== Object.keys(values).length) return null;
    if (count) result[name] = selected;
  }
  // Verify old links against their original field order. New exports always use both axes.
  if (!result.Kbd?.Padding) return { source: result, settings: result };
  const kbd: Record<string, string> = {};
  for (const [label, token] of Object.entries(result.Kbd)) {
    if (label === padding.label) {
      kbd[horizontalPadding.label] = token;
      kbd[verticalPadding.label] = token;
    } else {
      kbd[label] = token;
    }
  }
  return { source: result, settings: { ...result, Kbd: kbd } };
}

export function readComponentFile(input: unknown): ComponentSettings | null {
  return readComponentSnapshot(input)?.settings ?? null;
}

export function resolveComponentClasses(settings: ComponentSettings) {
  const classes: Partial<Record<Part, string>> = {};
  for (const name of Object.keys(fields) as ConfigurableComponent[]) {
    const selected = settings[name];
    if (!selected) continue;
    for (const { label, slot, choices } of fields[name]) {
      const token = selected[label];
      if (!Object.hasOwn(choices, token)) continue;
      const part = name === "Input" && ["color", "fontFamily", "fontSize"].includes(slot) ? "Input text" : name;
      classes[part] = [classes[part], choices[token]].filter(Boolean).join(" ");
    }
  }
  return classes;
}
