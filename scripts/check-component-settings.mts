import "./resolve-src.mts";
import assert from "node:assert/strict";
import { checkComponentUsage } from "./check-component-usage.mts";

const { componentFile, fields, layerTokens, readComponentFile, resolveComponentClasses } = await import("../src/lib/component-options.ts");
const { componentId, componentsFromId } = await import("../src/design-system/component-settings.ts");
const { waveBarWidths } = await import("../src/design-system/foundation-values.ts");
const { catalog } = await import("../src/design-system/catalog.ts");
const { validatePlan } = await import("../src/design-system/ai-policy.ts");
const { componentNames, componentPrompt } = await import("../src/design-system/component-docs.ts");
const { configId, defaultConfig } = await import("../src/design-system/config.ts");
const { generatePrompt } = await import("../src/design-system/prompt.ts");
const { coloredContentRule } = await import("../src/design-system/guidelines.ts");
const { workflowGuidance } = await import("../src/design-system/workflow-guidance.ts");
const { GET: downloadSkill } = await import("../src/app/skill/[item]/route.ts");
const { generateSkill } = await import("../src/design-system/skill.ts");
const { registryItem, registryFiles } = await import("../src/design-system/registry.ts");

assert.deepEqual(Object.keys(fields).sort(), [...componentNames].sort());
checkComponentUsage(componentNames);
const settings = {};
let choicesChecked = 0;
for (const [name, options] of Object.entries(fields)) {
  const selected = {};
  for (const { label, slot, choices, part: target, placement } of options) {
    assert.ok(!Object.hasOwn(selected, label), "Duplicate field " + name + " " + label);
    const part = target ?? (name === "Input" && ["color", "fontSize", "fontFamily"].includes(slot) ? "Input text" : name);
    for (const [token, utility] of Object.entries(choices)) {
      validatePlan({ kind: "component", tokens: { [slot]: token } });
      const one = { [name]: { [label]: token } };
      assert.deepEqual(readComponentFile(componentFile(one)), one);
      if (placement) {
        assert.deepEqual(resolveComponentClasses(one), {});
        assert.equal(layerTokens(one, name)[placement.prop], token);
        assert.equal(layerTokens({}, name)[placement.prop], placement.initial);
        assert.ok(Object.hasOwn(choices, placement.initial));
      } else {
        assert.deepEqual(resolveComponentClasses(one), { [part]: utility });
      }
      choicesChecked++;
      selected[label] = token;
    }
  }
  settings[name] = selected;
}

const sizing = catalog(defaultConfig).filter(row => row.section === "Sizing");
for (const [component, label, slot] of [
  ["Bar chart", "Bar width", "chartBarWidth"], ["Composed chart", "Bar width", "chartBarWidth"],
  ["Select", "Max height", "selectMaxHeight"], ["Dialog", "Max width", "dialogMaxWidth"],
]) {
  const option = fields[component].find(f => f.label === label);
  assert.equal(option.slot, slot);
  const rows = sizing.filter(row => row.uses.includes(slot));
  assert.deepEqual(Object.keys(option.choices).sort(), rows.map(r => "--" + r.key).sort());
  for (const [token, utility] of Object.entries(option.choices)) assert.ok(utility.includes(token));
}
const inherited = { Popover: { "Side offset": "--ds-space-1", "Viewport margin": "--ds-space-4" } };
assert.deepEqual(layerTokens(inherited, "Color field"), { sideOffset: "--ds-space-1", collisionPadding: "--ds-space-4" });
assert.deepEqual(layerTokens({ ...inherited, "Color field": { "Side offset": "--ds-space-3" } }, "Color field"),
  { sideOffset: "--ds-space-3", collisionPadding: "--ds-space-4" });
