import type { createThemeStore } from "./theme-library";
import { presetById, themePresets } from "./theme-presets";

function presetAt(hash: string) {
  const [workspace, key] = hash.split(/[/?]/);
  if (workspace !== "#themes") return;
  return themePresets.find(preset => preset.name.toLowerCase() === key);
}

// Only real navigation activates a bookmark. An edit or a change from another
// tab must never replay the old URL and overwrite the user's new selection.
export function connectPresetNavigation(browser: Window, store: ReturnType<typeof createThemeStore>) {
  function followLocation() {
    const preset = presetAt(browser.location.hash);
    if (preset) store.selectTheme(preset.id);
  }
  followLocation();
  const events = ["studio:navigate", "hashchange", "popstate"];
  for (const event of events) browser.addEventListener(event, followLocation);

  let current = store.getSnapshot().library.activeId;
  const unsubscribe = store.subscribe(() => {
    const next = store.getSnapshot().library.activeId;
    if (next === current) return;
    current = next;
    const hash = browser.location.hash;
    const previous = presetAt(hash);
    if (!previous || previous.id === next) return;
    const slug = presetById(next)?.name.toLowerCase() ?? "all-presets";
    browser.history.replaceState(browser.history.state, "", hash.replace(/^#themes\/[^/?]+/, "#themes/" + slug));
    browser.dispatchEvent(new Event("studio:navigate"));
  });

  return () => {
    for (const event of events) browser.removeEventListener(event, followLocation);
    unsubscribe();
  };
}
