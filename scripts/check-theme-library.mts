import "./resolve-src.mts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { createThemeStore, activeTheme, libraryKey } = await import("../src/design-system/theme-library.ts");
const { brandText, brandTextLimit } = await import("../src/design-system/brand-copy.ts");
const { themeJson, themeFilename } = await import("../src/design-system/theme-export.ts");
const { defaultConfig, encodeConfig, decodeConfig } = await import("../src/design-system/config.ts");
const { metrics } = await import("../src/design-system/foundation-values.ts");
const { componentId } = await import("../src/design-system/component-settings.ts");

function browser(entries: Record<string, string> = {}) {
  const data = new Map(Object.entries(entries));
  const location = new URL("http://localhost/");
  return Object.assign(new EventTarget(), {
    data, location,
    history: { replaceState() { location.hash = ""; } },
    localStorage: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => { data.set(key, value); },
      removeItem: (key: string) => { data.delete(key); },
    },
  });
}

const old = {
  "cards:theme": JSON.stringify({ ...defaultConfig, mode: "dark" }),
  "cards:components": JSON.stringify({ version: 1, components: { Kbd: { Padding: "--ds-space-1" } } }),
  "cards:published": JSON.stringify({ time: "previous", url: "http://localhost/#t=previous" }),
};
const tab = browser(old);
const store = createThemeStore();
const active = () => activeTheme(store.getSnapshot().library);
const count = () => store.getSnapshot().library.themes.length;
let detach = store.connect(tab);
const original = active();
assert.equal(original.name, "My theme");
assert.equal(original.brandName, "VisionUI");
assert.deepEqual(original.brandCopy, {});
assert.equal(original.config.mode, "dark");
assert.equal(original.components.Kbd["Vertical padding"], "--ds-space-1");
assert.equal(original.published.time, "previous");
assert.deepEqual([...tab.data.keys()], [libraryKey]);

store.createTheme("  MY theme ", true);
store.createTheme("  ", true);
assert.equal(count(), 1);
store.createTheme("  深蓝 / UI  ", true);
const copy = active();
assert.equal(copy.name, "深蓝 / UI");
assert.equal(copy.published, undefined);
assert.deepEqual(copy.components, original.components);
store.commit((s) => ({ ...s, config: defaultConfig, components: {} }));
store.undo();
assert.deepEqual(active(), copy);
store.redo();
assert.deepEqual(active().components, {});
store.renameTheme(copy.id, original.name);
assert.equal(active().name, copy.name);
store.publishTheme({ time: "updated", url: "http://localhost/#t=next" });
store.selectTheme(original.id);
store.undo();
assert.deepEqual(active(), original);
store.renameTheme(original.id, "Brand");
assert.equal(active().name, "Brand");
assert.equal(themeFilename(copy.name), "visionui-深蓝-ui");
const json = JSON.parse(themeJson(active()));
assert.equal(json.name, "Brand");
assert.equal(json.brandName, "VisionUI");
assert.deepEqual(json.brandCopy, brandText("VisionUI"));
assert.ok(json.light.primary && json.dark.primary && json.bindings);
assert.deepEqual(json.componentSettings.components, original.components);
assert.equal(json.published, undefined);
assert.equal(json.themes, undefined);
assert.equal(json.id, undefined);
assert.equal(json.logos, undefined);

// Existing libraries can contain both active and inactive drafts with literal widths.
const legacyWaves = JSON.parse(tab.data.get(libraryKey));
for (const [i, theme] of legacyWaves.themes.entries()) {
  theme.componentSettings.components.Waveform = { "Bar width": (i + 1) + "px" };
}
const waveTab = browser({ [libraryKey]: JSON.stringify(legacyWaves) });
const waves = createThemeStore();
const stopWaves = waves.connect(waveTab);
const expectedWaves = structuredClone(legacyWaves);
for (const [i, theme] of expectedWaves.themes.entries()) {
  theme.componentSettings.components.Waveform["Bar width"] = "--ds-wave-bar-width-" + (i + 1);
}
assert.deepEqual(JSON.parse(waveTab.data.get(libraryKey)), expectedWaves);
const firstWave = activeTheme(waves.getSnapshot().library);
const exportedWave = JSON.parse(themeJson(firstWave));
assert.equal(exportedWave.componentSettings.components.Waveform["Bar width"], "--ds-wave-bar-width-1");
assert.equal(exportedWave.light["ds-wave-bar-width-1"], "1px");
assert.equal(exportedWave.dark["ds-wave-bar-width-12"], "12px");
exportedWave.componentSettings.components.Waveform["Bar width"] = "12px";
const importedWave = waves.importTheme(JSON.stringify(exportedWave), "previous.json");
assert.equal(importedWave.components.Waveform["Bar width"], "--ds-wave-bar-width-12");
assert.deepEqual(activeTheme(waves.getSnapshot().library), firstWave);
stopWaves();
legacyWaves.themes[1].componentSettings.components.Waveform["Bar width"] = "13px";
const invalidWaves = JSON.stringify(legacyWaves);
const invalidWaveTab = browser({ [libraryKey]: invalidWaves });
waves.connect(invalidWaveTab)();
assert.equal(waves.getSnapshot().storageError, true);
assert.equal(invalidWaveTab.data.get(libraryKey), invalidWaves, "Never partially migrate an invalid library");

