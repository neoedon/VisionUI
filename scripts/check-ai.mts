import { readPlan } from "./read-plan.mts";
// Reads only a declarative plan, either from stdin or a file. Never execute generated source.
import "./resolve-src.mts";
import { readFileSync } from "node:fs";
const { validatePlan } = await import("../src/design-system/ai-policy.ts");

try {
  const source = readFileSync(process.argv[2] ?? 0, "utf8");
  validatePlan(readPlan(source));
  console.log("Allowed by the VisionUI AI contract.");
} catch (error) {
  console.error("Blocked:", error instanceof Error ? error.message : "Invalid plan");
  process.exitCode = 1;
}
