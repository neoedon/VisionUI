import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { compareRgb } from "./standalone-parity.mjs";

// Measure from the card's inner border edge to the actual layout boxes. This
// includes space introduced by wrappers, not just the grid's declared padding.
function measureCard(card) {
  const grid = card.querySelector('[data-slot="card-content"]') ?? card.firstElementChild.firstElementChild;
  const boxes = [...grid.children].map(el => el.getBoundingClientRect()).filter(b => b.width && b.height);
  const b = card.getBoundingClientRect(), s = getComputedStyle(card);
  return {
    edges: [b.left, b.right],
    insets: [
      Math.min(...boxes.map(r => r.top)) - b.top - parseFloat(s.borderTopWidth),
      b.right - parseFloat(s.borderRightWidth) - Math.max(...boxes.map(r => r.right)),
      b.bottom - parseFloat(s.borderBottomWidth) - Math.max(...boxes.map(r => r.bottom)),
      Math.min(...boxes.map(r => r.left)) - b.left - parseFloat(s.borderLeftWidth),
    ],
  };
}

async function activeTheme(page) {
  return page.evaluate(() => {
    const { activeId, themes } = JSON.parse(localStorage.getItem("visionui:themes"));
    const { name, config } = themes.find(t => t.id === activeId);
    return { id: activeId, name, mode: config.mode };
  });
}

async function captureState(page, locators, file, sharp) {
  const boxes = [];
  for (const locator of locators) {
    await locator.evaluate(async el => {
      await Promise.all(el.getAnimations({ subtree: true }).filter(a =>
        Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a => a.finished));
      await document.fonts.ready;
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    });
    boxes.push(await locator.boundingBox());
  }
  const viewport = page.viewportSize();
  for (const box of boxes) {
    assert(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width && box.y + box.height <= viewport.height,
      "Card or menu outside viewport: " + JSON.stringify(box));
  }
  // Include the focus outline and the space between the card and portal.
  const x = Math.max(0, Math.floor(Math.min(...boxes.map(b => b.x))) - 4);
  const y = Math.max(0, Math.floor(Math.min(...boxes.map(b => b.y))) - 4);
  const right = Math.min(viewport.width, Math.ceil(Math.max(...boxes.map(b => b.x + b.width))) + 4);
  const bottom = Math.min(viewport.height, Math.ceil(Math.max(...boxes.map(b => b.y + b.height))) + 4);
  const clip = { x, y, width: right - x, height: bottom - y };
  const png = await page.screenshot({ path: file, clip, animations: "disabled" });
  return { clip, image: await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true }) };
}

async function focusAlternative(page, list, original) {
  const options = list.getByRole("option");
  const last = options.last();
  const end = (await last.innerText()).trim() !== original;
  const target = end ? last : options.first();
  await page.keyboard.press(end ? "End" : "Home");
  await page.waitForFunction(el => {
    const option = el.getBoundingClientRect();
    const list = el.closest('[role="listbox"]').getBoundingClientRect();
    return document.activeElement === el && option.top >= list.top && option.bottom <= list.bottom;
  }, await target.elementHandle());
  const name = (await target.innerText()).trim();
  assert.notEqual(name, original);
  return name;
}

