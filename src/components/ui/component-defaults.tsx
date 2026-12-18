"use client";

import * as React from "react";
import installed from "@/lib/visionui-components.json";
import { readComponentFile, resolveComponentClasses, type ComponentSettings } from "@/lib/component-options";

// Installed components use the exported snapshot. The studio supplies the
// active theme once for the whole workspace, including nested controls and portals.
const Classes = React.createContext(resolveComponentClasses(readComponentFile(installed) ?? {}));

export function ComponentDefaults({ settings, children }: React.PropsWithChildren<{ settings: ComponentSettings }>) {
  const classes = React.useMemo(() => resolveComponentClasses(settings), [settings]);
  return <Classes.Provider value={classes}>{children}</Classes.Provider>;
}

export function useComponentClass(part: keyof React.ContextType<typeof Classes>) {
  return React.useContext(Classes)[part];
}