assert.deepEqual(layerTokens({}, "Context menu"), { collisionPadding: "--ds-space-3" });
assert.deepEqual(layerTokens({}, "Tooltip"), { sideOffset: "--ds-tooltip-offset", collisionPadding: "--ds-space-3" });
assert.deepEqual(resolveComponentClasses({ "Bar chart": { "Bar width": "--ds-chart-bar-width-xs" },
  "Composed chart": { "Bar width": "--ds-chart-bar-width-xl" } }), {
  "Bar chart": "[&_[data-bar]]:w-(--ds-chart-bar-width-xs)",
  "Composed chart": "[&_[data-bar]]:w-(--ds-chart-bar-width-xl)",
});
const widths = fields.Waveform.find(field => field.slot === "waveformBarWidth");
assert.deepEqual(Object.keys(widths.choices), Object.keys(waveBarWidths).map(key => "--" + key));
for (let width = 1; width <= 12; width++) {
  const token = "--ds-wave-bar-width-" + width;
  const row = sizing.find(item => "--" + item.key === token);
  assert.deepEqual([row.light, row.dark, row.uses], [width + "px", width + "px", ["waveformBarWidth"]]);
  assert.equal(widths.choices[token], "[&_[data-wave-bar]]:w-(" + token + ")");
  const wave = { Waveform: { Padding: "--ds-space-1", "Bar width": token } };
  const old = { Waveform: { Padding: "--ds-space-1", "Bar width": width + "px" } };
  assert.deepEqual(readComponentFile(componentFile(wave)), wave);
  assert.deepEqual(componentsFromId(componentId(wave)), wave);
  assert.deepEqual(readComponentFile(componentFile(old)), wave);
  assert.deepEqual(componentsFromId(componentId(old)), wave);
  assert.deepEqual(resolveComponentClasses(old), { Waveform: "p-(--ds-space-1)" });
}
const file = componentFile(settings);
const json = JSON.stringify(file, null, 2);
const id = componentId(settings);
assert.match(id, /^[A-Za-z0-9_-]+$/);
assert.deepEqual(componentsFromId(id), settings);
const legacyId = Buffer.from(JSON.stringify(file)).toString("base64url");
assert.deepEqual(componentsFromId(legacyId), settings);
assert.ok(id.length < 8192 && id.length < legacyId.length);
assert.equal(componentsFromId(id.slice(0, -4)), null);
assert.deepEqual(readComponentFile(componentFile({ Input: {} })), {});
assert.deepEqual(componentsFromId(null), {});
assert.equal(componentsFromId("invalid"), null);
assert.equal(componentsFromId(id + "="), null);

const shortcut = { Kbd: { "Horizontal padding": "--ds-space-3", "Vertical padding": "--ds-space-1" } };
assert.deepEqual(componentsFromId(componentId(shortcut)), shortcut);
assert.deepEqual(resolveComponentClasses(shortcut), { Kbd: "px-(--ds-space-3) py-(--ds-space-1)" });
const previous = { Input: { Text: "--fg" }, Kbd: { Background: "--raised", Padding: "--ds-space-2", Stroke: "--line" } };
const migrated = { Input: previous.Input, Kbd: {
  Background: "--raised", "Horizontal padding": "--ds-space-2", "Vertical padding": "--ds-space-2", Stroke: "--line",
} };
assert.deepEqual(readComponentFile(componentFile(previous)), migrated);
assert.deepEqual(componentsFromId(componentId(previous)), migrated);
assert.equal(componentId(componentsFromId(componentId(previous))), componentId(migrated));
assert.deepEqual(componentsFromId(componentId({ Waveform: { "Bar width": "2px" }, ...previous })), {
  Waveform: { "Bar width": "--ds-wave-bar-width-2" }, ...migrated,
});
assert.equal(componentsFromId(componentId({ Kbd: { Stroke: "--line", Padding: "--ds-space-1" } })), null);

