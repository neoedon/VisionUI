"use client";

import * as React from "react";
import installed from "@/lib/visionui-components.json";
import { layerTokens, readComponentFile, resolveComponentClasses, type ComponentSettings, type LayerName } from "@/lib/component-options";

// Secondary actions and selector triggers share their surface. Keep the
// selector's own focus, invalid, open and disabled rules on top.
export const secondarySurfaces: Partial<Record<string, string>> = {
  "astryx:neutral": "bg-control text-fg shadow-button hover:bg-control-hover",
  "astryx:stone": "bg-transparent text-fg shadow-none ring-(length:--ds-stroke) ring-inset ring-line-strong hover:bg-hover",
  "astryx:gothic": "bg-control text-fg shadow-none ring-transparent hover:bg-control-hover",
  "astryx:matcha": "bg-primary-subtle-strong text-fg shadow-none ring-transparent hover:bg-hover",
  "astryx:y2k": "bg-subtle text-fg shadow-none ring-(length:--ds-stroke) ring-inset ring-line-strong hover:bg-control-hover",
  "astryx:butter": "bg-control text-fg shadow-primary ring-transparent hover:bg-control-hover",
};

// Read the shipped preset on the very first render, including SSR and portals.
// Accept original settings files without a preset. Never infer one from colors or names.
function installation(file: unknown) {
  if (file && typeof file === "object" && "preset" in file) {
    if (!("version" in file) || file.version !== 1 || typeof file.preset !== "string" ||
        !Object.hasOwn(secondarySurfaces, file.preset) || !("componentSettings" in file) ||
        !("buttonShape" in file) || (file.buttonShape !== "pill" && file.buttonShape !== "match")) {
      throw Error("Invalid VisionUI component preset");
    }
    const settings = readComponentFile(file.componentSettings);
    if (!settings) throw Error("Invalid VisionUI component settings");
    return { settings, preset: file.preset, pill: file.buttonShape === "pill" };
  }
  return { settings: readComponentFile(file) ?? {}, preset: undefined, pill: false };
}

const initial = installation(installed);
const Classes = React.createContext(resolveComponentClasses(initial.settings));
const Settings = React.createContext<ComponentSettings>(initial.settings);
const Variables = React.createContext<Record<string, string> | undefined>(undefined);
const Preset = React.createContext<string | undefined>(initial.preset);
const Pill = React.createContext(initial.pill);

export function ComponentDefaults({ settings, variables, preset, pill = false, children }: React.PropsWithChildren<{
  settings: ComponentSettings;
  variables?: Record<string, string>;
  preset?: string;
  pill?: boolean;
}>) {
  const classes = React.useMemo(() => resolveComponentClasses(settings), [settings]);
  return (
    <Settings.Provider value={settings}>
      <Variables.Provider value={variables}>
        <Preset.Provider value={preset}>
          <Pill.Provider value={pill}>
            <Classes.Provider value={classes}>{children}</Classes.Provider>
          </Pill.Provider>
        </Preset.Provider>
      </Variables.Provider>
    </Settings.Provider>
  );
}

export function useComponentPreset() {
  return React.useContext(Preset) ?? "";
}

export function usePillButtons() {
  return React.useContext(Pill);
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
