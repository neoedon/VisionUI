export { registryItem } from "./registry-item";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Component files shipped by the registry, including shared color controls. */
const uiFiles = [
  "artboard", "map",
  "touch", "wheel",
  "audio",
  "copy-button", "writing", "code-highlight", "document-editor", "composer", "messaging",
  "collections", "layout",
  "charts",
  "overlays", "table", "cells",
  "navigation", "surface", "metrics", "rolling-number", "loading", "tags",
  "action-menu", "native-select", "list-box", "suggestions",
  "color-picker", "color-swatch",
  "form", "field-controls", "choice-group", "number-field", "button-group",
  "agenda", "calendar", "date-field", "date-picker", "popover",
  "accordion", "alert", "avatar", "badge", "brand-icons", "button", "card", "checkbox", "component-defaults", "dialog", "image-placeholder",
  "input", "label", "misc", "radio", "radio-group", "select", "separator", "slider", "switch", "tabs", "textarea", "tile-group", "tooltip",
];
const libFiles = ["civil-date", "control-state", "utils", "gradients", "component-options"];
export function registryDigest(files: {path: string; type: string; content: string}[]) {
  return createHash("sha256").update(JSON.stringify(files)).digest("hex");
}

/** A production build is immutable. A development export must include edits since the last download. */
let filesPromise: ReturnType<typeof readRegistryFiles> | undefined;
export function registryFiles() {
  if (process.env.NODE_ENV === "development") return readRegistryFiles();
  filesPromise ??= readRegistryFiles().catch((error) => {
    filesPromise = undefined;
    throw error;
  });
  return filesPromise;
}

async function readRegistryFiles() {
  const read = (path: string) => readFile(join(process.cwd(), "src", path), "utf8");
  return Promise.all([
    ...uiFiles.map(async (name) => ({ path: `ui/${name}.tsx`, type: "registry:ui", content: await read(`components/ui/${name}.tsx`) })),
    ...libFiles.map(async (name) => ({ path: `lib/${name}.ts`, type: "registry:lib", content: await read(`lib/${name}.ts`) })),
  ]);
}
