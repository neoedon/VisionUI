// Live Studio audit. Findings are candidates for visual review, not WCAG certificates.
import { chromium } from "playwright";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import "../scripts/resolve-src.mts";
const { componentNames } = await import("../src/design-system/component-docs.ts");
const { themePresets } = await import("../src/design-system/theme-presets.ts");
const origin = process.env.STUDIO_ORIGIN || "http://127.0.0.1:3000";
const dir = process.env.AUDIT_DIR || "output/playwright/matrix";
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const widths = (process.env.WIDTHS || "1520,360").split(",").map(Number);
mkdirSync(dir, { recursive: true });

function measure(component) {
  const main = document.querySelector("main");
  const roots = component ? Array.from(main.querySelectorAll("[data-topic=usage],[data-topic^=example-]")) : [main];
  const findings = [],
    seen = new Set(),
    cache = new WeakMap();
  const round = (n) => Math.round(n * 100) / 100;
  const rgb = (s) => (/^rgba?\(/.test(s) ? s.match(/[\d.]+/g).map(Number) : null);
  const over = (fg, bg) => bg.map((v, i) => fg[i] * (fg[3] ?? 1) + v * (1 - (fg[3] ?? 1)));
  const lum = (c) =>
    c
      .map((n) => n / 255)
      .reduce(
        (a, n, i) => a + [0.2126, 0.7152, 0.0722][i] * (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4),
        0,
      );
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  function context(e) {
    if (cache.has(e)) return cache.get(e);
    const style = getComputedStyle(e),
      rect = e.getBoundingClientRect();
    const p = e.parentElement ? context(e.parentElement) : { bg: [255, 255, 255], opacity: 1 };
    const paint = rgb(style.backgroundColor),
      solid = paint && (paint[3] ?? 1) > 0;
    const bg = solid ? over(paint, p.bg) : p.bg;
    const textured = style.backgroundImage !== "none" || (!solid && p.textured);
    const opacity = p.opacity * Number(style.opacity);
    const v = {
      style,
      rect,
      bg,
      solid,
      opacity,
      textured,
      hidden: p.hidden || style.visibility !== "visible" || style.display === "none" || opacity === 0,
    };
    cache.set(e, v);
    return v;
  }
  let texts = 0,
    boxes = 0,
    icons = 0,
    colors = 0;
  const samples = {};
  const tag = (e) => e.dataset.slot || e.getAttribute("role") || e.tagName.toLowerCase();
  const tokens = (e) =>
    String(e.getAttribute("class") || "")
      .split(" ")
      .filter((x) => /^(?:rounded|text-|bg-|p[xytrbl]?-|h-|min-h-|truncate|overflow-|opacity-|size-)/.test(x))
      .join(" ");
  function issue(kind, e, box, title, detail) {
    const key = [kind, tag(e), tag(box), tokens(box), tokens(e), String(detail).slice(0, 22)].join("|");
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({
      kind,
      part: tag(e),
      owner: tag(box),
      text: title.slice(0, 36),
      detail,
      style: tokens(e),
      surface: tokens(box),
      topic: e.closest("[data-topic]")?.dataset.topic,
    });
  }
  function inspect(e, r, text, icon = false, input = false) {
    const a = context(e);
    if (
      a.hidden ||
      (!icon && a.style.color === "rgba(0, 0, 0, 0)") ||
      (a.rect.width <= 1 && (a.style.clip !== "auto" || a.style.clipPath !== "none")) ||
      r.width < 1 ||
      r.height < 1 ||
      e.closest(".sr-only,[hidden],[inert]")
    )
      return;
    if (icon) icons++;
    else texts++;
    let box = e;
    while (box && box !== main && !context(box).solid) box = box.parentElement;
    if (!box) return;
    const frame = context(box);
    const style = input && !e.value ? getComputedStyle(e, "::placeholder") : a.style;
    const fg = rgb(style.color);
    const inactive = e.closest(":disabled,[aria-disabled=true]");
    if (fg && fg[3] !== 0 && !icon && !inactive && !e.closest(".text-fg-disabled") && !a.textured && a.opacity > 0.95) {
      const actual = over(fg, a.bg);
      const contrast = ratio(actual, a.bg);
      const size = parseFloat(style.fontSize);
      const min = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
      colors++;
      if (["badge", "alert"].includes(tag(box)) || tag(e) === "field-message") {
        const key = (e.closest("[data-topic]")?.dataset.topic || tag(box)) + " / " + text.slice(0, 28);
        samples[key] = round(contrast);
      }
      if (contrast < min)
        issue("contrast", e, box, text, [
          round(contrast),
          actual.map(Math.round).join(","),
          a.bg.map(Math.round).join(","),
        ]);
    }
    if (box === main || input || !frame.solid || frame.rect.width <= 1) return;
    const s = frame.style,
      b = frame.rect;
    const edges = [r.left - b.left, b.right - r.right, r.top - b.top, b.bottom - r.bottom];
    // Native preview titles scroll past the device edge. Measure available space
    // at the ends of the document, not the current position of the scroll thumb.
    const scroll = e.closest("[data-preview-scroll]");
    if (scroll?.parentElement === box && scroll.scrollHeight > scroll.clientHeight) {
      edges[2] += scroll.scrollTop;
      edges[3] += scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop;
    }
    // Exclude offscreen items in virtualized and horizontally scrollable lists.
    const radius = Math.min(b.width / 2, b.height / 2, parseFloat(s.borderTopLeftRadius) || 0);
    if (edges.some((distance) => distance < Math.max(3, radius))) {
      for (let n = e; n && n !== box.parentElement; n = n.parentElement) {
        const { style, rect } = context(n);
        if (
          (["auto", "scroll"].includes(style.overflowX) &&
            n.scrollWidth > n.clientWidth &&
            (r.left < rect.left + 1 || r.right > rect.right - 1)) ||
          (["auto", "scroll"].includes(style.overflowY) &&
            n.scrollHeight > n.clientHeight &&
            (r.top < rect.top + 1 || r.bottom > rect.bottom - 2))
        )
          return;
      }
    }
    if (!icon && e === box && !s.transform.startsWith("matrix")) {
      const line = parseFloat(s.lineHeight);
      // Chrome rounds text ink to device pixels. Centered flex items align the actual line box.
      if (
        Number.isFinite(line) &&
        s.display.includes("flex") &&
        s.flexDirection === "row" &&
        s.alignItems === "center" &&
        s.paddingTop === s.paddingBottom &&
        Math.abs(edges[2] - edges[3]) <= 1
      ) {
        edges[2] = edges[3] = (b.height - line) / 2;
      } else if (Number.isFinite(line)) {
        const leading = (line - r.height) / 2;
        edges[2] -= leading;
        edges[3] -= leading;
      }
    }
    const stroke = Math.max(
      0,
      ...Array.from(s.boxShadow.matchAll(/0px 0px 0px ([\d.]+)px inset/g), (m) => Number(m[1])),
    );
    const gap = edges.map(
      (x, i) =>
        x - stroke - parseFloat(s[["borderLeftWidth", "borderRightWidth", "borderTopWidth", "borderBottomWidth"][i]]),
    );
    const dx = Math.min(...edges.slice(0, 2)),
      dy = Math.min(...edges.slice(2));
    const outside = dx < radius && dy < radius && Math.hypot(radius - dx, radius - dy) > radius + 1;
    if (dx < -1 || dy < -1) {
      if (a.style.textOverflow !== "ellipsis" && !e.closest(".truncate,[class*=line-clamp]"))
        issue("outside", e, box, text, edges.map(round));
    } else if (outside) issue("corner", e, box, text, [round(radius), ...edges.map(round)]);
    else if (
      Math.min(...gap) < 1.9 &&
      frame.bg.some((v) => v > 1) &&
      frame.bg.some((v) => v < 254) &&
      !e.closest(".truncate")
    ) {
      issue(icon ? "icon-inset" : "inset", e, box, text, gap.map(round));
    }
  }
  for (const root of roots) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeType === 3) {
        const text = node.textContent.trim(),
          el = node.parentElement;
        if (!text || !el || el.closest("script,style,svg,option,textarea") || context(el).hidden) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) inspect(el, r, text);
        continue;
      }
      const e = node;
      if (e instanceof SVGElement && !(e instanceof SVGSVGElement)) continue;
      const { style: s, rect: r, hidden } = context(e);
      if (hidden || r.width <= 1 || r.height <= 1) continue;
      boxes++;
      if (e.matches("input,textarea") && (e.value || e.placeholder))
        inspect(e, r, e.type === "password" ? "password" : e.value || e.placeholder, false, true);
      if (e instanceof SVGSVGElement && r.width <= 48 && r.height <= 48)
        inspect(e, r, e.getAttribute("aria-label") || "svg", true);
      if (
        e.clientWidth > 4 &&
        e.scrollWidth > e.clientWidth + 2 &&
        ["hidden", "clip"].includes(s.overflowX) &&
        s.textOverflow !== "ellipsis" &&
        !e.closest(".sr-only")
      ) {
        issue("clip", e, e, e.innerText || "", e.scrollWidth - e.clientWidth);
      }
      if (
        e.matches("button,[role=tab],[role=option],[data-slot=badge]") &&
        e.scrollWidth > e.clientWidth + 2 &&
        s.overflowX === "visible" &&
        !e.closest("[data-slot=wheel-picker]")
      ) {
        issue("overflow", e, e, e.innerText || "", e.scrollWidth - e.clientWidth);
      }
      if (e.matches("select,input[list]")) issue("native-picker", e, e, e.name || "", [r.width, r.height]);
      if (e.matches("[data-slot=card],[data-slot=item-card]")) {
        const border = ["Left", "Right", "Top", "Bottom"].map(
          (d) => s["border" + d + "Width"] + s["border" + d + "Color"] + s["border" + d + "Style"],
        );
        if (new Set(border).size > 1 || parseFloat(s.borderTopWidth) > 1) issue("border", e, e, e.innerText, border);
      }
      if (e.classList.contains("rounded-concentric-1") && e.parentElement) {
        const parent = context(e.parentElement);
        const inset = parseFloat(parent.style.paddingTop) + parseFloat(parent.style.borderTopWidth);
        const outer = parseFloat(parent.style.borderTopLeftRadius);
        if (Math.abs(parseFloat(s.borderTopLeftRadius) - Math.max(0, outer - inset)) > 0.51 && parent.solid)
          issue("nested", e, e.parentElement, e.innerText || "", [outer, inset, s.borderTopLeftRadius]);
      }
    }
  }
  return {
    mode: document.documentElement.classList.contains("dark") ? "dark" : "light",
    roots: roots.length,
    texts,
    colors,
    icons,
    boxes,
    samples,
    findings,
  };
}

