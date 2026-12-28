// Smoke-test the real download and install endpoints against a running local Studio.
// Read archives as data. Do not execute a downloaded project in this test.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { strFromU8, unzipSync } from "fflate";

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
const page = await browser.newPage({ viewport: { width: 1520, height: 980 } });
const origin = process.env.STUDIO_ORIGIN || "http://127.0.0.1:3000";
const role = (role, name) => page.getByRole(role, { name, exact: true });
const button = name => role("button", name);
const errors = [];
page.on("pageerror", error => errors.push(error.message));
page.setDefaultTimeout(15000);

async function download(name) {
  const pending = page.waitForEvent("download");
  await button(name).click();
  return readFileSync(await (await pending).path());
}

try {
  await page.goto(origin + "/#themes/gothic", { waitUntil: "domcontentloaded" });
  await button("Save preferences").waitFor({ timeout: 30000 });
  for (const name of ["Stone", "Y2K", "Matcha", "Butter", "Neutral", "Gothic"]) {
    const id = name.toLowerCase();
    await role("combobox", "Theme preset").click();
    await role("option", name).click();
    await page.waitForURL("**/#themes/" + id);
    if (name === "Gothic") await role("tab", "Pill buttons").click();
    await button("Export").click();
    const files = unzipSync(await download("Download standalone ZIP"));
    const source = path => strFromU8(files[path]);
    const theme = JSON.parse(source("theme.json"));
    assert.equal(theme.preset, "astryx:" + id);
    assert(!theme.id && !theme.published && !theme.themes);
    const snapshot = JSON.parse(source("src/lib/visionui-components.json"));
    assert.equal(snapshot.preset, theme.preset);
    assert.equal(snapshot.buttonShape, theme.config.buttonShape);
    if (name === "Gothic") assert.equal(snapshot.buttonShape, "pill");
    assert.deepEqual(snapshot.componentSettings, theme.componentSettings);
    assert.equal(JSON.parse(source("src/app/display.json")).mode, theme.config.mode);
    const preview = JSON.parse(source("src/app/preview/data.json"));
    assert.deepEqual(preview.config, theme.config);
    assert.equal(preview.brandName, theme.brandName);
    assert.equal(preview.mark, theme.logos?.mark ?? null);
    assert.match(source("src/app/layout.tsx"), /href="\/visionui-theme\.css"/);
    assert.match(source("public/visionui-theme.css"), /\.dark\s*\{/);
    assert.match(source("src/app/page.tsx"), /href="\/preview"/);
    assert.match(source("src/app/preview/page.tsx"), /componentSamples/);
    assert(!files["src/design-system/theme-library.ts"] && !files["src/components/studio/studio.tsx"]);
    for (const part of ["component-samples", "preview-background", "template-examples", "workflow-templates",
      "customer-support", "recording-workspace", "page-samples", "data-workspace", "reports", "inbox", "chat", "scheduling"]) {
      const file = "src/components/studio/" + part + ".tsx";
      assert.equal(source(file), readFileSync(file, "utf8"), file);
    }
    assert.equal(source("src/app/weekly-report.tsx"), readFileSync("src/components/studio/weekly-report.tsx", "utf8"));
    for (const path of Object.keys(files)) {
      if (path.startsWith("src/components/ui/")) assert.equal(source(path), readFileSync(path, "utf8"), path);
    }
    const config = Buffer.from(JSON.stringify(theme.config)).toString("base64url");
    const query = new URLSearchParams({ p: theme.preset });
    const registry = await fetch(origin + "/r/" + config + ".json?" + query);
    assert.equal(registry.status, 200);
    const item = await registry.json();
    assert.deepEqual(JSON.parse(item.files.find(f => f.path === "lib/visionui-components.json").content), snapshot);
    const skill = await fetch(origin + "/skill/" + config + ".md?" + query);
    assert((await skill.text()).includes(theme.preset));
    await role("tab", "JSON").click();
    assert.deepEqual(JSON.parse(await download("Components JSON")), snapshot);
    await page.keyboard.press("Escape");
  }
  for (const p of ["constructor", "astryx:absent", "astryx:gothic&p=astryx:stone"]) {
    assert.equal((await fetch(origin + "/r/visionui.json?p=" + p)).status, 400);
  }

  // A saved pill preference must not turn the five palette panels into pills.
  await page.goto(origin + "/#brand/general");
  const tiles = page.locator("button").filter({ hasText: "Primary action" }).filter({ hasText: "Accent" }).locator("..").locator("button");
  for (const width of [1280, 360, 320]) {
    await page.setViewportSize({ width, height: 980 });
    await tiles.first().waitFor();
    assert.equal(await tiles.count(), 5);
    for (const tile of await tiles.all()) {
      const metrics = await tile.evaluate(node => {
        const fill = node.firstElementChild;
        const radius = el => parseFloat(getComputedStyle(el).borderTopLeftRadius);
        const inset = fill.getBoundingClientRect().left - node.getBoundingClientRect().left;
        return { outer: radius(node), inner: radius(fill), inset,
          clipped: [...fill.querySelectorAll("span")].some(el => el.scrollWidth > el.clientWidth + 1) };
      });
      assert.equal(metrics.inner, Math.max(0, metrics.outer - metrics.inset));
      assert.equal(metrics.clipped, false);
      assert(metrics.inner <= metrics.inset, "Gothic swatch inherited a button pill");
    }
  }
  assert.deepEqual(errors, []);
  console.log("Six standalone ZIPs, registry snapshots, skills, invalid keys and Gothic palette geometry passed.");
} finally {
  await browser.close();
}
