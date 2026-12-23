"use client";

import * as React from "react";
import installed from "@/lib/visionui-components.json";
import { layerTokens, readComponentFile, resolveComponentClasses, type ComponentSettings, type LayerName } from "@/lib/component-options";

// Installed components use the exported snapshot. The studio supplies the
// active theme once for the whole workspace, including nested controls and portals.
const initial = readComponentFile(installed) ?? {};
const Classes = React.createContext(resolveComponentClasses(initial));
const Settings = React.createContext<ComponentSettings>(initial);
const Variables = React.createContext<Record<string, string> | undefined>(undefined);

export function ComponentDefaults({ settings, variables, children }: React.PropsWithChildren<{
  settings: ComponentSettings;
  variables?: Record<string, string>;
}>) {
  const classes = React.useMemo(() => resolveComponentClasses(settings), [settings]);
  return (
    <Settings.Provider value={settings}>
      <Variables.Provider value={variables}>
        <Classes.Provider value={classes}>{children}</Classes.Provider>
      </Variables.Provider>
    </Settings.Provider>
  );
}

export function useComponentClass(part: keyof React.ContextType<typeof Classes>) {
  return React.useContext(Classes)[part];
}

export function useComponentSettings(name: keyof ComponentSettings) {
  return React.useContext(Settings)[name];
}

export function useComponentVariables() {
  return React.useContext(Variables);
}

// Studio publishes the exact values used by its stylesheet. A standalone
// registry installation has static CSS and no Studio provider during SSR.
const subscribeStatic = () => () => {};
function usePlacementPixels(token: string | undefined) {
  const variables = useComponentVariables();
  const value = token && variables?.[token.slice(2)];
  const raw = React.useSyncExternalStore(
    subscribeStatic,
    () => value ?? (token && getComputedStyle(document.documentElement).getPropertyValue(token).trim()),
    () => value,
  );
  if (!raw?.endsWith("px")) return undefined;
  const px = Number.parseFloat(raw);
  return Number.isFinite(px) ? px : undefined;
}

export function useLayerPlacement(name: LayerName) {
  const tokens = layerTokens(React.useContext(Settings), name);
  const sideOffset = usePlacementPixels(tokens.sideOffset);
  const collisionPadding = usePlacementPixels(tokens.collisionPadding);
  return { sideOffset, collisionPadding };
}

// A portal can restore focus after the pointer event has finished. Chromium
// sometimes inherits :focus-visible from the last keyboard-focused control.
// Track the input once per document and only tag opted-in, non-editable controls.
let observers = 0;
let detach: (() => void) | undefined;
function observeFocus() {
  if (++observers === 1) {
    let pointer = false;
    function mark(target: EventTarget | null, enabled: boolean) {
      if (target instanceof HTMLElement && target.hasAttribute("data-vision-focus"))
        target.toggleAttribute("data-pointer-focus", enabled);
    }
    function press(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = true;
      mark(document.activeElement, true);
    }
    function key(event: KeyboardEvent) {
      if (["Alt", "Control", "Meta", "Shift"].includes(event.key)) return;
      pointer = false;
      mark(document.activeElement, false);
    }
    const enter = (event: FocusEvent) => mark(event.target, pointer);
    const leave = (event: FocusEvent) => mark(event.target, false);
    document.addEventListener("pointerdown", press, true);
    document.addEventListener("keydown", key, true);
    document.addEventListener("focusin", enter, true);
    document.addEventListener("focusout", leave, true);
    detach = () => {
      document.removeEventListener("pointerdown", press, true);
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("focusin", enter, true);
      document.removeEventListener("focusout", leave, true);
      mark(document.activeElement, false);
    };
  }
  return () => {
    observers -= 1;
    if (observers === 0) {
      detach?.();
      detach = undefined;
    }
  };
}

export function useControlFocus() {
  React.useEffect(observeFocus, []);
}
