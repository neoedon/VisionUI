// Run against the real Studio and an unpacked, running ZIP. The capture fixture
// positions the preview frames only. No Studio stylesheet or component is
// injected into the exported app.
import savedDraft from "./fixtures/themes/0009.json" with { type: "json" };
import { compareRgb, identical, needsCompositorReview } from "./standalone-parity.mjs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "playwright";
import { createRequire, registerHooks } from "node:module";
import { writeFileSync, mkdirSync, appendFileSync } from "node:fs";
import assert from "node:assert/strict";
import "../scripts/resolve-src.mts";
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const { componentNames } = await import("../src/design-system/component-docs.ts");
const hook = registerHooks({
  load(url, context, next) {
    return next(url, url.endsWith(".json") ? { ...context, importAttributes: { type: "json" } } : context);
  },
});
const { templates } = await import("../src/design-system/template-catalog.ts");
hook.deregister();
const { themePresets } = await import("../src/design-system/theme-presets.ts");
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const id = process.argv[2];
const { fontByName } = await import("../src/design-system/config.ts");
const custom = id === savedDraft.name;
const preset = custom ? savedDraft : themePresets.find((t) => slug(t.name) === id);
assert(preset);
const origin = process.env.STUDIO_ORIGIN || "http://127.0.0.1:3000";
const kit = process.env.KIT_ORIGIN || "http://127.0.0.1:3461";
const out = (process.env.AUDIT_DIR || "output/playwright/parity/results") + "/" + id;
mkdirSync(out, { recursive: true });
const log = out + "/results" + (process.env.SHARD || "") + ".jsonl";
writeFileSync(log, "");
const small = !!process.env.NARROW;
const viewport = { width: small ? 360 : 1520, height: 960 };
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: [
    ...(process.env.SOFTWARE ? ["--disable-gpu", "--disable-gpu-compositing"] : []),
    // Use the same deterministic raster settings for both software-rendered viewport sizes.
    ...(small || process.env.SOFTWARE ? ["--disable-partial-raster", "--num-raster-threads=1", "--disable-skia-runtime-opts",
      "--run-all-compositor-stages-before-draw", "--disable-threaded-scrolling", "--disable-threaded-animation"] : []),
  ],
});
const errors = [];
const pageErrors = [];
const context = await browser.newContext({
  viewport: { width: 1520, height: 960 },
  reducedMotion: "reduce",
  storageState: process.env.STUDIO_TEST_STATE,
  timezoneId: "Asia/Shanghai",
  locale: "en-US",
});
await context.clock.install({ time: new Date("2026-12-27T09:00:00Z") });
const routes = [...templates.map((t) => ["templates", t.name]), ...componentNames.map((name) => ["components", name])];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(studio) {
  const page = await context.newPage();
  page.setDefaultTimeout(60000);
  page.on("pageerror", (e) => {
    console.error(e.message.slice(0, 180));
    pageErrors.push([page.url(), e.message.slice(0, 180)]);
  });
  await page.goto(studio ? origin + (custom ? "/#components/button" : "/#themes/" + id) : kit + "/preview", {
    waitUntil: "commit",
    timeout: 120000,
  });
  if (studio) {
    await page.getByRole("button", { name: custom ? "Themes · " + id : "Save preferences", exact: true }).waitFor();
    if (!custom) assert.equal(await page.getByRole("combobox", { name: "Theme preset", exact: true }).innerText(), preset.name);
  } else {
    await page.locator('a[href="#components/button"]').waitFor();
    await page.waitForFunction(() => document.title === "Previews · VisionUI");
    const links = await page.locator('a[href^="#"]').evaluateAll((els) => els.map((e) => e.hash.slice(1)));
    assert.deepEqual(links.sort(), routes.map(([kind, name]) => kind + "/" + slug(name)).sort());
  }
  // The preset name updates before the browser registers its stylesheet.
  // FontFaceSet.load returns an empty array in that interval, even on a warm cache.
  const families = [...new Set([preset.config.fontSans, preset.config.fontDisplay, preset.config.fontMono])].map(name => fontByName(name).css ?? name);
  await page.waitForFunction(names => names.every(name =>
    [...document.fonts].some(face => face.family.replace(/^["']|["']$/g, "") === name)
  ), families, { timeout: 60000 });
  await page.evaluate(async families => {
    for (const family of families) {
      const faces = await document.fonts.load('400 16px "' + family + '"', "VisionUI");
      if (!faces.length || faces.some(face => face.status !== "loaded")) throw Error("Missing web font: " + family);
    }
    await document.fonts.ready;
  }, families);
  if (small) await page.setViewportSize(viewport);
  await page.mouse.move(0, 0);
  const cdp = await page.context().newCDPSession(page);
  // Give the fixed capture frame its own paint layer in both shells.
  // Its descendants keep their original geometry and visual styles.
  await page.addStyleTag({
    content: `
  nextjs-portal {display:none!important}
  [data-audit-frame] {position:fixed!important;left:0!important;top:0!important;transform:translateZ(0)!important;z-index:2147483645!important;margin:0!important;padding:0!important;overflow:visible!important;}
  [data-audit-frame="samples"] > :not([data-audit-keep]) {display:none!important}
  [data-audit-frame="samples"] [data-audit-keep]:not([data-audit-card]) {display:contents!important}
  [data-audit-frame="samples"] [data-audit-keep]:not([data-audit-card]) > :not([data-audit-keep]) {display:none!important}
  [data-audit-frame="samples"] {display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:12px!important;}
  [data-audit-frame] *,[data-audit-frame] *::before,[data-audit-frame] *::after {animation-play-state:paused!important;transition:none!important;caret-color:transparent!important}
 `,
  });
  return { page, cdp, studio };
}
async function load({ page, studio }, path, name, box, paused) {
  await page.bringToFront();
  return page.evaluate(
    async ({ path, name, studio, box, viewport, paused }) => {
      location.hash = path;
      const frame = () => paused ? Promise.resolve() : new Promise((r) => requestAnimationFrame(r));
      const samples = path.startsWith("components/");
      const workspace = /^templates\/(customer-support|recording-workspace)$/.test(path);
      const selector = !studio
        ? "[data-preview-stage]"
        : workspace
          ? "main [data-preview-scroll]"
          : samples
            ? "main [data-topic=usage] [data-preview-background]"
            : "main section:is(#pages,#templates)>div:last-child";
      for (let i = 0; i < 180; i++) {
        await frame();
        if (
          (studio ? document.title.includes(" · " + name + " — ") : document.title === name + " · VisionUI") &&
          document.querySelector(selector)
        )
          break;
        if (i === 179) throw Error("Not mounted " + document.title + " " + path);
      }
      const target = document.querySelector(selector);
      const stage = studio && samples ? target.closest('[class~="@container/stage"]') : target;
      if (!stage) throw Error("Missing stage " + path);
      if (path === "components/code-block") {
        const deadline = performance.now() + 30000;
        while (!stage.querySelector("[data-audit-card] code span, [data-slot=code-block] code span")) {
          if (performance.now() > deadline) throw Error("Syntax highlighting did not mount");
          await frame();
        }
      }
      if (path === "components/rich-text-editor") {
        // The visual editing example loads its editor asynchronously.
        const deadline = performance.now() + 30000;
        while (!stage.textContent.includes("Select a few words to format them.")) {
          if (performance.now() > deadline) throw Error("Visual editor did not mount");
          await frame();
        }
      }
      const original = stage.getBoundingClientRect();
      // The editor canvas can have a desktop minimum even on a phone.
      const expected = box || { width: Math.min(original.width, viewport.width), height: original.height };
      const cards = samples
        ? [...stage.querySelectorAll("[data-preview-background]")].map((e) => e.parentElement.parentElement)
        : [];
      if (samples && cards.length === 0) throw Error("No previews");
      // Isolate the frame from editor controls that would otherwise show through
      // transparent gutters. Use each app's own computed document canvas.
      stage.style.backgroundColor = getComputedStyle(document.body).backgroundColor;
      stage.dataset.auditFrame = samples ? "samples" : "template";
      stage.style.setProperty("width", expected.width + "px", "important");
      stage.style.setProperty("right", "auto", "important");
      if (workspace) stage.style.setProperty("height", expected.height + "px", "important");
      if (viewport.width === 360) {
        // Paint the same live stage above each shell's scrolling and clipping
        // ancestors. Preserve its author styles across the UA popover defaults.
        const style = getComputedStyle(stage);
        const shellProperties = ["display", "border", "color", "background", "box-sizing", "max-width", "max-height"];
        const values = shellProperties.map(key => style.getPropertyValue(key));
        stage.popover = "manual";
        stage.showPopover();
        shellProperties.forEach((key, index) => stage.style.setProperty(key, values[index], "important"));
        stage.style.setProperty("bottom", "auto", "important");
        if (!workspace) stage.style.setProperty("height", "auto", "important");
        stage.style.setProperty("contain", "paint", "important");
      }
      for (const card of cards) {
        card.dataset.auditCard = "";
        for (let e = card; e && e !== stage; e = e.parentElement) e.dataset.auditKeep = "";
      }
      await frame();
      await document.fonts.ready;
      await Promise.all([...stage.querySelectorAll("img")].map((img) => img.decode().catch(() => {})));
      await frame();
      // Settle finite entrance animations and synchronize continuously animated examples.
      for (const a of stage.getAnimations({ subtree: true })) {
        if (a.effect?.getComputedTiming().endTime === Infinity) {
          a.pause();
          a.currentTime = 0;
        } else if (a.playbackRate !== 0) a.finish();
      }
      return { width: expected.width, height: expected.height, count: cards.length || 1 };
    },
    { path, name, studio, box, viewport, paused },
  );
}
async function read({ page }) {
  return page.evaluate(() => {
    const frame = document.querySelector("[data-audit-frame]");
    let nodes = Array.from(frame.querySelectorAll("[data-audit-card]"));
    if (!nodes.length) nodes = [frame];
    const bounds = frame.getBoundingClientRect();
    const visible = nodes.map((n) => {
      const rect = n.getBoundingClientRect();
      return [rect.x, rect.y, rect.width, rect.height];
    });
    if (frame.matches("[data-audit-frame=template]") && frame.querySelector(":scope > div > [data-slot=app-layout]"))
      nodes = [frame.firstElementChild];
    const data = [];
    for (const node of nodes) {
      for (const e of node.querySelectorAll("*")) {
        if (!e.getClientRects().length || (e instanceof SVGElement && !(e instanceof SVGSVGElement))) continue;
        const s = getComputedStyle(e),
          r = e.getBoundingClientRect();
        if (r.width < 1 || r.height < 1 || s.visibility === "hidden") continue;
        data.push(
          [
            e.dataset.slot || e.getAttribute("role") || e.tagName,
            r.x,
            r.y,
            r.width,
            r.height,
            s.fontFamily,
            s.fontSize,
            s.fontWeight,
            s.lineHeight,
            s.letterSpacing,
            s.padding,
            s.gap,
            s.borderRadius,
            s.border,
            s.color,
            s.backgroundColor,
            s.boxShadow,
            s.opacity,
          ].join("|"),
        );
      }
    }
    return {
      mode: document.documentElement.classList.contains("dark") ? "dark" : "light",
      width: Math.floor(bounds.width),
      // A fractional row beyond the frame can contain the editor behind it.
      height: Math.floor(bounds.height),
      visible,
      data,
      content: nodes
        .map((e) => e.innerText)
        .join(" ")
        .slice(0, 160),
    };
  });
}
async function capture({ page, cdp }, width, height) {
  if (small) {
    // A clip extending beyond an emulated viewport can reset it to Chrome's
    // minimum window width. Capture the actual viewport and stitch whole rows.
    const bands = [];
    const stage = page.locator("[data-audit-frame]");
    try {
      for (let top = 0; top < height; top += viewport.height) {
        const bounds = await stage.evaluate((element, offset) => {
          element.style.setProperty("translate", "0 " + -offset + "px", "important");
          const rect = element.getBoundingClientRect();
          return [innerWidth, innerHeight, rect.x, rect.y, devicePixelRatio];
        }, top);
        assert.deepEqual(bounds, [viewport.width, viewport.height, 0, top ? -top : 0, 1], "Narrow capture viewport or origin changed");
        const screen = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: false });
        const image = sharp(Buffer.from(screen.data, "base64"));
        const dimensions = await image.metadata();
        // Headless Chrome can allocate a wider backing surface (500px on
        // macOS). The emulated layout and the extracted 1x viewport stay fixed.
        assert(dimensions.width >= viewport.width && dimensions.height >= viewport.height);
        assert.deepEqual(await page.evaluate(() => [innerWidth, innerHeight]), [viewport.width, viewport.height]);
        bands.push(await image.extract({ left: 0, top: 0, width, height: Math.min(viewport.height, height - top) })
          .removeAlpha().raw().toBuffer());
      }
    } finally {
      await stage.evaluate(element => element.style.removeProperty("translate"));
    }
    return sharp(Buffer.concat(bands), { raw: { width, height, channels: 3 } }).png().toBuffer();
  }
  const source = await cdp.send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    fromSurface: true,
    optimizeForSpeed: true,
    clip: { x: 0, y: 0, width, height, scale: 1 },
  });
  return Buffer.from(source.data, "base64");
}
async function compare(left, right) {
  const [a, b] = await Promise.all([left, right].map(buf => sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
  assert.deepEqual(a.info, b.info);
  return compareRgb(a.data, b.data, a.info.width);
}
async function checkPrimaryButton(studio) {
  const home = await context.newPage();
  try {
    await home.setViewportSize(viewport);
    await home.goto(custom ? kit + "/preview#components/button" : kit, { waitUntil: "commit" });
    const targets = [studio, home].map(page => page.getByRole("button", { name: custom ? "Save changes" : "Save preferences", exact: true }).first());
    for (const target of targets) {
      await target.waitFor();
      await target.page().evaluate(() => document.fonts.ready);
      await target.page().mouse.move(0, 0);
    }
    for (const state of ["default", "hover", "pressed", "focus"]) {
      for (const target of targets) {
        const page = target.page();
        if (state === "hover") await target.hover();
        if (state === "pressed") await page.mouse.down();
        if (state === "focus") {
          await page.mouse.move(0, 0);
          await page.mouse.up();
          if (custom) {
            await target.focus();
            await page.keyboard.press("Shift+Tab");
          } else await page.getByRole("switch").focus();
          await page.keyboard.press("Tab");
          assert(await target.evaluate(el => el.matches(":focus-visible")));
        }
      }
      const [left, right] = await Promise.all(targets.map(target => target.evaluate(async el => {
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
        await Promise.allSettled(el.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished));
        const style = getComputedStyle(el);
        return Object.fromEntries(["color", "backgroundColor", "border", "borderRadius", "padding", "height",
          "gap", "fontFamily", "fontSize", "lineHeight", "outline", "boxShadow", "transform"].map(k => [k, style[k]]));
      })));
      assert.deepEqual(right, left, "Primary Button " + state);
    }
  } finally {
    await home.close();
  }
}
const pages = [];
const reports = [];
try {
  const studio = await open(true);
  const local = await open(false);
  if (process.env.STUDIO_TEST_STATE) {
    const themeCss = await context.request.get(kit + "/visionui-theme.css");
    assert(themeCss.ok());
    assert.equal(await themeCss.text(), await studio.page.locator("#ds-theme").textContent());
    await checkPrimaryButton(studio.page);
    const foundationValues = page => page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return Object.fromEntries(["--ds-font-scale", "--ds-spacing", "--ds-radius-md"]
        .map(key => [key, parseFloat(style.getPropertyValue(key))]));
    });
    assert.deepEqual(await foundationValues(local.page), await foundationValues(studio.page));
  }
  pages.push(studio, local);
  let n = 0;
  for (const [kind, name] of routes) {
    const path = kind + "/" + slug(name);
    if (process.env.SHARD && routes.findIndex(([, n]) => n === name) % 2 !== Number(process.env.SHARD) - 1) continue;
    if (process.env.FILTER && !new RegExp(process.env.FILTER, "i").test(path)) continue;
    // These examples deliver live messages on a timer. Mount both at the
    // same virtual time, then hold the initial state during both captures.
    const paused = ["Chat message", "Chat conversation", "Chat loader", "Agent progress", "Markdown"].includes(name);
    if (paused) {
      const now = await studio.page.evaluate(() => Date.now());
      await context.clock.pauseAt(new Date(now + 1000));
      await Promise.all(pages.map(({ page }) => page.evaluate(hash => { location.hash = hash; }, path)));
      await context.clock.runFor(160);
    }
    const box = await load(studio, path, name, undefined, paused);
    const matched = await load(local, path, name, box, paused);
    assert.equal(matched.count, box.count, path);
    let report;
    for (let trial = 0; trial < 2; trial++) {
      const [a, b] = await Promise.all(pages.map(read));
      assert(a.data.length > 0 && b.data.length > 0 && a.width > 0 && a.height > 0, path);
      assert.equal(a.mode, process.env.EXPECTED_MODE || preset.config.mode);
      assert.equal(a.mode, b.mode);
      const width = Math.max(a.width, b.width),
        height = Math.max(a.height, b.height);
      assert(width <= viewport.width, path + " exceeds viewport " + width);
      const left = await capture(studio, width, height);
      const right = await capture(local, width, height);
      const diff = await compare(left, right);
      const metrics = a.data.reduce(
        (n, row, i) => n + (row !== b.data[i] ? 1 : 0),
        Math.max(0, b.data.length - a.data.length),
      );
      const first = a.data.findIndex((row, i) => row !== b.data[i]);
      report = {
        path,
        count: box.count,
        mode: a.mode,
        width,
        height,
        metrics,
        nodes: a.data.length,
        geometry: a.width === b.width && a.height === b.height && JSON.stringify(a.visible) === JSON.stringify(b.visible),
        ...diff,
      };
      const review = needsCompositorReview(report, {
        theme: id, mode: process.env.EXPECTED_MODE, profile: process.env.PARITY_PROFILE, software: !!process.env.SOFTWARE,
      });
      if (identical(report) || review || trial) {
        if (
          diff.pixels > 0 ||
          metrics ||
          !report.geometry ||
          process.env.KEEP ||
          ["Button", "Badge", "Calendar", "Login card", "Customer support", "Dashboard"].includes(name)
        ) {
          const stem = out + "/" + slug(name);
          if (metrics || !report.geometry) writeFileSync(stem + ".json", JSON.stringify({ a, b, first }));
          await Promise.all(
            [left, right].map((buf, i) =>
              sharp(buf)
                .png()
                .toFile(stem + (i ? "-export.png" : "-studio.png")),
            ),
          );
        }
        if (review) report.compositorReview = "pending";
        break;
      }
      await wait(160);
    }
    if (paused) await context.clock.resume();
    reports.push(report);
    appendFileSync(log, JSON.stringify(report) + "\n");
    if (!identical(report) && report.compositorReview !== "pending") errors.push([path, report.pixels, report.metrics, report.geometry]);
    if (report.pixels > 0 || report.metrics || !report.geometry)
      console.log(path, report.pixels, report.metrics, report.geometry);
    if (++n % 20 === 0) console.log(id, n);
  }
  await browser.close();
  for (const report of reports.filter(row => row.compositorReview === "pending")) {
    const env = { ...process.env, FILTER: "^components/app-layout$", KEEP: "1", AUDIT_DIR: out + "/compositor-review" };
    delete env.SOFTWARE;
    delete env.SHARD;
    const child = spawn(process.execPath, [...process.execArgv, ...process.argv.slice(1)], { env, stdio: "inherit", timeout: 120000 });
    const [code] = await once(child, "exit");
    report.compositorReview = code === 0 ? "exact-match" : "failed";
    if (code !== 0) errors.push([report.path, "Default compositor failed"]);
    writeFileSync(log, reports.map(row => JSON.stringify(row) + "\n").join(""));
  }
  console.log(id, n, "routes", errors.slice(0, 5));
  assert(n > 0, "No routes compared");
  if (!process.env.FILTER && !process.env.SHARD) assert.equal(n, routes.length);
  writeFileSync(out + "/complete.json", JSON.stringify({ routes: n, viewport: viewport.width, mode: process.env.EXPECTED_MODE, pageErrors }));
  assert.equal(pageErrors.length, 0, "Browser runtime errors");
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
}