const failed = [];
async function run(preset) {
  const id = slug(preset.name);
  const page = await browser.newPage({ viewport: { width: 1520, height: 960 }, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(origin + "/#themes/" + id, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.getByRole("button", { name: "Save preferences", exact: true }).waitFor();
  await page
    .waitForFunction(
      (name) => document.querySelector('[aria-label="Theme preset"]')?.textContent === name,
      preset.name,
      { timeout: 3000 },
    )
    .catch(async () => {
      if ((await page.getByRole("combobox", { name: "Theme preset", exact: true }).innerText()) !== preset.name)
        throw Error(id);
    });
  if (process.env.STRESS) {
    const side = page.locator("#studio-controls");
    const head = side.locator('[data-section="Spacing"] button[aria-expanded]').first();
    if ((await head.getAttribute("aria-expanded")) !== "true") await head.click();
    const adjust = async (name, key) => side.getByRole("slider", { name, exact: true }).press(key);
    await adjust("Base unit", process.env.STRESS === "roomy" ? "End" : "Home");
    await adjust("Type scale", "End");
    await side.getByRole("radio", { name: "Radius 16px", exact: true }).click();
    await side.getByRole("tab", { name: "Pill buttons", exact: true }).click();
  }
  await page.evaluate(() => {
    location.hash = "templates/all-templates";
  });
  const buttons = page.locator('main button[aria-label^="Preview "]');
  await buttons.first().waitFor();
  const templates = await buttons.evaluateAll((nodes) => nodes.map((e) => e.getAttribute("aria-label").slice(8)));
  if (templates.length !== 39 || new Set(templates).size !== 39) throw Error(templates.join(", "));
  const routes = [
    ...templates.map((name) => ["templates", name]),
    ...componentNames.map((name) => ["components", name]),
  ];
  for (const width of widths) {
    const file = dir + "/" + id + "-" + width + ".jsonl";
    writeFileSync(file, "");
    await page.setViewportSize({ width, height: 960 });
    if (process.env.FLIP && width === widths[0])
      await page
        .getByRole("button", { name: preset.config.mode === "dark" ? "Light" : "Dark", exact: true })
        .first()
        .click();
    await page.evaluate(() => document.fonts.ready);
    const settings = await page.evaluate(() =>
      ["--ds-font-scale", "--ds-spacing", "--ds-radius-lg"].map((x) =>
        getComputedStyle(document.documentElement).getPropertyValue(x),
      ),
    );
    console.log(id, width, settings);
    let n = 0;
    for (const [kind, name] of routes) {
      if (kind !== "templates" && process.env.FILTER && !new RegExp(process.env.FILTER, "i").test(name)) continue;
      const path = kind + "/" + slug(name) + (process.env.NATIVE ? "/native" : "");
      try {
        await page.evaluate(
          async ({ path, name }) => {
            location.hash = path;
            for (let i = 0; i < 120; i++) {
              await new Promise((r) => requestAnimationFrame(r));
              if (
                document.title.includes(" · " + name + " — ") &&
                document.querySelector("main")?.dataset.platform === (path.endsWith("/native") ? "native" : "web") &&
                (!path.startsWith("components") || document.querySelector("main [data-topic=usage]"))
              ) {
                await new Promise((r) => requestAnimationFrame(r));
                return;
              }
            }
            throw Error(document.title);
          },
          { path, name },
        );
        const report = await page.evaluate(measure, kind === "components");
        if (
          report.mode !== (process.env.FLIP ? (preset.config.mode === "dark" ? "light" : "dark") : preset.config.mode)
        )
          throw Error("Wrong color mode " + report.mode);
        if (!report.roots || !report.boxes) throw Error("Empty render");
        appendFileSync(file, JSON.stringify({ path, ...report }) + "\n");
        if (process.env.STRICT && report.findings.length) failed.push([id, width, path, report.findings[0]]);
        n++;
      } catch (err) {
        failed.push([id, width, path, err.message.slice(0, 180)]);
        console.error(failed.at(-1));
      }
    }
    console.log(id, width, n, "runtime errors", errors.slice(0, 3));
    if (errors.length) failed.push([id, width, ...errors.splice(0)]);
  }
  await page.close();
}
try {
  const queue = themePresets.filter((p) => !process.env.THEMES || process.env.THEMES.includes(slug(p.name)));
  if (!queue.length) throw Error("No presets selected");
  await Promise.all(
    Array.from({ length: Number(process.env.WORKERS || 3) }, async () => {
      while (queue.length) await run(queue.shift());
    }),
  );
  if (failed.length) throw Error(JSON.stringify(failed.slice(0, 5)));
} finally {
  await browser.close();
}
