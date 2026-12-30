import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { formatHex, wcagContrast } from "culori";
import savedDraft from "./fixtures/themes/0009.json" with { type: "json" };
import { compareRgb } from "./standalone-parity.mjs";

const fills = {
  "#FB2C36": "#ff3b0f", "#FF6900": "#ce4300", "#00C950": "#007610",
  "#2B7FFF": "#035dd2", "#8E51FF": "#6f2ed3",
};

// Reference colors measured before the change, in resting and hovered states.
const yellow = { rest: "#ffb900", hover: "#eead01", fg: "#0a0a0a" };
const black = {
  light: { rest: "#000000", hover: "#121212", fg: "#ffffff" },
  dark: { rest: "#f2f2f2", hover: "#e2e2e2", fg: "#0a0a0a" },
};

async function checkSavedSettings(page, publish) {
  const draft = { ...savedDraft, config: { ...savedDraft.config, primary: "#8E51FE", primaryDark: "#314159" } };
  const button = name => page.getByRole("button", { name, exact: true });
  await page.getByRole("button", { name: /^Themes ·/ }).click();
  await page.getByLabel("Theme JSON file").setInputFiles({
    name: "0009.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(draft)),
  });
  await button("Use 0009").click();
  await page.reload({ waitUntil: "domcontentloaded" });
  for (const mode of ["light", "dark"]) {
    if (mode === "dark") await button("Dark").click();
    await page.mouse.move(0, 0);
    await settled(publish);
    const fill = await publish.evaluate(el => getComputedStyle(el).backgroundColor);
    assert.equal(formatHex(fill), (mode === "light" ? draft.config.primary : draft.config.primaryDark).toLowerCase());
  }
  await button("Light").click();
  await button("Themes · 0009").click();
  const pending = page.waitForEvent("download");
  await button("Export 0009 as JSON").click();
  const exported = JSON.parse(await readFile(await (await pending).path(), "utf8"));
  for (const key of Object.keys(draft)) assert.deepEqual(exported[key], draft[key], "Saved theme " + key);
}

async function settled(locator) {
  await locator.evaluate(async el => {
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    await Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished));
  });
}

export async function checkPublishParity(browser, { local, published, output, verifyDocument, waitForLabelFont, sharp }) {
  const report = { commit: process.env.GITHUB_SHA, published: published.href, savedSettings: {}, results: [] };
  const localStates = new Map();
  try {
    for (const [side, url] of [["local", local], ["pages", published]]) {
      const dir = join(output, side);
      await mkdir(dir, { recursive: true });
      const page = await browser.newPage({ viewport: { width: 1440, height: 980 }, reducedMotion: "reduce", deviceScaleFactor: 1 });
      try {
        const start = new URL(url);
        start.hash = "templates/searchable-table";
        await verifyDocument(await page.goto(start.href, { waitUntil: "domcontentloaded" }), side);
        // This hash route appears after Studio has restored its client state.
        await page.getByRole("heading", { name: "Searchable table", exact: true }).waitFor();
        const publish = page.getByRole("button", { name: "Publish", exact: true });
        const picker = page.getByRole("group", { name: "Set primary", exact: true });
        await picker.waitFor();
        await waitForLabelFont(page, publish.locator("span").last());
        for (const mode of ["light", "dark"]) {
          if (mode === "dark") await page.getByRole("button", { name: "Dark", exact: true }).click();
          assert.equal(await page.locator("html").evaluate(el => el.classList.contains("dark")), mode === "dark");
          for (const hex of [...Object.keys(fills), "#FFB900", "#000000"]) {
            const swatch = picker.getByRole("button", { name: "Set primary " + hex, exact: true });
            await swatch.click();
            await picker.getByRole("button", { name: "Set primary " + hex, exact: true, pressed: true }).waitFor();
            assert.equal(formatHex(await swatch.locator('[data-slot="color-swatch"]').evaluate(el => getComputedStyle(el).backgroundColor)), hex.toLowerCase());
            await page.mouse.move(0, 0);
            const box = await publish.boundingBox();
            // Capture the surrounding focus outline and shadow, including while pressed.
            const clip = { x: Math.floor(box.x) - 6, y: Math.floor(box.y) - 6, width: Math.ceil(box.width) + 12, height: Math.ceil(box.height) + 12 };
            for (const state of ["default", "hover", "press", "focus"]) {
              if (state === "hover") await publish.hover();
              if (state === "press") await page.mouse.down();
              if (state === "focus") {
                await page.mouse.move(0, 0);
                await page.mouse.up();
                await publish.focus();
                await page.keyboard.press("Shift+Tab");
                await page.keyboard.press("Tab");
              }
              await settled(publish);
              const key = [mode, hex.slice(1), state].join("-");
              const actual = await publish.evaluate(el => ({
                text: getComputedStyle(el.querySelector("span")).color,
                icon: getComputedStyle(el.querySelector("svg")).stroke, bg: getComputedStyle(el).backgroundColor,
                hover: el.matches(":hover"), press: el.matches(":active"), focus: el.matches(":focus-visible"),
              }));
              const pointer = state === "hover" || state === "press";
              assert.deepEqual([actual.hover, actual.press, actual.focus], [pointer, state === "press", state === "focus"], key);
              const baseline = hex === "#000000" ? black[mode] : hex === "#FFB900" ? yellow : undefined;
              const fg = baseline?.fg ?? "#ffffff";
              assert.equal(formatHex(actual.text), fg, key);
              assert.equal(formatHex(actual.icon), fg, key);
              if (baseline || !pointer) assert.equal(formatHex(actual.bg), baseline ? baseline[pointer ? "hover" : "rest"] : fills[hex], key);
              const textRatio = wcagContrast(actual.bg, actual.text), iconRatio = wcagContrast(actual.bg, actual.icon);
              const brandException = hex === "#FB2C36" && !pointer;
              if (brandException) {
                assert.deepEqual([textRatio.toFixed(2), iconRatio.toFixed(2)], ["3.57", "3.57"], key);
              } else {
                assert(textRatio >= 4.5 && iconRatio >= 4.5, key);
              }
              if (state === "default") {
                const readout = await page.getByText("Action contrast", { exact: true }).locator("..").innerText();
                assert(readout.includes(textRatio.toFixed(2) + ":1"), key);
              }
              const png = await page.screenshot({ clip, path: join(dir, key + ".png") });
              const image = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
              if (side === "local") localStates.set(key, { actual, image, clip });
              else {
                const reference = localStates.get(key);
                assert.deepEqual(actual, reference.actual, key);
                assert.deepEqual(clip, reference.clip, key);
                assert.deepEqual(image.info, reference.image.info, key);
                const diff = compareRgb(reference.image.data, image.data, image.info.width);
                report.results.push({ key, actual, textRatio, iconRatio, brandException, diff });
              }
            }
          }
        }
        await checkSavedSettings(page, publish);
        report.savedSettings[side] = true;
      } finally {
        await page.close();
      }
    }
    assert.equal(report.results.length, 56);
    assert.equal(report.results.filter(r => r.brandException).length, 4);
    assert.deepEqual(report.results.filter(r => r.diff.pixels !== 0).map(r => r.key), [], "See Publish PNG pairs and report");
    console.log("Publish: 56 state pairs matched exactly. Both saved draft round trips passed.");
  } finally {
    await writeFile(join(output, "report.json"), JSON.stringify(report, null, 2));
  }
}
