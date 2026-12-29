import assert from "node:assert/strict";

// Read the real scrollport and hit-test the title without scrolling it into view.
function measureGuide(topic) {
  const bar = document.querySelector('[role="tablist"][aria-label="Component documentation"]');
  const port = bar?.closest("[data-preview-scroll]");
  if (!port) return null;
  const rect = bar.getBoundingClientRect();
  const bounds = port.getBoundingClientRect();
  const hit = element => {
    const box = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
  };
  const heading = port.querySelector(`[data-topic="${topic}"] h3 a`);
  return {
    top: rect.top, bottom: rect.bottom, portTop: bounds.top, portBottom: bounds.bottom,
    scroll: port.scrollTop, tabsVisible: [...bar.querySelectorAll('[role="tab"]')].every(hit),
    headingTop: heading?.getBoundingClientRect().top, headingBottom: heading?.getBoundingClientRect().bottom,
    headingVisible: heading ? hit(heading) : false,
  };
}

export async function checkStickyGuide(browser, origin, storageState, { theme, mode }, width) {
  const context = await browser.newContext({ storageState, viewport: { width, height: width === 360 ? 740 : 900 }, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    const url = origin + "/#components/button";
    await page.goto(url, { waitUntil: "domcontentloaded" });
    const tabs = page.getByRole("tablist", { name: "Component documentation" });
    const tab = name => tabs.getByRole("tab", { name, exact: true });
    await tabs.waitFor();
    await page.waitForFunction(({ theme, mode }) => {
      const library = JSON.parse(localStorage.getItem("visionui:themes"));
      const active = library?.themes.find(item => item.id === library.activeId);
      return active && (theme === "0009" ? active.name === theme : active.id === "astryx:" + theme) &&
        active.config.mode === mode && document.documentElement.classList.contains("dark") === (mode === "dark");
    }, { theme, mode });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => innerWidth), width);

    const initial = await page.evaluate(measureGuide, "usage");
    const headings = [];
    async function checkHeading(tabName, topic) {
      await tab(tabName).and(page.locator('[aria-selected="true"]')).waitFor();
      await page.locator(`[data-topic="${topic}"] h3 a`).waitFor();
      // Allow the navigation effect and the resulting scroll to reach the screen.
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      const box = await page.evaluate(measureGuide, topic);
      assert.equal(box.portTop, initial.portTop, "Section navigation moved the surrounding workspace");
      assert(box.tabsVisible && box.headingVisible && box.headingTop >= box.bottom &&
        box.headingBottom <= box.portBottom, `${theme} ${mode} ${width} ${topic}: ${JSON.stringify(box)}`);
      headings.push({ tab: tabName, topic, clearance: box.headingTop - box.bottom });
    }
    await checkHeading("Overview", "usage");
    assert(initial.top > initial.portTop);
    const port = await page.locator("main [data-preview-scroll]").boundingBox();
    await page.mouse.move(port.x + port.width / 2, port.y + port.height / 2);
    const positions = [];
    for (const delta of [430, 200]) {
      await page.mouse.wheel(0, delta);
      await page.waitForFunction(previous => document.querySelector("main [data-preview-scroll]").scrollTop > previous,
        positions.at(-1)?.scroll ?? initial.scroll);
      const box = await page.evaluate(measureGuide, "usage");
      assert.equal(box.top, box.portTop, "Tabs must stay pinned to the preview scrollport");
      assert(box.tabsVisible);
      positions.push({ scroll: box.scroll, top: box.top });
    }

    await tab("Properties").click();
    await checkHeading("Properties", "live-preview");
    await page.getByRole("heading", { name: "API Reference", exact: true }).getByRole("link").click();
    await page.waitForURL(url + "/api-reference");
    await checkHeading("Properties", "api-reference");

    await tab("Properties").focus();
    await page.keyboard.press("ArrowRight");
    await checkHeading("Accessibility", "try-it");
    await page.getByRole("heading", { name: "Manual checks" }).getByRole("link").click();
    await page.waitForURL(url + "/manual-checks");
    await checkHeading("Accessibility", "manual-checks");

    await page.goto(url + "/customization");
    await checkHeading("Overview", "customization");
    return { theme, mode, width, positions, headings };
  } finally {
    await context.close();
  }
}
