import assert from "node:assert/strict";
import { chromium } from "playwright";

const target = new URL(process.argv[2]);
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL ?? "chrome" });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(target.href + "#templates/searchable-table", { waitUntil: "domcontentloaded" });
    // The static entry initially renders Home. Wait for the requested hash route to mount.
    await page.getByRole("heading", { name: "Searchable table", exact: true }).waitFor();
    const connect = page.getByRole("button", { name: "Connect AI" });
    await connect.click();
    const dialog = page.getByRole("dialog");
    for (const tab of ["AI prompt", "Skill", "Install", "MCP"]) {
      const item = dialog.getByRole("tab", { name: tab, exact: true });
      await item.click();
      assert.equal(await item.getAttribute("aria-selected"), "true");
      const padding = await item.evaluate(el => {
        const style = getComputedStyle(el);
        const probe = el.getBoundingClientRect();
        return { left: parseFloat(style.paddingLeft), right: parseFloat(style.paddingRight),
          top: parseFloat(style.paddingTop), bottom: parseFloat(style.paddingBottom),
          unit: parseFloat(style.getPropertyValue("--ds-spacing")), inView: probe.left >= 0 && probe.right <= innerWidth,
          fits: el.scrollWidth <= el.clientWidth };
      });
      for (const edge of ["left", "right", "top", "bottom"]) {
        assert.equal(padding[edge], 2 * padding.unit, tab + " " + edge + " padding at " + width);
      }
      assert(padding.inView && padding.fits, tab + " clipped at " + width);
      console.log(width, tab, padding.left + "px");
    }
    await dialog.getByText("https://visionui-mcp.neoedon.workers.dev/mcp", { exact: true }).waitFor();
    await page.keyboard.press("Escape");
    assert.equal(new URL(page.url()).pathname, target.pathname);
    await page.close();
  }
} finally { await browser.close(); }
