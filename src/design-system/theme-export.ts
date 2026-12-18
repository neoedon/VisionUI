import { componentFile } from "@/lib/component-options";
import { brandText } from "./brand-copy";
import { bindings } from "./catalog";
import { systemName } from "./guidelines";
import type { SavedTheme } from "./theme-library";
import { themeVariables } from "./tokens";

function slug(name: string) {
  return name.normalize().toLowerCase().replace(/[^\p{L}\p{M}\p{N}_-]+/gu, "-").replace(/^-+|-+$/g, "");
}

export function brandFilename(brandName: string) {
  return slug(brandName) || slug(systemName);
}

export function themeFilename(name: string, brandName = systemName) {
  return brandFilename(brandName) + "-" + (slug(name) || "theme");
}

// Export a single portable snapshot. Local IDs, other drafts and publication URLs stay private.
export function themeJson({ name, brandName, brandCopy, config, components, logos }: SavedTheme) {
  const { light, dark } = themeVariables(config);
  return JSON.stringify({
    version: 1, name, brandName, brandCopy: brandText(brandName, brandCopy),
    config, componentSettings: componentFile(components),
    light, dark: { ...light, ...dark }, bindings, logos,
  }, null, 2);
}
