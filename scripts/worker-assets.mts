// Wrangler runs the build in worker/. Use the same source inventory as Studio.
import "./resolve-src.mts";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const { registryFiles } = await import("../src/design-system/registry.ts");
const rules = readFileSync("AGENTS.md", "utf8").split("<!-- END:nextjs-agent-rules -->").at(-1)!.trim();
mkdirSync("worker/generated", { recursive: true });
writeFileSync("worker/generated/registry.json", JSON.stringify(await registryFiles()));
writeFileSync("worker/generated/rules.json", JSON.stringify(rules));
