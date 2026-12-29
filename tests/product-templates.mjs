// Exercise the same complete tasks in Studio and an unpacked, running standalone project.
import { editorialCases } from "./editorial-cases.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const origin = process.env.PRODUCT_ORIGIN || "http://127.0.0.1:3000";
const base = origin.replace(/\/$/, "") + "/#templates/";
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
const page = await browser.newPage({ viewport: { width: 1520, height: 960 }, reducedMotion: "reduce" });
page.setDefaultTimeout(30000);
page.setDefaultNavigationTimeout(60000);
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const role = (type, name) => page.getByRole(type, { name, exact: true });
const button = (name) => role("button", name);
const field = (name) => role("textbox", name);
const text = (name) => page.getByText(name, { exact: true });
async function download(name) {
  const pending = page.waitForEvent("download");
  await role("link", name).click();
  const file = await pending;
  assert.equal(await file.failure(), null);
  return readFile(await file.path());
}
async function canvasPixels() {
  return await sharp(await download("Export PNG"))
    .raw()
    .toBuffer();
}

try {
  await page.goto(base + "canvas-editor", { waitUntil: "commit" });
  const canvas = page.locator('canvas[data-slot="artboard"]').first();
  await canvas.waitFor();
  const original = await canvasPixels();
  await button("200%").click();
  assert.equal(await button("200%").getAttribute("aria-pressed"), "true");
  assert(original.equals(await canvasPixels()));
  await button("Fit").click();
  await field("Print text").fill("Night signals");
  await canvas.focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await role("spinbutton", "X").inputValue(), "33");
  await button("Undo edit").click();
  assert.equal(await role("spinbutton", "X").inputValue(), "32");
  await button("Redo edit").click();
  const box = await canvas.boundingBox();
  const x = box.x + box.width * 0.08,
    y = box.y + box.height * 0.55;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + box.width * 0.05, y + box.height * 0.04, { steps: 6 });
  await page.mouse.up();
  assert(Number(await role("spinbutton", "X").inputValue()) > 60);
  const picker = role("combobox", "Layer ink");
  await picker.click();
  await role("option", "Vermilion").click();
  await picker.focus();
  await picker.press("ArrowDown");
  await page.keyboard.press("End");
  await page.keyboard.press("Escape");
  assert(await picker.evaluate((el) => el === document.activeElement));
  await role("checkbox", "Lock layer").check();
  assert(await field("Print text").isDisabled());
  await role("checkbox", "Lock layer").uncheck();
  await button("Duplicate").click();
  await button("Delete").click();
  const expected = await canvasPixels();
  assert(!expected.equals(original));
  await button("Save project").click();
  const project = await download("Download project");
  assert.equal(JSON.parse(project).layers.find((l) => l.id === "signals").text, "Night signals");
  await page.reload({ waitUntil: "commit" });
  await button("Open saved project").click();
  assert(expected.equals(await canvasPixels()));
  await page
    .locator('input[type="file"]')
    .last()
    .setInputFiles({ name: "edition.json", mimeType: "application/json", buffer: project });
  await text("Project opened").waitFor();
  assert(expected.equals(await canvasPixels()));
  const info = await sharp(await download("Export PNG")).metadata();
  assert.deepEqual([info.width, info.height], [960, 560]);

  await page.goto(base + "checkout-wizard", { waitUntil: "commit" });
  await button("Increase Field notebook quantity").click();
  await field("Discount code").fill("wrong");
  await button("Apply code").click();
  await text("That code is unavailable. Try FIELD10.").waitFor();
  await field("Discount code").fill("field10");
  await button("Apply code").click();
  await button("Continue to delivery").click();
  await button("Continue to payment").click();
  assert(await field("Full name").isVisible());
  for (const [label, value] of Object.entries({
    "Full name": "Morgan Lee",
    "Receipt email": "qa@example.com",
    "Street address": "24 Market St",
    City: "Oakland",
    State: "CA",
    "ZIP code": "94612",
  }))
    await field(label).fill(value);
  await page.getByRole("radio", { name: /Express delivery/ }).click();
  await field("State").fill("AK");
  assert.equal(await page.getByRole("radio", { name: /Express delivery/ }).count(), 0);
  await field("State").fill("CA");
  await page.getByRole("radio", { name: /Express delivery/ }).click();
  await button("Continue to payment").click();
  await page.getByRole("radio", { name: /Purchase order/ }).click();
  await button("Review order").click();
  await field("Purchase order reference").fill("PO-042");
  await button("Review order").click();
  await button("Edit delivery").click();
  assert.equal(await field("Street address").inputValue(), "24 Market St");
  await button("Continue to payment").click();
  await button("Review order").click();
  await button("Place demo order").click();
  await text("Order recorded").waitFor();
  const receipt = await download("Download receipt");
  for (const line of [
    "2 × Field notebook",
    "Discount $16.40",
    "Delivery (express) $18.00",
    "Total USD $165.60",
    "PO-042",
  ])
    assert(receipt.toString().includes(line), line);
  await page.reload({ waitUntil: "commit" });
  await button("Open last receipt").click();
  assert((await download("Download receipt")).equals(receipt));
  await page.setViewportSize({ width: 390, height: 844 });
  await button("Start a new order").click();
  await button("Continue to delivery").click();
  await field("Full name").waitFor();
  await page.goto(base + "canvas-editor", { waitUntil: "commit" });
  await canvas.waitFor();
  if (!(await field("Layer name").isVisible())) await button("Toggle aside").click();
  await field("Layer name").waitFor();
  await picker.click();
  await role("option", "Spruce").waitFor();
  await page.keyboard.press("Escape");
  assert(await picker.evaluate((el) => el === document.activeElement));
  await page.setViewportSize({ width: 1520, height: 960 });
  async function visit(name) {
    await page.goto(base + name, { waitUntil: "commit" });
  }
  await visit("contact-form");
  await field("Your name").fill("Morgan Lee");
  await field("Work email").fill("qa@example.com");
  await field("Message").fill("Please review the audio handoff.");
  await button("Review message").click();
  await button("Save request").click();
  const request = await download("Download request");
  assert(request.toString().includes("Please review the audio handoff."));
  await page.reload({ waitUntil: "commit" });
  await button("Open last request").click();
  assert((await download("Download request")).equals(request));
  await visit("ai-chat-landing");
  await button("Edit source notes").click();
  await field("Meeting notes").fill(
    "Decision: Print on recycled stock.\nPat: Send the revised proof on Thursday.",
  );
  await field("Ask about the review").fill("List action items");
  await button("Send message").click();
  await text("Pat: Send the revised proof on Thursday.").waitFor();
  await visit("login-card");
  await field("Work email").fill("editor@example.com");
  await button("Continue").click();
  await field("Verification code").fill("246810");
  await button("Sign in").click();
  await page.reload({ waitUntil: "commit" });
  await role("link", "Open document workspace").click();
  await field("Review notes").fill("Ready for editorial approval");
  await button("File review").click();
  await page.reload({ waitUntil: "commit" });
  await text("Filed review").waitFor();
  assert.equal(await field("Review notes").inputValue(), "Ready for editorial approval");
  await visit("form-wizard");
  await field("Workspace name").fill("Editorial");
  await button("Continue").click();
  await role("checkbox", "Recordings").check();
  await button("Continue").click();
  await button("Create workspace").click();
  assert.deepEqual(JSON.parse(await download("Download workspace setup")), {
    workspace: "Editorial",
    team: "Design",
    tools: ["Recordings"],
  });
  await visit("course-detail");
  await field("Exercise response").first().fill("Speaker consent recorded.");
  await page.reload({ waitUntil: "commit" });
  assert.equal(await field("Exercise response").first().inputValue(), "Speaker consent recorded.");
  await visit("prompt-library");
  await button("Customize").first().click();
  await field("Prompt instructions").fill("List proofs by owner and deadline.");
  await button("Done").click();
  await page.reload({ waitUntil: "commit" });
  await text("List proofs by owner and deadline.").waitFor();
  await visit("kanban-board");
  await field("New task").fill("Approve print run");
  await field("Assignee or team").fill("Pat");
  await button("Add task").click();
  await page.reload({ waitUntil: "commit" });
  await text("Approve print run").waitFor();
  await text("Pat").waitFor();
  await editorialCases(page, base);
  assert.deepEqual(errors, []);
  console.log(
    "27 template workflows passed, including canvas edits and file round-trip, checkout totals and receipt, request handoff and saved project records.",
  );
} finally {
  await browser.close();
}
