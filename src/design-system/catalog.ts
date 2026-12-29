import { tokenUses } from "./ai-policy";
import { defaultConfig, scaleFor, type ThemeConfig } from "./config";
import { layoutMaxWidths, metrics, typeMetrics } from "./foundation-values";
import { tailwindTheme, typeScale } from "./theme";
import { bridge, stateColors, themeVariables, type TokenMap } from "./tokens";

// @theme inline entries are build-time bindings. They are not guaranteed to exist on :root.
const inline = tailwindTheme.split("@theme inline {")[1].split("}")[0];
export const bindings: TokenMap = Object.fromEntries(
  Array.from(inline.matchAll(/^\s*--([\w-]+):\s*([^;]+);/gm), ([, key, value]) => [key, value]),
);

export const sections = [
  "Color", "Typography", "Spacing", "Sizing", "Radius", "Stroke", "Elevation", "Icons", "Motion", "Material", "Layout", "shadcn/ui", "Tailwind",
] as const;
export type Section = (typeof sections)[number];
export type Scope = Section | "All variables" | "Modified" | "AI tokens";

export type Entry = {
  key: string;
  section: Section;
  group: string;
  light: string;
  dark: string;
  label?: string;
  source?: string;
  binding?: string;
  uses: string[];
  modified: boolean;
};

const bindingFor = Object.fromEntries(Object.entries(bindings).map(([k, v]) => [v, k]));
const reference = (s: string) => /^var\(--([\w-]+)\)$/.exec(s)?.[1];
const states = Object.keys(stateColors);
const styles = new Map(typeScale.map((s) => ["ds-text-" + s.token, s]));
const colorOrder = ["Brand", "Surfaces", "Text", "Lines", "Interaction", "State colors", "Neutral scale", "Primary scale", "Constants"];

function groupFor(key: string): [Section, string] {
  if (key in bridge) return ["shadcn/ui", key.startsWith("sidebar") ? "Sidebar" : key.startsWith("chart-") ? "Charts" : "Aliases"];
  if (key.startsWith("ds-radius-")) return ["Radius", key.includes("button") ? "Buttons" : "Radius scale"];
  if (key.startsWith("ds-shadow-")) return ["Elevation", /^ds-shadow-(xs|sm|md|lg)$/.test(key) ? "Elevation scale" : "Component shadows"];
  if (key.startsWith("ds-space-")) return ["Spacing", "Spacing scale"];
  if (key === "ds-secondary-nav-item-gap") return ["Spacing", "Secondary navigation"];
  if (key === "ds-tooltip-offset") return ["Spacing", "Tooltip offset"];
  if (key.startsWith("ds-dialog-max-width-")) return ["Sizing", "Dialog maximum width"];
  if (key.startsWith("ds-select-max-height-")) return ["Sizing", "Select maximum height"];
  if (key.startsWith("ds-chart-bar-width-")) return ["Sizing", "Chart bar width"];
  if (key.startsWith("ds-wave-bar-")) return ["Sizing", "Waveform bar width"];
  if (key.startsWith("ds-text-")) return ["Typography", key.split("--")[0].slice(3)];
  if (key in metrics) return [metrics[key].section, "Base values"];
  if (Object.hasOwn(layoutMaxWidths, key)) return ["Layout", "Maximum widths"];
  if (key === "ds-slider-thumb-stroke") return ["Stroke", "Slider thumb"];
  if (key.startsWith("ds-")) return ["Typography", "Fonts"];
  if (key === "overlay") return ["Material", "Overlay"];
  if (/^neutral-\d/.test(key)) return ["Color", "Neutral scale"];
  if (/^primary-\d/.test(key)) return ["Color", "Primary scale"];
  if (key.startsWith("primary")) return ["Color", "Brand"];
  if (key.startsWith("fg")) return ["Color", "Text"];
  if (key.startsWith("line") || key === "field-line") return ["Color", "Lines"];
  if (["white", "black"].includes(key)) return ["Color", "Constants"];
  if (/^(switch|track|hover|selected)/.test(key)) return ["Color", "Interaction"];
  if ([...states, "neutral"].includes(key.split("-")[0])) return ["Color", "State colors"];
  return ["Color", "Surfaces"];
}

const base = themeVariables(defaultConfig);
const defaults = { light: base.light, dark: { ...base.light, ...base.dark } };

export function catalog(config: ThemeConfig) {
  const { light, dark: delta } = themeVariables(config);
  const dark = { ...light, ...delta };
  const entries: Entry[] = Object.keys(light).map((key) => {
    const [section, group] = groupFor(key);
    const style = styles.get(key.split("--")[0]);
    return {
      key, section, group, uses: tokenUses(key), light: light[key], dark: dark[key],
      label: metrics[key]?.label ?? style?.use,
      source: bridge[key] ?? reference(light[key]),
      binding: bindingFor[`var(--${key})`],
      modified: light[key] !== defaults.light[key] || dark[key] !== defaults.dark[key]
        || (key.startsWith("ds-text-") && displayValue(key, config) !== displayValue(key, defaultConfig)),
    };
  });
  for (const [key, value] of Object.entries(bindings)) {
    entries.push({
      key, uses: [], light: value, dark: value, section: "Tailwind", group: key.split("-")[0],
      source: reference(value), modified: false,
    });
  }
  return entries.sort((a, b) => sections.indexOf(a.section) - sections.indexOf(b.section) ||
    colorOrder.indexOf(a.group) - colorOrder.indexOf(b.group));
}

export function displayValue(key: string, config: ThemeConfig) {
  const m = typeMetrics[key];
  if (m?.unit !== "px") return;
  const snap = key.endsWith("--line-height") ? 4 : 1;
  const size = (config.adjustments[key] ?? m.initial) * scaleFor(config);
  return Math.round(size / snap) * snap + "px";
}

export function copyText(e: Entry) {
  return e.section === "Tailwind" ? `--${e.key}: ${e.light};` : `var(--${e.key})`;
}
