// Run against a local Studio in an isolated browser context. No storage fixtures.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { wcagContrast } from "culori";

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
const page = await browser.newPage({ viewport: { width: 1520, height: 980 } });
const origin = process.env.STUDIO_ORIGIN || "http://127.0.0.1:3000";
const role = (role, name) => page.getByRole(role, { name, exact: true });
const button = name => role("button", name);
const presets = ["Neutral", "Stone", "Gothic", "Matcha", "Y2K", "Butter"];
const selector = role("combobox", "Theme preset");
const errors = [];
page.on("pageerror", error => errors.push(error.message));
page.setDefaultTimeout(10000);

async function choose(name) {
  await selector.click();
  await role("option", name).click();
  await page.getByRole("listbox").waitFor({ state: "hidden" });
  assert.equal(await selector.innerText(), name);
}

async function appearance(element) {
  return element.evaluate(async node => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await Promise.allSettled(node.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished));
    const style = getComputedStyle(node);
    return {
      radius: style.borderRadius, shadow: style.boxShadow, background: style.backgroundColor,
      color: style.color, padding: style.paddingInline, font: style.fontFamily,
    };
  });
}

try {
  await page.goto(origin + "/#themes/neutral", { waitUntil: "domcontentloaded" });
  const save = button("Save preferences");
  const email = role("textbox", "Work email");
  const reset = page.locator("form").getByRole("button", { name: "Reset", exact: true });
  await save.waitFor({ timeout: 30000 });
  await email.fill("draft@example.com");
  await page.getByRole("switch").click();
  const signatures = new Set();
  for (const name of presets) {
    await choose(name);
    await page.waitForURL("**/#themes/" + name.toLowerCase());
    assert.equal(await email.inputValue(), "draft@example.com");
    assert.equal(await page.getByRole("switch").getAttribute("aria-checked"), "false");
    const primary = await appearance(save);
    const secondary = await appearance(reset);
    assert(wcagContrast(primary.color, primary.background) >= 4.5, name);
    assert.equal(parseFloat(primary.radius) >= (await save.boundingBox()).height / 2, ["Stone", "Matcha"].includes(name), name);
    // Exclude hue, fonts and corner radii. Each treatment must still be distinguishable.
    signatures.add(JSON.stringify([primary.padding, primary.shadow.replace(/rgba?\([^)]+\)/g, ""),
      secondary.shadow.replace(/rgba?\([^)]+\)/g, ""), secondary.background.startsWith("rgba")]));
    if (name === "Y2K") assert.equal(parseFloat(primary.radius), 0);
  }
  assert(signatures.size >= 4);
  await reset.click();
  assert.equal(await email.inputValue(), "maya@example.com");
  assert.equal(await page.getByRole("switch").getAttribute("aria-checked"), "true");

  const initial = await appearance(save);
  await role("tab", "Pill buttons").click();
  const manual = await appearance(save);
  assert.notEqual(manual.radius, initial.radius);
  await choose("Stone");
  await choose("Butter");
  await page.reload({ waitUntil: "domcontentloaded" });
  assert.equal((await appearance(save)).radius, manual.radius);
  await button("Reset theme").click();
  await page.getByRole("dialog").getByRole("button", { name: "Reset theme" }).click();
  assert.equal((await appearance(save)).radius, initial.radius);

  await page.goto(origin + "/#templates/login-card");
  await email.fill("local@example.com");
  await button("Continue").click();
  await button("Sign in").waitFor();
  for (const name of presets) {
    await choose(name);
    assert.equal(new URL(page.url()).hash, "#templates/login-card");
    assert((await page.locator("main").innerText()).includes("local@example.com"), name);
    await button("Change email").waitFor();
  }
  await button("Change email").click();
  assert.equal(await email.inputValue(), "local@example.com");
  assert.deepEqual(errors, []);
  console.log("Six presets passed on the report and login form, including draft restoration and reset.");
} finally {
  await browser.close();
}
