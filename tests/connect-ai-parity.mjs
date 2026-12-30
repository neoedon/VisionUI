import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { chromium } from "playwright";
import { checkPresetCards } from "./preset-card-parity.mjs";
import { checkPublishParity } from "./publish-button-parity.mjs";
import { compareRgb } from "./standalone-parity.mjs";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const themes = ["neutral", "stone", "gothic", "matcha", "butter", "y2k", "0009"];
const modes = ["light", "dark"];
const widths = [1440, 390];
const tabs = ["AI prompt", "Skill", "Install", "MCP"];
const draft = fileURLToPath(new URL("./fixtures/themes/0009.json", import.meta.url));
const out = "output/playwright/connect-ai-parity";
const local = new URL(process.argv[2]);
const published = new URL(process.argv[3]);
assert.notEqual(local.origin, published.origin, "Use independently served Studio instances");
const indexDigest = process.env.PAGES_INDEX_SHA256;
if (process.env.GITHUB_ACTIONS) assert.match(indexDigest ?? "", /^[a-f0-9]{64}$/);
if (indexDigest) published.searchParams.set("release", indexDigest);

async function verifyDocument(response, side) {
  assert(response?.ok(), "Could not load " + response?.url());
  if (side === "pages" && indexDigest) {
    const digest = createHash("sha256").update(await response.body()).digest("hex");
    assert.equal(digest, indexDigest, "Pages served a different build");
  }
}

async function selectTheme(page, url, theme, side) {
  const custom = theme === "0009";
  const start = new URL(url);
  start.hash = custom ? "templates/searchable-table" : "themes/" + theme;
  const response = await page.goto(start.href, { waitUntil: "domcontentloaded" });
  await verifyDocument(response, side);
  if (custom) {
    await page.getByRole("heading", { name: "Searchable table", exact: true }).waitFor();
    await page.getByRole("button", { name: /^Themes ·/ }).click();
    await page.getByLabel("Theme JSON file").setInputFiles(draft);
    await page.getByRole("button", { name: "Use 0009", exact: true }).click();
    await page.keyboard.press("Escape");
  } else {
    await page.getByRole("button", { name: "Save preferences", exact: true }).waitFor();
  }
  await page.waitForFunction(name => {
    const library = JSON.parse(localStorage.getItem("visionui:themes"));
    const active = library?.themes.find(item => item.id === library.activeId);
    return name === "0009" ? active?.name === name : active?.id === "astryx:" + name;
  }, theme);
  start.hash = "templates/searchable-table";
  await page.goto(start.href, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "Searchable table", exact: true }).waitFor();
}