// Brand names, text and logos travel together, independent of the theme's own name.
const images = browser();
const brand = createThemeStore();
const current = () => activeTheme(brand.getSnapshot().library);
const stop = brand.connect(images);
const mark = "data:image/png;base64," + readFileSync("public/visionui.png", "base64");
const appIcon = "data:image/png;base64," + readFileSync("src/app/apple-icon.png", "base64");
const brandId = current().id;
brand.commit((s) => ({ ...s, config: { ...s.config, adjustments: { "ds-stroke": 0, "ds-focus-offset": 0 } } }));
assert.equal(brand.setBrandName(brandId, "  海岸 / Studio  "), true);
assert.equal(current().name, "Default");
assert.equal(current().brandName, "海岸 / Studio");
assert.equal(themeFilename(current().name, current().brandName), "海岸-studio-default");
brand.undo();
assert.equal(current().brandName, "VisionUI");
brand.redo();
assert.match(JSON.parse(themeJson(current())).brandCopy.description, /^海岸 \/ Studio is/);
const copyText = { description: "从海岸启程。\nA second line. 🌊", audience: "设计师和工程师", voiceAndTone: "短句，先说动作。" };
assert.equal(brand.setBrandCopy(brandId, "description", copyText.description), true);
assert.equal(brand.setBrandCopy(brandId, "audience", copyText.audience), true);
assert.equal(brand.setBrandCopy(brandId, "voiceAndTone", copyText.voiceAndTone), true);
brand.undo();
assert.equal(current().brandCopy.voiceAndTone, undefined);
brand.redo();
assert.deepEqual(current().brandCopy, copyText);
assert.equal(brand.setLogo(brandId, "mark", mark), true);
assert.equal(brand.setLogo(brandId, "appIcon", appIcon), true);
const portable = themeJson(current());
assert.equal(JSON.parse(portable).brandName, "海岸 / Studio");
assert.deepEqual(JSON.parse(portable).brandCopy, copyText);
assert.equal(JSON.parse(portable).light["ds-focus-offset"], "0px");
assert.deepEqual(JSON.parse(portable).logos, { mark, appIcon });
assert.equal(JSON.parse(portable).light["ds-stroke"], "0px");
assert.equal(JSON.parse(portable).dark["ds-stroke"], "0px");
assert.ok(Buffer.byteLength(portable) < 1024 * 1024);
brand.createTheme("Copy", true);
assert.equal(current().brandName, "海岸 / Studio");
assert.equal(brand.setBrandName(brandId, "Wrong theme"), false);
brand.setBrandName(current().id, "");
assert.equal(current().brandName, "VisionUI");
assert.deepEqual(current().brandCopy, copyText);
assert.equal(brand.setBrandCopy(brandId, "audience", "Wrong theme"), false);
assert.equal(brand.setBrandCopy(current().id, "audience", "  \n"), true);
assert.equal(current().brandCopy.audience, undefined);
assert.equal(current().brandCopy.description, copyText.description);
assert.equal(JSON.parse(themeJson(current())).brandCopy.audience, json.brandCopy.audience);
assert.equal(brand.setBrandCopy(current().id, "description", "x".repeat(brandTextLimit + 1)), false);
assert.equal(brand.setLogo(brandId, "mark"), false);
assert.deepEqual(current().logos, { mark, appIcon });
brand.setLogo(current().id, "mark");
assert.deepEqual(current().logos, { appIcon });
brand.undo();
assert.deepEqual(current().logos, { mark, appIcon });
brand.redo();
assert.deepEqual(current().logos, { appIcon });
brand.selectTheme(brandId);
assert.equal(current().brandName, "海岸 / Studio");
assert.deepEqual(current().logos, { mark, appIcon });
stop();
brand.connect(images)();
assert.equal(themeJson(current()), portable);
// Libraries saved before these fields existed keep the name and logos.
const prior = JSON.parse(images.data.get(libraryKey)!);
for (const entry of prior.themes) delete entry.brandCopy;
const priorStore = createThemeStore();
priorStore.connect(browser({ [libraryKey]: JSON.stringify(prior) }))();
const previous = activeTheme(priorStore.getSnapshot().library);
assert.deepEqual(previous.brandCopy, {});
assert.deepEqual(previous.logos, { mark, appIcon });
assert.deepEqual(JSON.parse(themeJson(previous)).brandCopy, brandText("海岸 / Studio"));
const fresh = createThemeStore();
fresh.connect(browser())();
const withLogos = fresh.importTheme(portable, "visionui.json");
assert(typeof withLogos !== "string");
assert.equal(withLogos.brandName, "海岸 / Studio");
assert.deepEqual(withLogos.brandCopy, copyText);
assert.equal(withLogos.config.adjustments["ds-focus-offset"], 0);
assert.deepEqual(withLogos.logos, { mark, appIcon });
assert.equal(withLogos.config.adjustments["ds-stroke"], 0);
assert.equal(activeTheme(fresh.getSnapshot().library).logos, undefined);
assert.equal(activeTheme(fresh.getSnapshot().library).brandName, "VisionUI");
fresh.selectTheme(withLogos.id);
fresh.createTheme("Clean", false);
assert.equal(activeTheme(fresh.getSnapshot().library).brandName, "VisionUI");
assert.deepEqual(activeTheme(fresh.getSnapshot().library).brandCopy, {});
images.localStorage.setItem = () => { throw Error("Storage full"); };
assert.equal(brand.setLogo(brandId, "mark", appIcon), false);
assert.equal(brand.setBrandName(brandId, "Unsaved"), false);
assert.equal(brand.setBrandCopy(brandId, "voiceAndTone", "Unsaved"), false);
assert.equal(themeJson(current()), portable);

