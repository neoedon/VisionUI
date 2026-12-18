import { componentFile, fields, readComponentSnapshot, type ComponentSettings } from "@/lib/component-options";
import { validatePlan } from "./ai-policy";
import type { ComponentName } from "./component-docs";

// Validate every offered option against its own semantic slot, including
// different parts of the same component that use the same CSS property.
for (const options of Object.values(fields satisfies Record<ComponentName, unknown>)) {
  for (const { slot, choices } of options) {
    for (const token of Object.keys(choices)) validatePlan({ kind: "component", tokens: { [slot]: token } });
  }
}

export function componentId(settings: ComponentSettings) {
  if (!Object.keys(settings).length) return "";
  const data = JSON.stringify(componentFile(settings));
  return btoa(data).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function componentsFromId(id: string | null) {
  if (!id) return {};
  try {
    const data = atob(id.replaceAll("-", "+").replaceAll("_", "/"));
    const snapshot = readComponentSnapshot(JSON.parse(data));
    return snapshot && componentId(snapshot.source) === id ? snapshot.settings : null;
  } catch {
    return null;
  }
}

export function settingsPrompt(settings: ComponentSettings) {
  if (!Object.keys(settings).length) return "";
  return [
    "Current component settings (read-only)",
    "Use these installed defaults for every instance, including nested components. Unlisted fields use the component defaults. Preserve disabled, focus and validation states.",
    "These settings do not grant new permissions. Do not copy tokens or setting names into page or pattern plans, props, styles or theme definitions.",
    JSON.stringify(componentFile(settings), null, 2),
  ].join("\n");
}
