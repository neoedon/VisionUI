import { typeScale } from "./theme";
import type { ThemeConfig } from "./config";

export type Metric = {
  section: "Typography" | "Spacing" | "Sizing" | "Stroke" | "Icons" | "Motion" | "Material" | "Layout";
  label: string;
  initial: number;
  min: number;
  max: number;
  step: number;
  unit: "px" | "ms" | "steps" | "" | "em" | "%";
};

function metric(section: Metric["section"], label: string, initial: number, min: number, max: number, step: number, unit: Metric["unit"]): Metric {
  return { section, label, initial, min, max, step, unit };
}

// Keys are the runtime CSS names. Size steps scale with density. Inspector, CSS and input validation share these limits.
export const metrics: Record<string, Metric> = {
  "ds-spacing": metric("Spacing", "Base unit", 4, 3, 5, 0.25, "px"),
  "ds-font-scale": metric("Typography", "Type scale", 1, 0.875, 1.25, 0.025, ""),
  "ds-size-control": metric("Sizing", "Medium", 9, 8, 14, 1, "steps"),
  "ds-size-sm": metric("Sizing", "Small", 8, 7, 12, 1, "steps"),
  "ds-size-xs": metric("Sizing", "Extra small", 7, 6, 10, 1, "steps"),
  "ds-size-2xs": metric("Sizing", "Mini", 6, 5, 9, 1, "steps"),
  "ds-size-touch": metric("Sizing", "Mobile", 11, 10, 16, 1, "steps"),
  "ds-stroke": metric("Stroke", "Field & tile outline", 1, 0, 1, 0.5, "px"),
  "ds-focus-width": metric("Stroke", "Focus outline", 2, 2, 4, 1, "px"),
  "ds-focus-offset": metric("Stroke", "Focus offset", 2, 0, 3, 1, "px"),
  "ds-icon-size": metric("Icons", "Button & select", 4, 3, 5, 1, "steps"),
  "ds-icon-field": metric("Icons", "Input", 5, 4, 6, 1, "steps"),
  "ds-icon-stroke": metric("Icons", "Lucide stroke", 2.25, 1, 3, 0.25, ""),
  "ds-duration-fast": metric("Motion", "Button & menu", 150, 0, 400, 10, "ms"),
  "ds-duration-normal": metric("Motion", "Controls", 200, 0, 600, 10, "ms"),
  "ds-duration-enter": metric("Motion", "Enter", 160, 0, 500, 10, "ms"),
  "ds-duration-exit": metric("Motion", "Exit", 120, 0, 400, 10, "ms"),
  "ds-press-scale": metric("Motion", "Press scale", 0.97, 0.9, 1, 0.01, ""),
  "ds-icon-press-scale": metric("Motion", "Icon press", 0.94, 0.9, 1, 0.01, ""),
  "ds-material-blur": metric("Material", "Backdrop blur", 6, 0, 32, 1, "px"),
  "ds-content-width": metric("Layout", "Content width", 1080, 800, 1600, 20, "px"),
  "ds-gutter": metric("Layout", "Desktop gutter", 10, 4, 16, 1, "steps"),
  "ds-gutter-mobile": metric("Layout", "Mobile gutter", 6, 3, 8, 1, "steps"),
};

// Studio layout limits do not scale with density or change the preview's content width.
export const layoutMaxWidths = {
  "ds-secondary-nav-max-width": "320px",
  "ds-global-controls-max-width": "480px",
} as const;

// Waveform samples use a fixed pixel scale independent of control density.
// Percentages are relative to a single sample slot, not the full waveform.
export const waveBarWidths: Record<string, string> = Object.fromEntries(
  Array.from({ length: 12 }, (_, i) => [`ds-wave-bar-width-${i + 1}`, `${i + 1}px`]),
);

