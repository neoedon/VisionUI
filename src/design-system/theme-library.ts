import { componentFile, readComponentFile, type ComponentSettings } from "@/lib/component-options";
import { readBrandCopy, type BrandCopy, type BrandField } from "./brand-copy";
import { componentId, componentsFromId } from "./component-settings";
import { configId, decodeConfig, defaultConfig, migrateStoredConfig, sanitizeConfig, type ThemeConfig } from "./config";
import { systemName } from "./guidelines";
import { presetById } from "./theme-presets";
import { isLogo, readLogos, type LogoSlot, type ThemeLogos } from "./theme-logos";

export type Snapshot = { config: ThemeConfig; components: ComponentSettings; brandName: string; brandCopy: BrandCopy; logos?: ThemeLogos };
type Publication = { url: string; time: string };
export type SavedTheme = Snapshot & { id: string; name: string; preset?: string; published?: Publication };
type Library = { activeId: string; themes: SavedTheme[] };
type History = { past: Snapshot[]; future: Snapshot[] };

export const libraryKey = "visionui:themes";
export const themeNameLimit = 60;
const legacyKeys = ["cards:theme", "cards:components", "cards:published"];
const defaults: Snapshot = { config: defaultConfig, components: {}, brandName: systemName, brandCopy: {}, logos: undefined };
const noHistory: History = { past: [], future: [] };

function initialLibrary(): Library {
  return { activeId: "default", themes: [{ id: "default", name: "Default", ...defaults }] };
}

export function activeTheme({ themes, activeId }: Library) {
  return themes.find((t) => t.id === activeId)!;
}

// A draft owns its history. Only the public recipe key travels with copies.
export function themePreset(theme: SavedTheme) {
  return presetById(theme.id) ?? (theme.preset ? presetById(theme.preset) : undefined);
}

function presetMetadata(value: unknown) {
  if (value === undefined) return {};
  if (typeof value !== "string" || !presetById(value)) throw Error("Unknown component preset");
  return { preset: value };
}

function nameKey(name: string) {
  return name.trim().normalize().toLowerCase();
}

// Old local libraries and exported themes predate editable brand names.
function readBrandName(input: unknown = systemName) {
  if (typeof input !== "string" || !input.trim() || input.length > themeNameLimit || /[\r\n\u2028\u2029]/u.test(input)) {
    throw Error("Invalid brand name");
  }
  return input.trim();
}

function readBrand(data: Record<string, unknown>) {
  const brandName = readBrandName(data.brandName);
  const brandCopy = readBrandCopy(brandName, data.brandCopy);
  if (!brandCopy) throw Error("Invalid brand copy");
  return { brandName, brandCopy, logos: readLogos(data.logos) };
}

export function nameTaken(themes: SavedTheme[], name: string, except?: string) {
  const key = nameKey(name);
  return themes.some((t) => t.id !== except && nameKey(t.name) === key);
}

function availableName(themes: SavedTheme[], base: string) {
  const taken = new Set(themes.map((t) => nameKey(t.name)));
  let suffix = "";
  for (let i = 2; ; i++) {
    // Keep the suffix inside the editor's length limit without splitting a surrogate pair.
    const stem = base.slice(0, themeNameLimit - suffix.length).replace(/[\uD800-\uDBFF]$/, "");
    const name = (stem.trimEnd() || "Imported theme") + suffix;
    if (!taken.has(nameKey(name))) return name;
    suffix = " " + i;
  }
}

type PortableTheme = Snapshot & { preset?: string };
function newTheme(name: string, { config, components, brandName, brandCopy, logos, preset }: PortableTheme): SavedTheme {
  // randomUUID requires a secure origin. The studio can also run on a LAN.
  const id = crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join("-");
  return { id, name, config, components, brandName, brandCopy, logos, ...presetMetadata(preset) };
}

function append(library: Library, name: string, settings: PortableTheme): Library {
  const theme = newTheme(name, settings);
  return { activeId: theme.id, themes: [...library.themes, theme] };
}