async function exercise(page, theme, mode, dir, key, { waitForLabelFont, sharp }) {
  const dark = mode === "dark";
  if (await page.locator("html").evaluate(el => el.classList.contains("dark")) !== dark) {
    await page.getByRole("button", { name: dark ? "Dark" : "Light", exact: true }).click();
  }
  await page.waitForFunction(dark => document.documentElement.classList.contains("dark") === dark, dark);
  if (page.viewportSize().width < 1024 && !(await page.locator("#studio-controls").isVisible())) {
    await page.getByRole("button", { name: "Global settings", exact: true, expanded: false }).click();
  }
  const panel = page.locator("#studio-controls");
  const control = page.getByLabel("Theme preset", { exact: true });
  const card = panel.locator('[data-slot="card"]').filter({ has: control });
  const color = panel.locator('[data-section="Color"] [data-slot="card"]');
  const trigger = card.getByLabel("Theme preset", { exact: true });
  await waitForLabelFont(page, card.locator("label"));
  await waitForLabelFont(page, trigger);
  await page.getByRole("heading", { name: "Alignment lab", exact: true }).click();
  await page.mouse.move(0, 0);
  const original = await activeTheme(page);
  if (theme === "0009") assert.equal(original.name, theme);
  else assert.equal(original.id, "astryx:" + theme);
  assert.equal(original.mode, mode);
  assert.equal((await trigger.innerText()).trim(), original.name);

  const presetCard = await card.evaluate(measureCard), colorCard = await color.evaluate(measureCard);
  assert.deepEqual(presetCard, colorCard, key + " edges and four content insets");
  assert(presetCard.insets.every(v => v >= 2 && v === presetCard.insets[0]), key + " uniform content insets");

  const states = {};
  const save = async (state, locators) => {
    states[state] = await captureState(page, locators, join(dir, key + "-" + state + ".png"), sharp);
  };
  await save("closed", [card]);
  await trigger.click();
  const list = page.getByRole("listbox");
  await list.waitFor();
  assert.equal(await trigger.getAttribute("aria-expanded"), "true");
  assert((await list.getByRole("option").count()) >= 6);
  const alternative = await focusAlternative(page, list, original.name);
  await page.mouse.move(0, 0);
  await save("expanded", [card, list]);
  await page.keyboard.press("Escape");
  await list.waitFor({ state: "hidden" });
  assert.equal(await trigger.getAttribute("aria-expanded"), "false");
  assert(await trigger.evaluate(el => el === document.activeElement && el.matches(":focus-visible")), key + " Escape focus");
  assert.deepEqual(await activeTheme(page), original);
  assert.equal((await trigger.innerText()).trim(), original.name);
  await save("escape", [card]);
  await page.keyboard.press("ArrowDown");
  await list.waitFor();
  assert.equal(await focusAlternative(page, list, original.name), alternative);
  await page.keyboard.press("Enter");
  await list.waitFor({ state: "hidden" });
  await trigger.getByText(alternative, { exact: true }).waitFor();
  const selected = await activeTheme(page);
  assert.equal(selected.name, alternative);
  assert.notEqual(selected.id, original.id);
  // Restore the original through the picker so the next width and mode start
  // with the same saved theme, in the same fully loaded Studio session.
  await trigger.click();
  await list.getByRole("option", { name: original.name, exact: true }).click();
  await trigger.getByText(original.name, { exact: true }).waitFor();
  assert.equal((await activeTheme(page)).id, original.id);
  return { geometry: { presetCard, colorCard }, original, selected, states };
}

export async function checkPresetCards(browser, options) {
  const { themes, local, published, output, selectTheme, indexDigest } = options;
  const report = { commit: process.env.GITHUB_SHA, indexDigest, published: published.href, results: [] };
  try {
    for (const theme of themes) {
      console.log("Comparing Theme preset card:", theme);
      const references = new Map();
      for (const [side, url] of [["local", local], ["pages", published]]) {
        const dir = join(output, side);
        await mkdir(dir, { recursive: true });
        const page = await browser.newPage({ viewport: { width: 1337, height: 940 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
        page.setDefaultTimeout(30000);
        let key = theme;
        try {
          await selectTheme(page, url, theme, side);
          const start = new URL(url);
          start.hash = "overview/alignment-lab";
          await page.goto(start.href, { waitUntil: "domcontentloaded" });
          await page.getByRole("heading", { name: "Alignment lab", exact: true }).waitFor();
          for (const mode of ["light", "dark"]) {
            for (const width of [1337, 390]) {
              key = [theme, mode, width].join("-");
              await page.setViewportSize({ width, height: width === 390 ? 844 : 940 });
              const observed = await exercise(page, theme, mode, dir, key, options);
              if (side === "local") {
                references.set(key, observed);
                continue;
              }
              const reference = references.get(key);
              assert.deepEqual(observed.geometry, reference.geometry, key);
              // Each import of 0009 receives its own local storage ID.
              assert.equal(observed.original.name, reference.original.name, key);
              assert.equal(observed.original.mode, reference.original.mode, key);
              assert.deepEqual(observed.selected, reference.selected, key);
              const states = {};
              for (const [state, { clip, image }] of Object.entries(observed.states)) {
                const expected = reference.states[state];
                const dimensionsMatch = isDeepStrictEqual(clip, expected.clip) && isDeepStrictEqual(image.info, expected.image.info);
                states[state] = { clip, dimensionsMatch, diff: dimensionsMatch ? compareRgb(expected.image.data, image.data, image.info.width) : null };
              }
              report.results.push({ key, geometry: observed.geometry, original: observed.original, selected: observed.selected, states });
            }
          }
        } catch (error) {
          report.failure = { key, side, message: error.message };
          throw error;
        } finally {
          await page.close();
        }
      }
    }
    assert.equal(new Set(report.results.map(row => row.key)).size, 28);
    const comparisons = report.results.flatMap(row => Object.entries(row.states).map(([state, result]) => ({
      key: row.key + "-" + state, pixels: result.diff?.pixels,
    })));
    assert.equal(comparisons.length, 84);
    assert.deepEqual(comparisons.filter(r => r.pixels !== 0), [], "Theme preset card pixel differences");
    console.log("Theme preset and Color cards: 28 configurations, 84 exact screenshot pairs and 56 keyboard selections.");
  } finally {
    await writeFile(join(output, "report.json"), JSON.stringify(report, null, 2));
  }
}
