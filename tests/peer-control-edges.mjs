import assert from "node:assert/strict";

export async function checkPeerControlEdges(browser, origin, storageState, { theme, mode }, width) {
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
          return { top, bottom, height, visible: !sample.inert && control.checkVisibility() };
        });
        return { select: boxes[0], button: boxes[1], viewport: innerWidth };
      });
      const delta = Object.fromEntries(["top", "bottom", "height"].map(key => [key, row.select[key] - row.button[key]]));
      const result = { theme, mode, width, size, ...row, delta };
      assert.equal(row.viewport, width);
      assert(row.select.visible && row.button.visible && row.select.height > 0, JSON.stringify(result));
      assert.deepEqual(delta, { top: 0, bottom: 0, height: 0 }, JSON.stringify(result));
      rows.push(result);
    }
    return rows;
  } finally {
    await context.close();
  }
}
