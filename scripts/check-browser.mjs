// Run the repository's Playwright CLI scenarios unchanged, isolated from the user's session.
import { chromium } from "playwright";
import { mkdirSync, rmSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";

const scripts = resolve("scripts");
const base = "http://127.0.0.1:3000/";
const suites = readdirSync(scripts)
  .filter((s) => /^check-.*\.pw$/.test(s))
  .map((s) => s.slice(6, -3));
assert.deepEqual(
  suites.slice().sort(),
  JSON.parse(readFileSync("specs/verification.json", "utf8"))
    .browser.map((s) => s.slice(6, -3))
    .sort(),
);
const requested = process.argv.slice(2);
const names = requested.length ? requested : suites;
assert(names.length && names.every((name) => suites.includes(name)), "Unknown or empty browser suite");
const out = resolve("output/playwright/verification");
mkdirSync(out, { recursive: true });
process.chdir(out);
const failures = [];
for (const name of names) {
  const start = Date.now();
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    const page = await browser.newPage();
    // Each suite loads its own real routes. The launcher needs only the origin.
    const response = await page.goto(base + "icon.svg", { waitUntil: "domcontentloaded" });
    assert(response.ok(), "Preview did not load");
    // Only checked-in test files are modules. Never evaluate user plans or registry responses.
    const source = readFileSync(resolve(scripts, "check-" + name + ".pw"), "utf8");
    const { default: scenario } = await import(
      "data:text/javascript;base64," + Buffer.from("export default " + source).toString("base64")
    );
    const result = await scenario(page);
    rmSync(name + ".failure.log", { force: true });
    writeFileSync(name + ".json", JSON.stringify({ name, result, ms: Date.now() - start }, null, 2));
    console.log("PASS", name, Math.round((Date.now() - start) / 1000) + "s");
  } catch (error) {
    const message = String(error.stack || error).replace(/data:text\/javascript;base64,[\w+/=]+/g, name);
    console.error("FAIL", name, message.slice(0, 800));
    rmSync(name + ".json", { force: true });
    writeFileSync(name + ".failure.log", message);
    failures.push(name);
  } finally {
    await browser.close();
  }
}
if (failures.length) throw Error("Browser failures: " + failures.join(", "));
console.log(names.length + " browser scenarios passed");
