import assert from "node:assert/strict";

// Edit isolated copies of the exported Studio state, including an imported 0009 draft.
export async function largeTypeProfiles(browser, origin, storageState) {
  const profiles = [];
  const context = await browser.newContext({ storageState, viewport: { width: 1520, height: 900 } });
  try {
    const page = await context.newPage();
    await page.goto(origin + "/#templates/searchable-table", { waitUntil: "domcontentloaded" });
    const spacing = page.getByRole("button", { name: "Spacing", exact: true });
    if (await spacing.getAttribute("aria-expanded") !== "true") await spacing.click();
    const config = () => page.evaluate(() => {
      const library = JSON.parse(localStorage.getItem("visionui:themes"));
      return library.themes.find(entry => entry.id === library.activeId).config;
    });
    const original = await config();
    for (const [density, unit] of [["compact", 3], ["spacious", 5]]) {
      await page.getByRole("radiogroup", { name: "Density presets" })
        .getByRole("radio", { name: new RegExp(density, "i") }).click();
      const scale = page.getByRole("slider", { name: "Type scale", exact: true });
      await scale.press("End");
      assert.equal(await scale.getAttribute("aria-valuenow"), "1.25");
      assert.equal(await page.getByRole("slider", { name: "Base unit" }).getAttribute("aria-valuenow"), String(unit));
      await page.waitForFunction(density => {
        const library = JSON.parse(localStorage.getItem("visionui:themes"));
        const config = library.themes.find(entry => entry.id === library.activeId).config;
        return config.density === density && config.adjustments["ds-font-scale"] === 1.25;
      }, density);
      const adjustments = { ...original.adjustments, "ds-font-scale": 1.25 };
      delete adjustments["ds-spacing"];
      assert.deepEqual(await config(), { ...original, density, adjustments });
      profiles.push({ density, unit, scale: 1.25, state: await context.storageState() });
    }
    return profiles;
  } finally {
    await context.close();
  }
}

export async function checkPeerControlEdges(browser, origin, storageState, { theme, mode }, width, profile) {
  const context = await browser.newContext({ storageState, viewport: { width, height: 900 }, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    await page.goto(origin + "/#overview/alignment-lab", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(({ theme, mode }) => {
      const library = JSON.parse(localStorage.getItem("visionui:themes"));
      const active = library?.themes.find(item => item.id === library.activeId);
      return (theme === "0009" ? active?.name === theme : active?.id === "astryx:" + theme) &&
        active.config.mode === mode && document.documentElement.classList.contains("dark") === (mode === "dark");
    }, { theme, mode });

    const lab = page.locator("#alignment-lab");
    const sizeMenu = lab.getByRole("combobox", { name: "Size", exact: true });
    const rail = lab.locator('[data-direction="horizontal"]');
    const trigger = rail.locator('[data-axis-sample="Select"] > [data-slot="select-trigger"]');
    const action = rail.locator('[data-axis-sample="Select"] + [data-axis-sample="Button"] > button');
    const rows = [];
    for (const [size, label] of [["medium", "Medium"], ["small", "Small"], ["xsmall", "X-small"]]) {
      await sizeMenu.click();
      await page.getByRole("option", { name: label, exact: true }).click();
      await trigger.waitFor();
      await action.and(page.locator('[data-size="' + size + '"]')).waitFor();
      await page.mouse.move(0, 0);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
      const row = await rail.evaluate(el => {
        const boxes = ["Select", "Button"].map(name => {
          const sample = el.querySelector('[data-axis-sample="' + name + '"]');
          const control = sample.querySelector("button");
          const { top, bottom, height } = control.getBoundingClientRect();
          const style = getComputedStyle(control);
          return { top, bottom, height, fontSize: style.fontSize,
            scale: Number(style.getPropertyValue("--ds-font-scale")),
            unit: parseFloat(style.getPropertyValue("--ds-spacing")), visible: !sample.inert && control.checkVisibility() };
        });
        return { select: boxes[0], button: boxes[1], viewport: innerWidth };
      });
      const delta = Object.fromEntries(["top", "bottom", "height"].map(key => [key, row.select[key] - row.button[key]]));
      const result = { theme, mode, width, size, density: profile?.density ?? "original", ...row, delta };
      assert.equal(row.viewport, width);
      assert(row.select.visible && row.button.visible && row.select.height > 0, JSON.stringify(result));
      if (profile) {
        for (const control of [row.select, row.button]) {
          assert.equal(control.scale, profile.scale, JSON.stringify(result));
          assert.equal(control.unit, profile.unit, JSON.stringify(result));
        }
      }
      assert.deepEqual(delta, { top: 0, bottom: 0, height: 0 }, JSON.stringify(result));
      rows.push(result);
    }
    return rows;
  } finally {
    await context.close();
  }
}
