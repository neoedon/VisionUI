// Editable example data for color inputs, never a source of CSS.
import type { ThemeConfig } from "@/design-system/config";
import { stateColors, primaryFor, semanticTokens } from "@/design-system/tokens";

export const swatches = Object.values(stateColors).map(item => item.base);
export function sampleColor(config: ThemeConfig, alternative: boolean) {
  return alternative ? semanticTokens(config, config.mode).info : primaryFor(config, config.mode);
}
export function initialSwatch(name: "info" | "success") {
  return stateColors[name].base;
}
