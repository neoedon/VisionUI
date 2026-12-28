import type { ComponentSettings } from "@/lib/component-options";
import type { ThemeConfig } from "./config";
import { systemName } from "./guidelines";
import { generatePrompt } from "./prompt";

/** The prompt as an Agent Skill: a SKILL.md an agent loads whenever it works on UI. */
export function generateSkill(config: ThemeConfig, components: ComponentSettings = {}, preset?: string) {
  const description = `Use for new ${systemName} interfaces and migrations of existing products. Plan components, patterns and pages with read-only Foundations and review behavior across states, languages and screen sizes.`;
  return `---\nname: visionui\ndescription: ${description}\n---\n\n${generatePrompt(config, components, undefined, preset)}`;
}
