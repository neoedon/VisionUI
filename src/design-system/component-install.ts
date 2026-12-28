import { componentFile, type ComponentSettings } from "@/lib/component-options";
import type { ThemeConfig } from "./config";
import { presetById } from "./theme-presets";

// The settings snapshot stays byte-compatible with the original schema. The
// optional outer envelope selects an existing implementation, never custom CSS.
export function installedComponents(config: ThemeConfig, settings: ComponentSettings, preset?: string) {
  const componentSettings = componentFile(settings);
  if (!preset) return componentSettings;
  if (!presetById(preset)) throw Error("Unknown component preset");
  return { version: 1, preset, buttonShape: config.buttonShape, componentSettings };
}

export function requestedPreset(params: URLSearchParams) {
  const keys = params.getAll("p");
  if (!keys.length) return undefined;
  return keys.length === 1 ? presetById(keys[0]) ?? null : null;
}