function publication(input: unknown): Publication | undefined {
  if (input == null) return;
  const p = input as Publication;
  if (typeof p.url !== "string" || typeof p.time !== "string") throw Error("Invalid publication");
  return { url: p.url, time: p.time };
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readConfig(input: unknown, strict = false) {
  if (!record(input)) throw Error("Invalid theme");
  const source = migrateStoredConfig(input);
  const config = sanitizeConfig(source);
  if (strict && !matchesConfig(source, config)) throw Error("Invalid theme settings");
  return config;
}

function readComponents(input: unknown) {
  const components = readComponentFile(input);
  if (!components) throw Error("Invalid component settings");
  return components;
}

// Reject incomplete or invalid exports instead of silently importing fallback values.
// Compare against the existing sanitizer without depending on JSON property order.
function matchesConfig(input: unknown, clean: unknown): boolean {
  if (input === clean) return true;
  if (typeof input === "string" && typeof clean === "string" && clean.startsWith("#")) {
    return input.toUpperCase() === clean.toUpperCase();
  }
  return record(input) && record(clean) && Object.keys(input).length === Object.keys(clean).length
    && Object.entries(clean).every(([key, value]) => Object.hasOwn(input, key) && matchesConfig(input[key], value));
}

function readThemeExport(raw: string, filename: string) {
  const data: unknown = JSON.parse(raw.replace(/^\uFEFF/, ""));
  if (!record(data)) return;
  // The original Foundations export had no version or name.
  const legacy = data.version === undefined && record(data.light) && record(data.dark) && record(data.bindings);
  if (!legacy && data.version !== 1) return;
  const name = legacy ? filename.replace(/\.json$/i, "").trim() || "Imported theme" : data.name;
  if (typeof name !== "string" || !name.trim()) return;
  // Unversioned Foundations exports predate per-token adjustments and color overrides.
  const config = readConfig(legacy && record(data.config)
    ? { adjustments: defaultConfig.adjustments, colors: defaultConfig.colors, ...data.config }
    : data.config, true);
  const components = legacy && data.componentSettings === undefined ? {} : readComponents(data.componentSettings);
  // Local IDs, publications and generated tokens/bindings never come from the file.
  return { name: name.trim(), config, components, ...presetMetadata(data.preset), ...readBrand(data) };
}

function readLibrary(raw: string) {
  const data = JSON.parse(raw);
  if (data?.version !== 1 || !Array.isArray(data.themes)) throw Error("Unsupported theme library");
  const themes: SavedTheme[] = [];
  const ids = new Set<string>();
  let migrated = false;
  for (const item of data.themes) {
    const { id, name, published } = item;
    if (!id || typeof id !== "string" || ids.has(id) || typeof name !== "string" || !name.trim() || nameTaken(themes, name)) {
      throw Error("Invalid theme identity");
    }
    const components = readComponents(item.componentSettings);
    // Patch only the old setting, preserving the rest of the stored document.
    const width = components.Waveform?.["Bar width"];
    if (width && width !== item.componentSettings.components.Waveform["Bar width"]) {
      item.componentSettings.components.Waveform["Bar width"] = width;
      migrated = true;
    }
    themes.push({
      id, name: name.trim(), ...presetMetadata(item.preset), ...readBrand(item), config: readConfig(item.config),
      components, published: publication(published),
    });
    ids.add(id);
  }
  if (!ids.has(data.activeId)) throw Error("Missing active theme");
  return { library: { activeId: data.activeId, themes }, migrated: migrated ? JSON.stringify(data) : null };
}

function serialize(library: Library) {
  return JSON.stringify({
    version: 1,
    activeId: library.activeId,
    themes: library.themes.map(({ components, ...theme }) => ({ ...theme, componentSettings: componentFile(components) })),
  });
}

function migrate(storage: Storage) {
  const [config, components, published] = legacyKeys.map((key) => storage.getItem(key));
  const library = initialLibrary();
  const theme = activeTheme(library);
  if (config === null && components === null && published === null) return { library, damaged: false };
  theme.name = "My theme";
  // The three old entries were independent. Salvage each readable part without
  // replacing any unreadable entry when the studio opens.
  let damaged = false;
  try { if (config !== null) theme.config = readConfig(JSON.parse(config)); } catch { damaged = true; }
  try { if (components !== null) theme.components = readComponents(JSON.parse(components)); } catch { damaged = true; }
  try { if (published !== null) theme.published = publication(JSON.parse(published)); } catch { damaged = true; }
  return { library, damaged };
}

// A shared link must never overwrite a local draft or inherit unrelated component settings.
function fromLink(library: Library, hash: string) {
  const params = new URLSearchParams(hash.slice(1));
  const config = decodeConfig(params.get("t"));
  if (!config) return;
  const components = componentsFromId(params.get("c"));
  if (!components) return;
  const preset = params.get("p") ?? undefined;
  if (preset !== undefined && (!presetById(preset) || params.getAll("p").length !== 1)) return;
  const id = configId(config);
  const settings = componentId(components);
  const match = library.themes.find((t) => themePreset(t)?.id === preset && configId(t.config) === id && componentId(t.components) === settings);
  if (match) return { ...library, activeId: match.id };
  return append(library, availableName(library.themes, "Shared theme"), { ...defaults, config, components, preset });
}

// A single storage entry commits the active ID and every part of its draft together.
// Browser APIs are used only after the client mounts. Undo history stays in memory.
export function createThemeStore() {
  let state = { library: initialLibrary(), ...noHistory, storageError: false };
  const listeners = new Set<() => void>();
  let storage: Storage | undefined;
  const emit = () => listeners.forEach((notify) => notify());

  function persist(library: Library) {
    if (!storage) return false;
    try {
      storage.setItem(libraryKey, serialize(library));
      return true;
    } catch {
      return false;
    }
  }

  function save(library: Library, history: History = noHistory, requireStorage = false) {
    const storageError = !persist(library);
    if (requireStorage && storageError) return false;
    state = { library, past: history.past, future: history.future, storageError };
    emit();
    return true;
  }

  function followLink(browser: Window) {
    const linked = fromLink(state.library, browser.location.hash);
    if (!linked) return;
    save(linked);
    if (!state.storageError) browser.history.replaceState(browser.history.state, "", browser.location.pathname + browser.location.search);
  }

  function load(browser: Window, initial: boolean) {
    let library = state.library;
    let damaged = false;
    let migrated = false;
    try {
      storage = browser.localStorage;
      const raw = storage.getItem(libraryKey);
      if (raw !== null) {
        const saved = readLibrary(raw);
        library = saved.library;
        if (initial && saved.migrated) storage.setItem(libraryKey, saved.migrated);
      } else if (initial) {
        ({ library, damaged } = migrate(storage));
        migrated = !damaged;
      } else library = initialLibrary();
    } catch {
      // Do not replace damaged data or a library written by a more recent version.
      storage = undefined;
    }
    state = { library, ...noHistory, storageError: !storage || damaged };
    if (migrated) {
      save(library);
      if (!state.storageError) {
        // Retire the three old keys only after the new file has been saved.
        try { for (const key of legacyKeys) storage?.removeItem(key); } catch { /* Already migrated. */ }
      }
    } else {
      emit();
    }
  }

  function updateActive(patch: Partial<SavedTheme>, history: History, requireStorage = false) {
    const { library } = state;
    const themes = library.themes.map((t) => t.id === library.activeId ? { ...t, ...patch } : t);
    return save({ ...library, themes }, history, requireStorage);
  }
  function snapshot(): Snapshot {
    const { config, components, brandName, brandCopy, logos } = activeTheme(state.library);
    return { config, components, brandName, brandCopy, logos };
  }

  function commit(change: (value: Snapshot) => Snapshot, requireStorage = false) {
    const current = snapshot();
    const next = change(current);
    // Avoid stringifying image data for every slider tick.
    if (next.brandName === current.brandName && next.brandCopy === current.brandCopy && next.logos === current.logos
        && JSON.stringify(next.config) === JSON.stringify(current.config)
        && JSON.stringify(next.components) === JSON.stringify(current.components)) return true;
    return updateActive(next, { past: [...state.past.slice(-79), current], future: [] }, requireStorage);
  }

  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    connect(browser: Window) {
      load(browser, true);
      const shared = () => followLink(browser);
      shared();
      function sync(event: StorageEvent) {
        if (event.key === libraryKey || event.key === null) load(browser, false);
      }
      browser.addEventListener("storage", sync);
      browser.addEventListener("hashchange", shared);
      return () => {
        browser.removeEventListener("storage", sync);
        browser.removeEventListener("hashchange", shared);
      };
    },
    commit,
    setBrandName(id: string, name: string) {
      if (state.library.activeId !== id) return false;
      const brandName = readBrandName(name.trim() || systemName);
      return commit((current) => ({ ...current, brandName }), true);
    },
    setBrandCopy(id: string, field: BrandField, value: string) {
      const theme = activeTheme(state.library);
      if (theme.id !== id) return false;
      const brandCopy = readBrandCopy(theme.brandName, { ...theme.brandCopy, [field]: value });
      if (!brandCopy) return false;
      if (brandCopy[field] === theme.brandCopy[field]) return true;
      return commit((current) => ({ ...current, brandCopy }), true);
    },
    setLogo(id: string, slot: LogoSlot, png?: string) {
      // File decoding can finish after a theme switch. Never apply it to a different draft.
      if (state.library.activeId !== id || (png !== undefined && !isLogo(png))) return false;
      return commit((current) => {
        if (current.logos?.[slot] === png) return current;
        const logos = { ...current.logos };
        if (png) logos[slot] = png;
        else delete logos[slot];
        return { ...current, logos: logos.mark || logos.appIcon ? logos : undefined };
      }, true);
    },
    undo() {
      const { past, future } = state;
      if (past.length) updateActive(past[past.length - 1], { past: past.slice(0, -1), future: [snapshot(), ...future] });
    },
    redo() {
      const { past, future } = state;
      if (future.length) updateActive(future[0], { past: [...past, snapshot()], future: future.slice(1) });
    },
    selectTheme(id: string) {
      const { library } = state;
      if (library.activeId === id) return;
      let themes = library.themes;
      if (!themes.some((theme) => theme.id === id)) {
        const preset = presetById(id);
        if (!preset) return;
        // Keep identity and component choices. An existing name never identifies a preset.
        const draft = {
          ...snapshot(), id, name: availableName(themes, preset.name),
          config: readConfig(preset.config, true),
        };
        themes = [...themes, draft];
      }
      if (state.storageError && presetById(id)) {
        // A bookmarked preset must not replace unreadable local data.
        state = { ...state, library: { activeId: id, themes }, ...noHistory };
        emit();
        return;
      }
      save({ activeId: id, themes });
    },
    createTheme(name: string, copyCurrent: boolean) {
      if (!name.trim() || nameTaken(state.library.themes, name)) return;
      save(append(state.library, name.trim(), copyCurrent ? { ...snapshot(), preset: themePreset(activeTheme(state.library))?.id } : defaults));
    },
    importTheme(raw: string, filename: string): SavedTheme | "invalid" | "storage" {
      let parsed;
      try { parsed = readThemeExport(raw, filename); } catch { return "invalid"; }
      if (!parsed) return "invalid";
      const { library } = state;
      const theme = newTheme(availableName(library.themes, parsed.name), parsed);
      const next = { ...library, themes: [...library.themes, theme] };
      // An import is additive. Keep the active draft and undo stack intact even on a failed write.
      if (state.storageError || !save(next, state, true)) return "storage";
      return theme;
    },
    renameTheme(id: string, name: string) {
      const { library } = state;
      if (!name.trim() || nameTaken(library.themes, name, id)) return;
      save({ ...library, themes: library.themes.map((t) => t.id === id ? { ...t, name: name.trim() } : t) }, state);
    },
    deleteTheme(id: string) {
      const { library } = state;
      const themes = library.themes.filter((t) => t.id !== id);
      if (!themes.length) save(initialLibrary());
      else if (id === library.activeId) save({ activeId: themes[0].id, themes });
      else save({ ...library, themes }, state);
    },
    publishTheme(published: Publication) {
      updateActive({ published }, state);
    },
  };
}
