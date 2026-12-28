// Run with Node 24 from the repository root. No real browser storage is accessed.
import assert from "node:assert/strict";
import { wcagContrast } from "culori";
import "../scripts/resolve-src.mts";

const { themePresets } = await import("../src/design-system/theme-presets.ts");
const { activeTheme, createThemeStore, libraryKey } = await import("../src/design-system/theme-library.ts");
const { connectPresetNavigation } = await import("../src/design-system/preset-navigation.ts");
const { configFromId, configId, defaultConfig, sanitizeConfig } = await import("../src/design-system/config.ts");
const { themeJson } = await import("../src/design-system/theme-export.ts");
const { semanticTokens } = await import("../src/design-system/tokens.ts");

function tab(hash, data = new Map()) {
  const location = new URL("http://localhost/" + hash);
  const browser = Object.assign(new EventTarget(), {
    location,
    history: { replaceState(_state, _title, url) { location.href = new URL(url, location).href; } },
    localStorage: {
      getItem: key => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: key => data.delete(key),
    },
  });
  const store = createThemeStore();
  const stop = store.connect(browser);
  const disconnect = connectPresetNavigation(browser, store);
  const library = () => store.getSnapshot().library;
  return {
    store, library, browser, data, location,
    active: () => activeTheme(library()),
    close() { disconnect(); stop(); },
    go(to, event = "studio:navigate") {
      location.hash = to;
      browser.dispatchEvent(new Event(event));
    },
  };
}

assert.deepEqual(themePresets.map(p => p.name), ["Neutral", "Stone", "Gothic", "Matcha", "Y2K", "Butter"]);
assert.equal(new Set(themePresets.map(p => p.id)).size, 6);
const first = tab("#themes/all-presets");
const { store, library, active, go, location } = first;
assert.equal(library().themes.length, 1);
store.renameTheme(active().id, "Butter");
store.createTheme("Nyx", false);
store.setBrandName(active().id, "Studio");
store.setBrandCopy(active().id, "description", "Design review");
store.publishTheme({ time: "before", url: "https://example.com/" });
const original = structuredClone(library());
const originalRecords = JSON.parse(first.data.get(libraryKey)).themes;
let weakest = Infinity;
for (const preset of themePresets) {
  const { name, id, config } = preset;
  assert.deepEqual(sanitizeConfig(config), config);
  assert.deepEqual(configFromId(configId(config)), config);
  assert.deepEqual(config.adjustments, {});
  assert.equal(config.density, defaultConfig.density);
  assert.deepEqual(config.shadow, defaultConfig.shadow);
  for (const mode of ["light", "dark"]) {
    const t = semanticTokens(config, mode);
    for (const bg of ["primary-action", "primary-action-hover", "primary-active", "primary-hover"]) {
      const contrast = wcagContrast(t[bg], t["primary-foreground"]);
      assert(contrast >= 4.5, [name, mode, bg, contrast].join(" "));
      weakest = Math.min(weakest, contrast);
    }
    for (const bg of ["canvas", "surface", "subtle", "raised", "floating", "control", "control-hover", "field", "tray", "table-head"]) {
      for (const fg of ["fg", "fg-muted", "fg-subtle", "primary"]) {
        assert(wcagContrast(t[bg], t[fg]) >= 4.5, [name, mode, bg, fg].join(" "));
      }
    }
  }
  go("#themes/" + name.toLowerCase());
  assert.equal(active().id, id);
  assert.equal(active().name, name === "Butter" ? "Butter 2" : name);
  assert.deepEqual(active().config, config);
  assert.notEqual(active().config.colors, config.colors);
  assert.equal(active().brandName, "Studio");
  assert.equal(active().brandCopy.description, "Design review");
  assert.equal(active().published, undefined);
  assert.deepEqual(JSON.parse(themeJson(active())).config, config);
}
assert.equal(library().themes.length, 8);
assert.deepEqual(library().themes.slice(0, 2), original.themes);
const butterId = active().id;
store.renameTheme(butterId, "Bakery");
store.commit(s => ({ ...s, config: { ...s.config, mode: "dark" } }));
go("#themes/butter/native", "hashchange");
assert.equal(store.getSnapshot().past.length, 1);
store.undo();
assert.equal(active().config.mode, "light");
store.redo();
assert.equal(active().config.mode, "dark");
store.selectTheme(themePresets[2].id);
assert.equal(location.hash, "#themes/gothic/native");
store.selectTheme(original.activeId);
assert.equal(location.hash, "#themes/all-presets/native");
assert.deepEqual(active(), original.themes[1]);
go("#components/button/native/properties");
store.selectTheme(butterId);
assert.equal(location.hash, "#components/button/native/properties");
assert.equal(active().config.mode, "dark");
assert.equal(active().name, "Bakery");
go("#templates/form-wizard");
store.selectTheme(original.activeId);
assert.equal(location.hash, "#templates/form-wizard");
const reloaded = tab("#themes/butter", first.data);
assert.equal(reloaded.active().id, butterId);
assert.equal(reloaded.active().config.mode, "dark");
assert.equal(reloaded.library().themes.length, 8);
reloaded.go("#themes/stone", "popstate");
first.browser.dispatchEvent(Object.assign(new Event("storage"), { key: libraryKey }));
assert.equal(active().name, "Stone");
assert.equal(location.hash, "#templates/form-wizard");
reloaded.store.deleteTheme(butterId);
reloaded.go("#themes/butter", "popstate");
assert.equal(reloaded.active().config.mode, "light");
// Compare the persisted records on both sides of the reload, including any missing optional fields.
assert.deepEqual(JSON.parse(reloaded.data.get(libraryKey)).themes.slice(0, 2), originalRecords);
first.close();
reloaded.close();