async function waitForLabelFont(page, label) {
  const family = await label.evaluate(el => getComputedStyle(el).fontFamily.split(",")[0].trim());
  await page.waitForFunction(family => [...document.fonts].some(face =>
    face.family.replace(/^["']|["']$/g, "") === family.replace(/^["']|["']$/g, "")), family, { timeout: 60000 });
  await label.evaluate(async (el, family) => {
    const style = getComputedStyle(el);
    const faces = await document.fonts.load(style.fontWeight + " " + style.fontSize + " " + family, el.textContent.trim() || el.getAttribute("aria-label") || "Connect AI");
    if (!faces.length || faces.some(face => face.status !== "loaded")) throw Error("Missing tab font " + family);
    await document.fonts.ready;
  }, family);
}

function measure(bar) {
  const rect = bar.getBoundingClientRect();
  return {
    width: rect.width, height: rect.height,
    tabs: [...bar.querySelectorAll('[role="tab"]')].map(el => {
      const box = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        name: el.textContent.trim(), selected: el.getAttribute("aria-selected"),
        x: box.x - rect.x, y: box.y - rect.y, width: box.width, height: box.height,
        font: s.fontFamily, fontSize: s.fontSize, unit: parseFloat(s.getPropertyValue("--ds-spacing")),
        padding: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(parseFloat),
        fits: el.scrollWidth <= el.clientWidth && box.left >= 0 && box.right <= innerWidth,
      };
    }),
  };
}

async function capture(theme, side, url) {
  // Start each site with the same empty Chromium font and raster caches.
  const browser = await chromium.launch(launchOptions);
  const page = await browser.newPage({ viewport: { width: widths[0], height: 900 }, reducedMotion: "reduce", deviceScaleFactor: 1 });
  const cases = new Map();
  try {
    await selectTheme(page, url, theme, side);
    for (const mode of modes) {
      await page.setViewportSize({ width: widths[0], height: 900 });
      const dark = await page.locator("html").evaluate(el => el.classList.contains("dark"));
      if (dark !== (mode === "dark")) await page.getByRole("button", { name: dark ? "Light" : "Dark", exact: true }).click();
      await page.waitForFunction(dark => document.documentElement.classList.contains("dark") === dark, mode === "dark");
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        const connect = page.getByRole("button", { name: "Connect AI" });
        // Lay out the first dialog with the saved theme's actual typeface already loaded.
        await waitForLabelFont(page, connect);
        await connect.click();
        const dialog = page.getByRole("dialog");
        const bar = dialog.getByRole("tablist");
        await bar.getByRole("tab").first().waitFor();
        await dialog.evaluate(async el => {
          const finite = el.getAnimations({ subtree: true }).filter(a => Number.isFinite(a.effect?.getComputedTiming().endTime));
          await Promise.all(finite.map(a => a.finished));
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
        });
        for (const name of tabs) {
          const key = [theme, mode, width, name.replace(" ", "-")].join("_");
          const button = bar.getByRole("tab", { name, exact: true });
          await button.click();
          await Promise.all(tabs.map(tab => waitForLabelFont(page, bar.getByRole("tab", { name: tab, exact: true }))));
          await page.mouse.move(0, 0);
          await page.evaluate(async () => {
            const finite = document.getAnimations().filter(a => Number.isFinite(a.effect?.getComputedTiming().endTime));
            await Promise.all(finite.map(a => a.finished));
            await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
          });
          const png = await bar.screenshot({ path: join(out, side, key + ".png"), animations: "disabled" });
          const geometry = await bar.evaluate(measure);
          assert.equal(geometry.height, theme === "0009" ? 38 : 44, key + " bar height");
          assert.equal(geometry.tabs.length, tabs.length);
          assert.deepEqual(geometry.tabs.filter(t => t.selected === "true").map(t => t.name), [name]);
          for (const tab of geometry.tabs) {
            assert(tab.fits && tab.y === geometry.tabs[0].y, key + " clipped or wrapped tab");
            assert.deepEqual(tab.padding, Array(4).fill(2 * tab.unit), key + " insets");
          }
          cases.set(key, { geometry, image: await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true }) });
        }
        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "hidden" });
      }
    }
    return cases;
  } finally {
    await browser.close();
  }
}

await Promise.all(["local", "pages"].map(side => mkdir(join(out, side), { recursive: true })));
const launchOptions = {
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--disable-gpu", "--disable-gpu-compositing", "--disable-partial-raster", "--num-raster-threads=1",
    "--disable-skia-runtime-opts", "--run-all-compositor-stages-before-draw", "--disable-threaded-scrolling", "--disable-threaded-animation"],
};
const browser = await chromium.launch(launchOptions);
const report = { commit: process.env.GITHUB_SHA, indexDigest, local: local.href, published: published.href, browser: browser.version(), results: [] };
try {
  await checkPublishParity(browser, { local, published, output: join(out, "publish"), verifyDocument, waitForLabelFont, sharp });
  await checkPresetCards(browser, { themes, local, published, output: join(out, "preset-card"), selectTheme,
    verifyDocument, waitForLabelFont, sharp, indexDigest });
  for (const theme of themes) {
    console.log("Comparing", theme);
    const studio = await capture(theme, "local", local);
    const online = await capture(theme, "pages", published);
    for (const [key, a] of studio) {
      const b = online.get(key);
      const dimensionsMatch = isDeepStrictEqual(a.image.info, b.image.info);
      const diff = dimensionsMatch ? compareRgb(a.image.data, b.image.data, a.image.info.width) : null;
      report.results.push({ key, dimensionsMatch, localGeometry: a.geometry, pagesGeometry: b.geometry,
        geometryMatches: isDeepStrictEqual(a.geometry, b.geometry), diff });
    }
  }
  assert.equal(report.results.length, 112, "Expected seven themes × two modes × two viewports × four tabs");
  const failures = report.results.filter(row => !row.geometryMatches || row.diff?.pixels !== 0);
  assert.deepEqual(failures.map(row => row.key), [], "See report.json and PNG pairs for differences");
  console.log("All 28 configurations and 112 tab pairs passed with exact geometry and zero differing RGB pixels.");
} finally {
  await writeFile(join(out, "report.json"), JSON.stringify(report, null, 2));
  await browser.close();
}