// Importing even an identical snapshot must add a separate draft and keep the
// current selection, publication and undo/redo history.
const backups = browser({ [libraryKey]: tab.data.get(libraryKey)! });
const imports = createThemeStore();
const disconnect = imports.connect(backups);
imports.commit((s) => ({ ...s, config: defaultConfig, components: {} }));
imports.undo();
const before = imports.getSnapshot();
const exported = themeJson(active());
const imported = imports.importTheme(exported, "theme.json");
assert(typeof imported !== "string");
assert.equal(imported.name, "Brand 2");
assert.notEqual(imported.id, original.id);
assert.equal(imported.published, undefined);
assert.deepEqual(imported.config, active().config);
assert.deepEqual(imported.components, active().components);
assert.equal(imports.getSnapshot().library.activeId, original.id);
assert.deepEqual(imports.getSnapshot().library.themes.slice(0, -1), before.library.themes);
assert.equal(imports.getSnapshot().future, before.future);
const again = imports.importTheme(JSON.stringify({
  ...json, name: "  brand ", id: original.id, published: original.published, light: {}, dark: {}, bindings: {},
}), "theme.json");
assert(typeof again !== "string");
assert.equal(again.name, "brand 3");
assert.notEqual(again.id, imported.id);
assert.deepEqual(again.brandCopy, {});
assert.deepEqual(JSON.parse(themeJson(again)), { ...json, name: again.name });
const legacy = imports.importTheme("\uFEFF" + JSON.stringify({
  config: json.config, componentSettings: JSON.parse(old["cards:components"]),
  light: json.light, dark: json.dark, bindings: json.bindings,
}), "海岸蓝.JSON");
assert(typeof legacy !== "string");
assert.equal(legacy.name, "海岸蓝");
assert.equal(legacy.brandName, "VisionUI");
assert.deepEqual(legacy.brandCopy, {});
assert.equal(legacy.components.Kbd?.["Vertical padding"], "--ds-space-1");
// Keep the historical input independent of the current exporter's defaults.
const foundationsFile = JSON.parse(readFileSync("tests/fixtures/themes/foundations-unversioned.json", "utf8"));
const foundations = imports.importTheme(JSON.stringify(foundationsFile), "Foundations.json");
assert(typeof foundations !== "string");
assert.deepEqual(foundations.config, { ...foundationsFile.config, adjustments: {}, colors: { light: {}, dark: {} } });
assert.deepEqual(foundations.components, {});
assert.equal(imports.importTheme(JSON.stringify({ ...foundationsFile, config: { ...foundationsFile.config, colors: null } }), "invalid.json"), "invalid");