const damaged = new Map([[libraryKey, "unreadable"]]);
const recovery = tab("#themes/butter", damaged);
assert(recovery.store.getSnapshot().storageError);
assert.equal(damaged.get(libraryKey), "unreadable");
recovery.close();
console.log("Six presets passed. Draft isolation, navigation, reload, exports and two-mode contrast verified. Minimum primary contrast", weakest.toFixed(2));

// A public preset is independent of names and local draft IDs. Exercise copies,
// additive import, persistence, exact link matching and the installed format.
const { themePreset } = await import("../src/design-system/theme-library.ts");
const { componentId } = await import("../src/design-system/component-settings.ts");
const { installedComponents, requestedPreset } = await import("../src/design-system/component-install.ts");
const { encodeConfig } = await import("../src/design-system/config.ts");
const { readComponentFile } = await import("../src/lib/component-options.ts");
const choices = { Button: { "Corner radius": "--ds-radius-lg" } };
for (const { id, name } of themePresets) {
  const t = tab("#themes/" + name.toLowerCase());
  t.store.commit(s => ({ ...s, components: choices, config: {
    ...s.config, buttonShape: s.config.buttonShape === "pill" ? "match" : "pill",
  } }));
  t.store.renameTheme(id, "Renamed");
  t.store.createTheme("Copy", true);
  const copy = t.active();
  const payload = JSON.parse(themeJson(copy));
  assert.equal(payload.preset, id);
  assert(!payload.id && !payload.published && !payload.themes);
  assert.equal(themePreset(copy).id, id);
  assert.notEqual(copy.id, id);
  const imported = t.store.importTheme(JSON.stringify(payload), "copy.json");
  assert.equal(themePreset(imported).id, id);
  assert.notEqual(imported.id, copy.id);
  assert.deepEqual(imported.components, choices);
  t.store.selectTheme(imported.id);
  const restored = tab("", t.data);
  assert.equal(themePreset(restored.active()).id, id);
  const snapshot = installedComponents(imported.config, imported.components, id);
  assert.deepEqual(readComponentFile(snapshot.componentSettings), choices);
  assert.equal(snapshot.buttonShape, payload.config.buttonShape);
  assert.equal(snapshot.preset, payload.preset);
  const params = new URLSearchParams({ t: encodeConfig(payload.config), c: componentId(choices) });
  // Identical configuration with no metadata is a distinct, unstyled legacy copy.
  const remote = tab("#" + params);
  assert.equal(themePreset(remote.active()), undefined);
  const legacy = remote.active();
  params.set("p", id);
  assert.equal(requestedPreset(params).id, id);
  remote.go("#" + params, "hashchange");
  assert.notEqual(remote.active().id, legacy.id);
  assert.equal(themePreset(remote.active()).id, id);
  assert.deepEqual(remote.active().components, choices);
  assert.deepEqual(remote.active().config, payload.config);
  const shared = remote.active();
  remote.go("#" + params, "hashchange");
  assert.equal(remote.active().id, shared.id);
  params.append("p", id);
  assert.equal(requestedPreset(params), null);
  for (const invalid of ["__proto__", "astryx:unknown", "", {}, 7]) {
    assert.equal(t.store.importTheme(JSON.stringify({ ...payload, preset: invalid }), "bad.json"), "invalid");
  }
  delete payload.preset;
  payload.name = name;
  const old = t.store.importTheme(JSON.stringify(payload), "legacy.json");
  assert.equal(themePreset(old), undefined);
  assert.deepEqual(old.components, choices);
  restored.close();
  remote.close();
  t.close();
}
console.log("Preset copies, imports, legacy snapshots, share links and installation metadata passed.");