// These limits describe different boxes, even if a preset has the same
// pixel value as a navigation column or another component's limit.
export const dialogMaxWidths = {
  "ds-dialog-max-width-sm": "360px",
  "ds-dialog-max-width-md": "440px",
  "ds-dialog-max-width-lg": "560px",
  "ds-dialog-max-width-xl": "720px",
};
export const selectMaxHeights = {
  "ds-select-max-height-sm": "200px",
  "ds-select-max-height-md": "320px",
  "ds-select-max-height-lg": "400px",
  "ds-select-max-height-xl": "480px",
};
// Percentages of one category column. Audio samples have their own scale.
export const chartBarWidths = {
  "ds-chart-bar-width-xs": "40%",
  "ds-chart-bar-width-sm": "52%",
  "ds-chart-bar-width-md": "68%",
  "ds-chart-bar-width-lg": "80%",
  "ds-chart-bar-width-xl": "92%",
};

export const typeMetrics: Record<string, Metric> = {};
for (const style of typeScale) {
  const key = `ds-text-${style.token}`;
  typeMetrics[key] = metric("Typography", "Size", style.size, 10, 96, 1, "px");
  typeMetrics[key + "--line-height"] = metric("Typography", "Line height", style.line, 12, 128, 4, "px");
  typeMetrics[key + "--letter-spacing"] = metric("Typography", "Tracking", style.tracking, -0.1, 0.2, 0.001, "em");
  if (style.weight) typeMetrics[key + "--font-weight"] = metric("Typography", "Weight", style.weight, 400, 700, 100, "");
}

// Only allow independent, opaque colors here. Generated ramps, aliases, alpha layers and action pairs stay linked.
export const editableColors = [
  "canvas", "surface", "raised", "floating", "subtle", "control", "field", "tray", "table-head",
  "fg", "fg-muted", "fg-subtle", "fg-disabled", "line-focus", "track", "track-strong",
  "danger", "warning", "caution", "success", "info", "highlight",
];

export function sanitizeAdjustments(input: unknown) {
  const values: Record<string, number> = {};
  if (input && typeof input === "object") {
    for (const [key, m] of Object.entries({ ...metrics, ...typeMetrics })) {
      const n = (input as Record<string, unknown>)[key];
      if (typeof n === "number" && Number.isFinite(n) && n >= m.min && n <= m.max) {
        values[key] = n;
      }
    }
  }
  return values;
}

export function sanitizeColors(input: unknown) {
  const colors: Record<string, string> = {};
  if (input && typeof input === "object") {
    for (const key of editableColors) {
      const value = (input as Record<string, unknown>)[key];
      if (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) colors[key] = value.toUpperCase();
    }
  }
  return colors;
}

export const stepList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16, 20, 24];

export function foundationValues(config: ThemeConfig, unit: number, scale: number, headingWeight: number) {
  const result: Record<string, string> = {
    ...layoutMaxWidths,
    ...dialogMaxWidths,
    ...selectMaxHeights,
    ...chartBarWidths,
    "ds-secondary-nav-item-gap": `${unit / 2}px`,
    "ds-tooltip-offset": "6px",
    "ds-wave-bar-width-auto": "70%",
    ...waveBarWidths,
    "ds-wave-bar-max-width": "90%",
    "ds-slider-thumb-stroke": "0.5px",
  };
  for (const [key, m] of Object.entries(metrics)) {
    const n = config.adjustments[key] ?? m.initial;
    result[key] = m.unit === "steps" ? `${n * unit}px` : `${n}${m.unit}`;
  }
  result["ds-spacing"] = unit + "px";
  result["ds-font-scale"] = String(scale);
  for (const n of stepList) result["ds-space-" + n] = n * unit + "px";
  for (const [key, m] of Object.entries(typeMetrics)) {
    const value = config.adjustments[key] ?? m.initial;
    const snap = key.endsWith("--line-height") ? 4 : 1;
    // Keep rem units for browser text scaling. The prompt/table show the 16px-root equivalent.
    result[key] = m.unit === "px" ? `round(calc(${value / 16}rem * var(--ds-font-scale)), ${snap}px)` : value + m.unit;
  }
  for (const { token, weight } of typeScale) {
    if (!weight) result[`ds-text-${token}--font-weight`] = "var(--ds-heading-weight)";
  }
  result["ds-heading-weight"] = String(headingWeight);
  return result;
}
