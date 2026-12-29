// The Studio and standalone runners use the same hash routes and project data.
import assert from "node:assert/strict";

export async function editorialCases(page, base) {
  const role = (type, name) => page.getByRole(type, { name, exact: true });
  const button = (name) => role("button", name);
  const field = (name) => role("textbox", name);
  const link = (name) => role("link", name);
  const text = (name) => page.getByText(name, { exact: true });
  const choice = (name) => page.locator('[data-slot="toggle-button-group"]').getByText(name, { exact: true });
  const visit = (slug) => page.goto(base + slug, { waitUntil: "commit" });
  async function fileText(name) {
    const pending = page.waitForEvent("download");
    await link(name).click();
    const stream = await (await pending).createReadStream();
    let body = "";
    for await (const part of stream) body += part.toString();
    return body;
  }
  await visit("service-monitoring-dashboard");
  await choice("Renderer").click();
  await choice("Two hours").click();
  await link("Open service incidents").click();
  await button("Image renders timing out").click();
  await button("Claim incident").click();
  assert(await button("Resolve incident").isDisabled());
  await field("Resolution note").fill("Rebuilt and verified both proofs.");
  await button("Resolve incident").click();
  await text("Rebuilt and verified both proofs.").waitFor();
  await visit("service-monitoring-dashboard");
  await choice("Renderer").click();
  const alerts = role("table", "Active alerts");
  assert(!(await alerts.innerText()).includes("Image renders timing out"));
  assert((await alerts.innerText()).includes("Stale preview cache"));

  await visit("project-status-dashboard");
  const metrics = page.getByRole("group", { name: "Release measures", exact: true });
  await metrics.waitFor();
  const edges = await metrics.locator("[data-card-surface]").evaluateAll(cards => cards.map(card => {
    const style = getComputedStyle(card);
    const parent = card.parentElement.closest("[data-card-surface]");
    const painted = style.boxShadow.split(/,(?![^()]*\))/).map(layer => layer.trim())
      .filter(layer => layer !== "none" && !layer.includes("rgba(0, 0, 0, 0)"));
    return { painted, stroke: style.getPropertyValue("--ds-stroke").trim(),
      fill: style.backgroundColor, parentFill: getComputedStyle(parent).backgroundColor };
  }));
  assert.equal(edges.length, 3);
  for (const edge of edges) {
    assert.notEqual(edge.fill, edge.parentFill);
    if (parseFloat(edge.stroke) > 0) {
      assert.equal(edge.painted.length, 1);
      assert(edge.painted[0].includes("inset"));
      assert.deepEqual(edge.painted[0].match(/-?[.\d]+px/g), ["0px", "0px", "0px", edge.stroke]);
    }
  }
  await button("Pack the archive edition").click();
  await link("Open work item").click();
  await choice("Asha").click();
  await role("checkbox", "Seal archive cartons").check();
  await field("Handoff note").fill("Four cartons checked against the manifest.");
  await button("Post note").click();
  assert((await fileText("Download job ticket")).includes("[x] Seal archive cartons"));
  await link("View release schedule").click();
  const milestone = page.getByRole("row").filter({ has: button("Pack the archive edition") });
  assert((await milestone.innerText()).includes("Asha"));
  assert((await milestone.innerText()).includes("2/3"));

  await visit("grouped-table");
  await button("Canal Press").click();
  await link("Inspect order").click();
  await field("Packing note").fill("Rights inserts included.");
  await button("Add packing note").click();
  await button("Confirm packed").click();
  const slip = await fileText("Download packing slip");
  for (const value of ["FS-1802", "Packed", "Total $494.00", "Rights inserts included."])
    assert(slip.includes(value), value);
  await visit("searchable-table");
  await choice("Europe").click();
  await choice("Packed").click();
  const manifest = await fileText("Export matching orders");
  assert(manifest.includes("FS-1802,Canal Press,Europe,Packed,494"));
  assert(!manifest.includes("Low Tide"));
  await page.getByLabel("Search dispatch ledger", { exact: true }).fill("unknown depot");
  await text("No matching shipments").waitFor();

  await visit("comparison-table");
  await role("checkbox", "Canal").check();
  await role("checkbox", "Alder").uncheck();
  const bids = await fileText("Download shortlist");
  assert(!bids.includes("Alder"));
  assert(bids.includes("Canal,4.3,10,0.9"));

  await visit("documentation-catalog");
  await choice("Dispatch").click();
  await link("Open dispatch runbook").click();
  await role("checkbox", "Match the invoice").check();
  await page.reload({ waitUntil: "commit" });
  assert((await fileText("Download handoff checklist")).includes("[x] Match the invoice"));
  await visit("file-explorer");
  await page.getByRole("option", { name: /^Rights / }).click();
  await page.getByRole("option", { name: /^permissions\.txt / }).click();
  assert((await fileText("Download source file")).includes("Interview 06"));

  await visit("page-editor");
  await choice("Pull quote").click();
  await button("Insert block").click();
  await field("Pull quote text").fill("Print the tide reading with the route.");
  await button("Move up").click();
  let md = await fileText("Download Markdown");
  assert(md.includes("> Print the tide reading with the route."));
  assert(md.indexOf("Print the tide reading") < md.indexOf("At low tide"));
  await page.reload({ waitUntil: "commit" });
  assert.equal(await fileText("Download Markdown"), md);

  await visit("analytics-dashboard");
  const ranking = role("table", "Edition readership");
  const monthly = await ranking.innerText();
  await choice("June · 2 weeks").click();
  assert.notEqual(await ranking.innerText(), monthly);

  await visit("data-dashboard");
  await choice("Referral").click();
  const compare = await fileText("Export comparison");
  assert(compare.includes("Margins journal,Referral,June · 4 weeks,277,292"));
  await visit("executive-summary-dashboard");
  const full = await fileText("Download briefing");
  await choice("June · 2 weeks").click();
  assert.notEqual(await fileText("Download briefing"), full);

  await visit("settings-panels");
  await role("option", "Routing").click();
  await choice("Publisher").click();
  await role("checkbox", "Require sign-off").check();
  await visit("dialog-wizard");
  await button("Schedule proof review").click();
  assert.equal(await field("Review owner").inputValue(), "Publisher");
  await field("Review brief").fill("");
  assert(await button("Continue").isDisabled());
  await field("Review brief").fill("Atlas proof 04");
  await button("Continue").click();
  await choice("Wednesday 14:00").click();
  await button("Continue").click();
  await button("Reserve slot").click();
  await page.reload({ waitUntil: "commit" });
  await text("Wednesday 14:00 · Publisher").waitFor();
  await button("Edit booking").click();
  await page.keyboard.press("Escape");
  await button("Cancel booking").click();
  await text("Booking canceled.").waitFor();

  await page.setViewportSize({ width: 390, height: 844 });
  await visit("grouped-table");
  await button("Low Tide Books").click();
  await link("Inspect order").waitFor();
  await button("Back").click();
  await button("Low Tide Books").waitFor();
  await visit("dialog-wizard");
  await button("Schedule proof review").click();
  await button("Continue").click();
  await choice("Thursday 09:30").click();
  await button("Continue").click();
  await button("Back").click();
  await button("Back").click();
  assert.equal(await field("Review owner").inputValue(), "Publisher");
  await page.keyboard.press("Escape");
  assert(await button("Schedule proof review").evaluate((el) => el === document.activeElement));
  await page.setViewportSize({ width: 1520, height: 960 });
}
