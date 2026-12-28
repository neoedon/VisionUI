import { themePresets } from "./theme-presets";
import neutral from "../../public/astryx/theme-neutral-picker.png";
import stone from "../../public/astryx/theme-stone-picker.png";
import gothic from "../../public/astryx/theme-gothic-picker.png";
import matcha from "../../public/astryx/theme-matcha-picker.png";
import y2k from "../../public/astryx/theme-y2k-picker.png";
import butter from "../../public/astryx/theme-butter-picker.png";

export const presetIndex = "All presets";
const artwork = {
  Neutral: { image: neutral, template: "Dashboard" },
  Stone: { image: stone, template: "Profile" },
  Gothic: { image: gothic, template: "Recording workspace" },
  Matcha: { image: matcha, template: "AI chat landing" },
  Y2K: { image: y2k, template: "Fitness" },
  Butter: { image: butter, template: "Form wizard" },
};
export const presetReferences = themePresets.map(preset => ({
  ...preset, ...artwork[preset.name],
}));
export type PresetReference = (typeof presetReferences)[number];
