import { readPlan } from "./read-plan.mts";
// Reads only a declarative plan, either from stdin or a file. Never execute generated source.
import "./resolve-src.mts";
import { readFileSync } from "node:fs";
const { inspectPlan, formatDiagnostic } = await import("../src/design-system/ai-policy.ts");
const args = process.argv.slice(2);
const json = args.includes("--json");
const files = args.filter(arg => arg !== "--json");

try {
  if (files.length > 1) throw Error("Usage: pnpm check:ai [--json] [file]");
  const plan = readPlan(readFileSync(files[0] ?? 0, "utf8"));
  const report = inspectPlan(plan);
  if (json) console.log(JSON.stringify(report));
  else if (report.allowed) console.log("Allowed by the VisionUI AI contract.");
  else {
    for (const issue of report.diagnostics) console.error("Blocked:", formatDiagnostic(issue));
    if (report.truncated) console.error("Additional errors omitted. Fix these and check again.");
  }
  if (!report.allowed) process.exitCode = 1;
} catch (error) {
  const message = error instanceof Error ? error.message : "Invalid plan";
  if (json) console.log(JSON.stringify({
    allowed: false, scope: "declarative plan", truncated: false,
    diagnostics: [{ code: "INVALID_INPUT", severity: "error", path: "$", message,
      suggestion: "Check the input file and provide valid JSON with unique field names." }],
  }));
  else console.error("Blocked:", message);
  process.exitCode = 1;
}
