import type { ComponentSettings } from "@/lib/component-options";
import type { ThemeConfig } from "./config";
import { systemName } from "./guidelines";
import { generatePrompt } from "./prompt";

/** The prompt as an Agent Skill: a SKILL.md an agent loads whenever it works on UI. */
export function generateSkill(config: ThemeConfig, components: ComponentSettings = {}) {
  const description = `Produces read-only ${systemName} component, pattern and page plans using registered components and semantic bindings.`;
  return `---\nname: visionui\ndescription: ${description}\n---\n\n${generatePrompt(config, components)}`;
}
