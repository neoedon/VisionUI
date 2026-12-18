import "./resolve-src.mts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { aiContract, validatePlan, examples } = await import("../src/design-system/ai-policy.ts");
const { catalog, bindings } = await import("../src/design-system/catalog.ts");
const { defaultConfig, configFromId, configId, sanitizeConfig } = await import("../src/design-system/config.ts");
const { generatePrompt } = await import("../src/design-system/prompt.ts");
const { registryItem, registryFiles } = await import("../src/design-system/registry.ts");
const { themeVariables, generateThemeCss } = await import("../src/design-system/tokens.ts");
const { tailwindTheme } = await import("../src/design-system/theme.ts");

assert.ok(readFileSync("src/app/theme.css", "utf8").endsWith(tailwindTheme), "Regenerate the Tailwind stylesheet");
const snapshot = JSON.stringify(defaultConfig);
const vars = themeVariables(defaultConfig).light;
const rows = catalog(defaultConfig);
assert.equal(rows.length, new Set(rows.map((row) => row.key)).size);
assert.deepEqual(rows.filter((row) => row.section !== "Tailwind").map((row) => row.key).sort(), Object.keys(vars).sort());
assert.ok(!rows.some((row) => row.modified));
const files = await registryFiles();
const registry = registryItem(defaultConfig, files);
for (const name of Object.keys(aiContract.components)) {
  assert.ok(files.some((f) => f.type === "registry:ui" && new RegExp("export \\{[^}]*\\b" + name + "\\b").test(f.content)), "Unregistered: " + name);
}
const theme = Object.entries(registry.cssVars.theme).map(([k,v]) => [k,v]);
assert.deepEqual(Object.fromEntries(theme), Object.fromEntries(Object.entries(bindings).filter(([k]) => k !== "color-transparent" && k !== "color-current")));
for (const value of Object.values(bindings)) {
  for (const [, name] of value.matchAll(/var\(--([\w-]+)\)/g)) assert.ok(Object.hasOwn(vars, name), "Missing " + name);
}
assert.deepEqual(configFromId(configId(defaultConfig)), defaultConfig);
const fixture = sanitizeConfig({ ...defaultConfig, radius: "var(--ds-text-ui-xs)", adjustments: { "ds-spacing": "12px", bad: 20 }, colors: { light: { fg: "var(--ds-spacing)" } } });
assert.deepEqual(fixture, defaultConfig);
const css = generateThemeCss(defaultConfig);
for (const key of Object.keys(vars)) assert.ok(css.includes("--" + key + ":"));
const prompt = generatePrompt(defaultConfig);
assert.doesNotMatch(prompt, /#[a-f0-9]{6}|\d+px|:root|\bclassName=|@theme|--neutral-\d|--primary-\d/i);
for (const plan of [examples.component, examples.page, { ...examples.page, kind: "pattern" }]) validatePlan(plan);
const blocked = [
  examples.mismatch, examples.override,
  { kind: "component", tokens: { fontSize: "--ds-radius-lg" } },
  { kind: "component", tokens: { borderRadius: "--fontsize-12" } },
  { kind: "component", tokens: { borderRadius: "12px" } },
  { kind: "component", tokens: { fontSize: "var(--ds-text-ui-xs, 12px)" } },
  { kind: "component", tokens: { backgroundColor: "--primary-500" } },
  { kind: "component", tokens: { fontSize: 12 } },
  { kind: "component", tokens: { "--ds-text-ui-xs": "12px" } },
  { ...examples.page, tokens: examples.component.tokens },
  { ...examples.page, config: {} },
  { kind: "page", children: [{ component: "div" }] },
  { kind: "pattern", children: [{ component: "Button", props: { className: "rounded-lg" } }] },
  { kind: "page", children: [{ component: "Card", children: [{ component: "Button", style: {} }] }] },
  { kind: "page", children: [{ component: "constructor" }] },
  JSON.parse('{"kind":"component","tokens":{"__proto__":"--ds-text-ui-xs"}}'),
];
for (const plan of blocked) assert.throws(() => validatePlan(plan));
const slots = aiContract.componentTokenSlots;
let checks = 0;
for (const [slot, allowed] of Object.entries(slots)) {
  for (const key of Object.keys(vars)) {
    const ref = "--" + key;
    const validate = () => validatePlan({ kind: "component", tokens: { [slot]: ref } });
    if (allowed.includes(ref)) validate();
    else assert.throws(validate);
    checks++;
  }
}
assert.equal(JSON.stringify(defaultConfig), snapshot);
console.log(`${Object.keys(vars).length} variables, ${Object.keys(bindings).length} bindings, ${Object.keys(aiContract.components).length} approved components. ${checks} property checks, ${blocked.length} rejected plans.`);
