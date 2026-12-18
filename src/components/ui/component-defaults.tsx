"use client";

import * as React from "react";
import installed from "@/lib/visionui-components.json";
import { readComponentFile, resolveComponentClasses, type ComponentSettings } from "@/lib/component-options";

// Installed components use the exported snapshot. The studio supplies the
// active theme once for the whole workspace, including nested controls and portals.
function resolveDefaults(settings: ComponentSettings) {
  return { settings, classes: resolveComponentClasses(settings) };
}

const Defaults = React.createContext(resolveDefaults(readComponentFile(installed) ?? {}));

export function ComponentDefaults({ settings, children }: React.PropsWithChildren<{ settings: ComponentSettings }>) {
  const value = React.useMemo(() => resolveDefaults(settings), [settings]);
  return <Defaults.Provider value={value}>{children}</Defaults.Provider>;
}

export function useComponentClass(part: keyof React.ContextType<typeof Defaults>["classes"]) {
  return React.useContext(Defaults).classes[part];
}

export function useComponentChoice<T>(name: keyof ComponentSettings, option: { label: string; choices: Record<string, T> }) {
  const key = React.useContext(Defaults).settings[name]?.[option.label];
  return key && Object.hasOwn(option.choices, key) ? option.choices[key] : undefined;
}