const earlierV1 = {
  ...foundationsFile, version: 1, name: "Custom workspace",
  config: { ...foundationsFile.config, adjustments: { "ds-font-scale": 0.9 }, colors: { light: { surface: "#FAFAFA" }, dark: {} } },
  componentSettings: { version: 1, components: { Input: { Background: "--surface" } } },
};
const workspace = imports.importTheme(JSON.stringify(earlierV1), "workspace.json");
assert(typeof workspace !== "string");
const roundTrip = JSON.parse(themeJson(workspace));
assert.deepEqual(roundTrip.config, earlierV1.config);
assert.deepEqual(roundTrip.componentSettings, earlierV1.componentSettings);
assert.equal(roundTrip.light.surface, "#FAFAFA");
const offset = metrics["ds-focus-offset"];
assert.deepEqual([offset.min, offset.max, offset.step, offset.initial], [0, 3, 1, 2]);
const previousConfig = { ...defaultConfig, adjustments: { "ds-focus-offset": 4, "ds-stroke": 0.5 } };
const oldExport = { ...json, config: previousConfig, brandName: undefined, brandCopy: undefined };
const migrated = imports.importTheme(JSON.stringify(oldExport), "older.json");
assert(typeof migrated !== "string");
assert.equal(migrated.brandName, "VisionUI");
assert.deepEqual(migrated.brandCopy, {});
assert.deepEqual(migrated.config.adjustments, { "ds-focus-offset": 3, "ds-stroke": 0.5 });
assert.deepEqual(decodeConfig(encodeConfig(previousConfig)), migrated.config);
const saved = imports.getSnapshot();
const savedJson = backups.data.get(libraryKey);
for (const bad of [
  "{", "[]", "null", JSON.stringify(json.componentSettings), savedJson!,
  JSON.stringify({ ...json, version: 2 }),
  ...[null, {}, " ", "A\nB", "x".repeat(61)].map((brandName) => JSON.stringify({ ...json, brandName })),
  ...[null, [], "text", { description: 1 }, { extra: "no" }, { audience: "x".repeat(brandTextLimit + 1) }]
    .map((brandCopy) => JSON.stringify({ ...json, brandCopy })),
  JSON.stringify({ ...json, config: { ...json.config, adjustments: { "ds-focus-offset": 5 } } }),
  JSON.stringify({ ...json, config: {} }),
  JSON.stringify({ ...json, config: { ...json.config, primary: "invalid" } }),
  JSON.stringify({ ...json, config: { ...json.config, adjustments: { "ds-stroke": -0.5 } } }),
  JSON.stringify({ ...json, logos: { mark: "https://example.com/mark.png" } }),
  JSON.stringify({ ...json, logos: { mark: "data:image/png;base64,ZmFrZQ==" } }),
  JSON.stringify({ ...json, logos: { appIcon: "data:image/svg+xml,<svg/>" } }),
  JSON.stringify({ ...json, logos: { extra: mark } }),
  JSON.stringify({ ...json, componentSettings: { version: 1, components: { Button: { "Corner radius": "12px" } } } }),
]) assert.equal(imports.importTheme(bad, "theme.json"), "invalid");
backups.localStorage.setItem = () => { throw Error("Storage full"); };
assert.equal(imports.importTheme(exported, "theme.json"), "storage");
assert.equal(imports.getSnapshot(), saved);
assert.equal(backups.data.get(libraryKey), savedJson);
disconnect();
const restored = createThemeStore();
restored.connect(browser({ [libraryKey]: savedJson! }))();
assert.deepEqual(activeTheme(restored.getSnapshot().library), active());
restored.selectTheme(imported.id);
assert.deepEqual(activeTheme(restored.getSnapshot().library).components, original.components);

detach();
detach = store.connect(tab);
assert.equal(active().name, "Brand");
store.selectTheme(copy.id);
assert.equal(active().published.time, "updated");
store.deleteTheme(copy.id);
assert.equal(active().id, original.id);
const link = "#t=" + encodeURIComponent(encodeConfig(defaultConfig)) + "&c=" + componentId(original.components);
for (let i = 0; i < 2; i++) {
  tab.location.hash = link;
  tab.dispatchEvent(new Event("hashchange"));
  assert.equal(count(), 2);
  assert.equal(active().name, "Shared theme");
  assert.deepEqual(active().components, original.components);
  assert.equal(tab.location.hash, "");
}
const shared = active();
store.deleteTheme(original.id);
assert.equal(active().id, shared.id);
store.deleteTheme(shared.id);
assert.equal(count(), 1);
assert.deepEqual(active().config, defaultConfig);
assert.equal(active().published, undefined);
detach();

const damaged = browser({ [libraryKey]: '{"version":42}' });
store.connect(damaged)();
assert.equal(store.getSnapshot().storageError, true);
store.createTheme("Local only", false);
assert.equal(damaged.data.get(libraryKey), '{"version":42}');

const partial = browser({ ...old, "cards:components": "not JSON" });
store.connect(partial)();
assert.equal(store.getSnapshot().storageError, true);
assert.equal(active().config.mode, "dark");
assert.equal(partial.data.get("cards:components"), "not JSON");

const blocked = browser(old);
blocked.localStorage.setItem = () => { throw Error("Storage full"); };
store.connect(blocked)();
assert.equal(store.getSnapshot().storageError, true);
assert.deepEqual(Object.fromEntries(blocked.data), old);
assert.deepEqual(active(), original);
console.log("Theme migration, isolation, sharing, exports, imports, deletion and storage failures verified.");