for (const bad of [
  componentFile({ "Bar chart": { "Bar width": "68%" } }),
  componentFile({ "Composed chart": { "Bar width": "--ds-wave-bar-width-8" } }),
  componentFile({ Select: { "Max height": "--ds-secondary-nav-max-width" } }),
  componentFile({ Dialog: { "Max width": "--ds-global-controls-max-width" } }),
  componentFile({ Tooltip: { "Side offset": "6px" } }),
  componentFile({ Popover: { "Side offset": "--ds-tooltip-offset" } }),
  componentFile({ Dropdown: { "Viewport margin": 12 } }),
  componentFile({ "Context menu": { "Side offset": "--ds-space-1" } }),
  ...[0, "0px", "01px", "13px", "1.5px", "12px;", "3", "100%", "--ds-space-1", "--ds-wave-bar-width-0",
    "--ds-wave-bar-width-13", "--ds-wave-bar-max-width", "--ds-size-xs", "__proto__"].map(
    value => componentFile({ Waveform: { "Bar width": value } }),
  ),
  componentFile({ "Voice visualizer": { "Bar width": "3px" } }),
  componentFile({ Waveform: { Padding: "--ds-wave-bar-width-1" } }),
  null, [], { ...file, version: 2 }, { ...file, theme: {} }, componentFile({ Input: null }),
  componentFile({ Unknown: {} }), componentFile({ Input: { Background: "--ds-text-body-xs" } }),
  componentFile({ Slider: { Track: "--inverse" } }), componentFile({ Button: { "Corner radius": "4px" } }),
  componentFile({ Button: { className: "bg-surface" } }), componentFile({ Input: { Text: ["--fg"] } }),
  componentFile({ Kbd: { Padding: "--ds-radius-md" } }),
  componentFile({ Kbd: { Padding: "--ds-space-2", "Horizontal padding": "--ds-space-3" } }),
  componentFile({ Kbd: { "Vertical padding": "--ds-text-ui-xs" } }),
  componentFile(JSON.parse('{"__proto__":{"Background":"--surface"}}')),
]) {
  assert.equal(readComponentFile(bad), null);
  assert.equal(componentsFromId(btoa(JSON.stringify(bad))), null);
}
for (const text of [
  generatePrompt(defaultConfig, settings),
  generateSkill(defaultConfig, settings),
  generatePrompt(defaultConfig, settings, { name: "Profile", kind: "page", native: false }),
  generatePrompt(defaultConfig, settings, { name: "Travel", kind: "pattern", native: true }),
  ...componentNames.map((name) => componentPrompt(name, "dark", false, settings)),
]) {
  assert.ok(text.includes(json));
  assert.ok(text.includes("read-only"));
  assert.ok(text.includes(workflowGuidance()));
  assert.ok(text.includes(coloredContentRule));
}

assert.match(coloredContentRule, /at least 2 CSS pixels on all four sides/);
assert.match(coloredContentRule, /[Pp]ure black and pure white/);
for (const target of [
  { name: "Profile", kind: "page", native: false },
  { name: "Travel", kind: "pattern", native: true },
]) {
  for (const project of ["new", "existing"]) {
    const text = generatePrompt(defaultConfig, settings, { ...target, project });
    assert.ok(text.includes(workflowGuidance(project)));
    assert.equal(text.includes("Start a new project."), project === "new");
    assert.equal(text.includes("Adapt the existing project."), project === "existing");
    assert.ok(text.includes(coloredContentRule));
  }
}

const dark = { ...defaultConfig, mode: "dark" };
for (const [item, theme, choices] of [
  ["visionui.md", defaultConfig, {}],
  ["cards.md", defaultConfig, {}],
  [configId(dark) + ".md", dark, shortcut],
]) {
  const url = new URL("https://example.test/skill/" + item);
  if (Object.keys(choices).length) url.searchParams.set("c", componentId(choices));
  const response = await downloadSkill(new Request(url), { params: Promise.resolve({ item }) });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("Cache-Control"), /no-cache/);
  const skill = await response.text();
  assert.equal(skill, generateSkill(theme, choices));
  assert.equal(skill.split("\n---\n\n")[1], generatePrompt(theme, choices));
}

const files = await registryFiles();
const custom = registryItem(defaultConfig, files, settings);
const original = registryItem(defaultConfig, files);
assert.deepEqual(custom.cssVars, original.cssVars);
assert.deepEqual(custom.css, original.css);
for (const path of ["ui/component-defaults.tsx", "lib/component-options.ts", "lib/visionui-components.json"]) {
  assert.equal(custom.files.filter((file) => file.path === path).length, 1);
}
const snapshot = (registry) => JSON.parse(registry.files.find((file) => file.path === "lib/visionui-components.json").content);
assert.deepEqual(snapshot(custom), file);
assert.equal(custom.cssVars.light["ds-wave-bar-width-12"], "12px");
assert.equal(snapshot(custom).components.Waveform["Bar width"], "--ds-wave-bar-width-12");
assert.deepEqual(snapshot(original), componentFile({}));
console.log(componentNames.length, "components,", choicesChecked, "choices. Snapshots, prompts and registry defaults verified.");
