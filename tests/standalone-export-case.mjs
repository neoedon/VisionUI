import assert from "node:assert/strict";
import savedDraft from "./fixtures/themes/0009.json" with { type: "json" };
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve, sep } from "node:path";
import { unzipSync, strFromU8 } from "fflate";
import "../scripts/resolve-src.mts";
const { themePresets } = await import("../src/design-system/theme-presets.ts");

export async function exportCase(browser, origin, directory, statePath, { theme, mode, manual }) {
  const context = await browser.newContext({ viewport: { width: 1520, height: 960 }, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    const role = (role, name) => page.getByRole(role, { name, exact: true });
    const visit = hash => page.goto(origin + "/#" + hash, { waitUntil: "commit" });
    const custom = theme === savedDraft.name;
    if (custom) {
      await visit("templates/all-templates");
      await page.getByRole("button", { name: /^Themes ·/ }).click();
      await page.getByRole("dialog", { name: "Themes", exact: true }).waitFor();
      const library = () => page.evaluate(() => JSON.parse(localStorage.getItem("visionui:themes")));
      const before = await library();
      await page.getByLabel("Theme JSON file").setInputFiles(fileURLToPath(new URL("./fixtures/themes/0009.json", import.meta.url)));
      await role("button", "Use " + savedDraft.name).waitFor();
      const after = await library();
      assert.deepEqual(after.themes.slice(0, -1), before.themes);
      assert.equal(after.activeId, before.activeId);
      await role("button", "Use " + savedDraft.name).click();
      await page.reload({ waitUntil: "commit" });
      await role("button", "Themes · " + savedDraft.name).click();
      const download = page.waitForEvent("download");
      await role("button", "Export " + savedDraft.name + " as JSON").click();
      const restored = JSON.parse(await readFile(await (await download).path(), "utf8"));
      for (const field of Object.keys(savedDraft)) assert.deepEqual(restored[field], savedDraft[field], field);
      await page.keyboard.press("Escape");
    } else {
      await visit("themes/" + theme);
      await role("button", "Save preferences").waitFor();
    }
    const dark = await page.locator("html").evaluate(el => el.classList.contains("dark"));
    if (dark !== (mode === "dark")) await role("button", dark ? "Light" : "Dark").click();

    const light = mode === "light";
    const radius = light ? (theme === "y2k" ? 4 : 0) : (theme === "butter" ? 12 : 16);
    const shape = ["stone", "matcha"].includes(theme) ? "match" : "pill";
    const type = light ? "--ds-text-body-md" : "--ds-text-ui-xs";
    if (manual) {
      await role("radio", `Radius ${radius}px`).click();
      await role("tab", shape === "match" ? "Match radius" : "Pill buttons").click();
      const spacing = role("button", "Spacing");
      if (await spacing.getAttribute("aria-expanded") !== "true") await spacing.click();
      await role("slider", "Base unit").press(light ? "Home" : "End");
      await role("slider", "Type scale").press(light ? "End" : "Home");
      await visit("components/button");
      for (const [field, token] of [["Font family", "--ds-font-mono"], ["Type style", type]]) {
        await role("combobox", field).click();
        await role("option", token).click();
      }
      await visit("themes/" + theme);
      await role("button", "Save preferences").waitFor();
    }
    await role("button", "Export").click();
    const pending = page.waitForEvent("download");
    await role("button", "Download standalone ZIP").click();
    const download = await pending;
    const zip = join(dirname(statePath), "standalone.zip");
    await download.saveAs(zip);
    const archive = unzipSync(await readFile(zip));
    const json = key => JSON.parse(strFromU8(archive[key]));
    const backup = json("theme.json");
    const installed = json("src/lib/visionui-components.json");
    assert.equal(installed.preset, custom ? undefined : "astryx:" + theme);
    assert.equal(backup.preset, installed.preset);
    assert.equal(backup.config.mode, mode);
    assert.equal(json("src/app/display.json").mode, mode);
    assert.deepEqual(json("src/app/preview/data.json").config, backup.config);
    assert.deepEqual(backup.componentSettings, custom ? installed : installed.componentSettings);
    const preset = themePresets.find(preset => preset.id === backup.preset);
    if (custom) {
      assert.deepEqual(backup.config, { ...savedDraft.config, mode });
      assert.deepEqual(backup.componentSettings, savedDraft.componentSettings);
      assert.deepEqual(backup.brandCopy, savedDraft.brandCopy);
      assert.equal(backup.name, savedDraft.name);
      assert.equal(backup.brandName, savedDraft.brandName);
    } else if (!manual) {
      assert.deepEqual(backup.config, { ...preset.config, mode });
      assert.deepEqual(installed.componentSettings.components, {});
    }
    if (manual) {
      assert.equal(backup.config.radius, radius);
      assert.equal(installed.buttonShape, shape);
      assert.equal(backup.config.buttonShape, shape);
      assert.equal(backup.config.adjustments["ds-spacing"], light ? 3 : 5);
      assert.equal(backup.config.adjustments["ds-font-scale"], light ? 1.25 : 0.875);
      assert.deepEqual(installed.componentSettings.components.Button, { "Font family": "--ds-font-mono", "Type style": type });
    }
    for (const [filename, bytes] of Object.entries(archive)) {
      const path = resolve(directory, filename);
      assert(path.startsWith(directory + sep), filename);
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, bytes);
    }
    await page.keyboard.press("Escape");
    await context.storageState({ path: statePath });
    await writeFile(join(dirname(statePath), "case.json"), JSON.stringify({ theme, mode, manual, config: backup.config, installed }, null, 2));
  } finally {
    await context.close();
  }
}
