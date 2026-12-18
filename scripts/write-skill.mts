// Writes the default-settings skill to skills/visionui/SKILL.md, the local skill directory. `--check` fails instead if the file is stale.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import "./resolve-src.mts";

const { generateSkill } = await import("../src/design-system/skill.ts");
const { defaultConfig } = await import("../src/design-system/config.ts");

const dir = new URL("../skills/visionui/", import.meta.url);
const out = new URL("SKILL.md", dir);
const content = generateSkill(defaultConfig);

if (process.argv.includes("--check")) {
  const current = existsSync(out) ? readFileSync(out, "utf8") : "";
  if (current !== content) {
    console.error("skills/visionui/SKILL.md is out of date. Run `pnpm skill` and commit the result.");
    process.exit(1);
  }
} else {
  mkdirSync(dir, { recursive: true });
  writeFileSync(out, content);
  console.log("wrote skills/visionui/SKILL.md");
}
