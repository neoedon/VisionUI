import "./check-inputs.mts";
import "./resolve-src.mts";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
const { registryDigest, registryFiles } = await import("../src/design-system/registry.ts");
const sources = await registryFiles();
function run(...args: string[]) {
  const result = spawnSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", ...args], {
    stdio: ["ignore", 2, 2],
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error("Check failed: " + args.join(" "));
}
run("node_modules/eslint/bin/eslint.js");
run("scripts/check-spacing.mjs");
run("scripts/check-tokens.mjs");
run("scripts/write-skill.mts", "--check");
for (const name of ["foundations", "design", "theme-library", "component-settings", "library", "dates", "support"]) {
  run("scripts/check-" + name + ".mts");
}
for (const item of sources) {
  const path = "src/" + (item.path.startsWith("ui/") ? "components/" : "") + item.path;
  assert.equal(readFileSync(path, "utf8"), item.content, path + " changed during verification");
}
console.log(registryDigest(sources));
