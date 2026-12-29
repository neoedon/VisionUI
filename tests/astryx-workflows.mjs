// Run against the local Studio. Keep drafts and clipboard writes inside this test.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
const page = await browser.newPage({ viewport: { width: 1520, height: 980 } });
const origin = process.env.STUDIO_ORIGIN || "http://127.0.0.1:3000";
const go = route => page.goto(origin + "/#" + route, { waitUntil: "domcontentloaded" });
const role = (role, name) => page.getByRole(role, { name, exact: true });
const button = name => role("button", name);
const text = name => page.getByText(name, { exact: true });
const combo = name => role("combobox", name);
const errors = [];
page.on("pageerror", error => errors.push(error.message));
page.setDefaultTimeout(15000);
page.setDefaultNavigationTimeout(45000);
await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", {
  value: { writeText: async value => { window.copied = value; } },
}));

async function choose(label, option) {
  await combo(label).click();
  await role("option", option).click();
  await page.getByRole("listbox").waitFor({ state: "hidden" });
}

try {
  await go("themes/neutral");
  const scene = label => page.locator('[aria-label="Theme preview"]').getByText(label, { exact: true }).click();
  await button("Save preferences").waitFor({ timeout: 30000 });
  await scene("Sign in");
  const email = role("textbox", "Work email");
  await email.fill("draft@example.com");
  for (const name of ["Stone", "Gothic", "Butter", "Matcha", "Y2K", "Neutral"]) {
    await choose("Theme preset", name);
    await page.waitForURL("**/#themes/" + name.toLowerCase(), { waitUntil: "commit" });
    assert.equal(await email.inputValue(), "draft@example.com");
  }
  await scene("Prompts");
  await button("Save Decision log").click();
  await button("Saved · 1").click();
  await choose("Theme preset", "Gothic");
  await text("1 prompt · Saved on this device").waitFor();
  await page.getByLabel("Search prompts").fill("impossible");
  await button("Clear filters").click();
  await text("6 prompts · Saved on this device").waitFor();
  await button("Open template").click();
  await page.waitForURL("**/#templates/prompt-library", { waitUntil: "commit" });

  await go("templates/all-templates");
  const categories = page.locator('[aria-label="Template category"]');
  for (const [group, template, count] of [["Gallery", "Prompt library", 1], ["Shell", "Shell nav", 1], ["Content", "Course detail", 3]]) {
    await categories.getByText(group, { exact: true }).click();
    await button("Preview " + template).waitFor();
    assert.equal(await page.locator('[data-preview-scroll] button[aria-label^="Preview "]').count(), count);
  }
  await categories.getByText("All", { exact: true }).click();
  const search = page.getByLabel("Search templates");
  await search.fill("课程");
  await search.press("Enter");
  await page.waitForURL("**/#templates/course-detail", { waitUntil: "commit" });
  await role("checkbox", "Complete Recording consent").click();
  await button("Increase Lessons per week").click();
  await text("1 week remaining").waitFor();
  await button("Copy study plan").click();
  await page.waitForFunction(() => window.copied?.includes("Week 1 · Speaker labels"));
  assert(!await page.evaluate(() => window.copied.includes("Recording consent")));

  await go("templates/shell-nav");
  const notes = role("textbox", "Review notes");
  await notes.fill("Review the product brief");
  await page.locator('[aria-label="Workspaces"]').getByText("Design").click();
  assert.equal(await notes.inputValue(), "");
  await page.locator('[aria-label="Workspaces"]').getByText("Product").click();
  await page.getByLabel("Find a document").fill("No document");
  await button("Show all documents").click();
  assert.equal(await notes.inputValue(), "Review the product brief");

  await go("templates/kanban-board");
  const task = page.getByPlaceholder("What needs to happen?");
  await task.fill("Verify notes");
  await task.press("Enter");
  await choose("Move Verify notes", "Done");
  await text("2 of 4 done").waitFor();
  await page.locator("form").getByText("Undo", { exact: true }).click();
  await text("1 of 4 done").waitFor();

  await go("components/button");
  const target = page.locator('[data-topic^="example-"]').first();
  await target.getByRole("link").first().click();
  const anchor = page.url();
  const label = await target.getByRole("link").first().innerText();
  await target.getByText("Try in Properties").click();
  await combo("Preview example").waitFor();
  assert.equal(await combo("Preview example").innerText(), label);
  await page.goBack();
  await target.waitFor();
  assert.equal(page.url(), anchor);
  await role("tab", "Accessibility").click();
  await role("checkbox", "Interaction").click();
  await notes.fill("Keyboard focus is visible.");
  await button("Copy review").click();
  await page.waitForFunction(() => window.copied?.includes("Keyboard focus is visible."));
  assert.match(await page.evaluate(() => window.copied), /Button .*Manual accessibility review.*Web.*Gothic.*\[ \] Name and meaning.*\[x\] Interaction/s);
  await go("components/button/native");
  const link = page.locator('[data-topic^="example-"]').first().getByText("Try in Properties");
  await link.click();
  await page.waitForURL("**/#components/button/native/preview-example-*", { waitUntil: "commit" });
  await choose("Preview example", "Edit properties");
  await page.waitForURL("**/#components/button/native/properties", { waitUntil: "commit" });
  await go("components/calendar/properties");
  await choose("view", "week");
  await button("Copy JSON plan").click();
  await page.waitForFunction(() => window.copied?.includes('"week"'));
  assert.equal(JSON.parse(await page.evaluate(() => window.copied)).children[0].props.view, "week");
  await button("Reset preview").click();
  assert.equal(await combo("view").innerText(), "month");
  assert.deepEqual(errors, []);
  console.log("Preset continuity, four template workflows, example history, manual review and Calendar plan passed.");
} finally {
  await browser.close();
}
