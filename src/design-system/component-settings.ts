import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate";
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

// Keep existing small links readable. Large snapshots otherwise exceed the request
// line limit before the registry or skill route can receive them.
const compressedPrefix = "z1_";
const maxSnapshotBytes = 64 * 1024;

function encodeId(settings: ComponentSettings, legacy = false) {
  if (!Object.keys(settings).length) return "";
  const data = JSON.stringify(componentFile(settings));
  const compressed = !legacy && data.length > 1024;
  const payload = compressed ? String.fromCharCode(...deflateSync(strToU8(data))) : data;
  const base64 = btoa(payload).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  return compressed ? compressedPrefix + base64 : base64;
}

export function componentId(settings: ComponentSettings) {
  return encodeId(settings);
}

export function componentsFromId(id: string | null) {
  if (!id) return {};
  try {
    const compressed = id.startsWith(compressedPrefix);
    const payload = compressed ? id.slice(compressedPrefix.length) : id;
    const data = atob(payload.replaceAll("-", "+").replaceAll("_", "/"));
    if (data.length > maxSnapshotBytes) return null;
    const json = compressed
      ? strFromU8(inflateSync(strToU8(data, true), { out: new Uint8Array(maxSnapshotBytes) }))
      : data;
    const snapshot = readComponentSnapshot(JSON.parse(json));
    return snapshot && encodeId(snapshot.source, !compressed) === id ? snapshot.settings : null;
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
