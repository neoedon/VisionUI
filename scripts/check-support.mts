import "./resolve-src.mts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { inView, me, replyTo, samples, saveIssue, search } from "../src/components/studio/support-model.ts";

const { validatePlan } = await import("../src/design-system/ai-policy.ts");

// Compare the shipped examples as data. No plan is rendered or executed.
type Part = { component: string; children?: Part[] };
function read(name: string) {
  const plan = JSON.parse(readFileSync(new URL("../plans/studio/" + name + ".json", import.meta.url), "utf8"));
  validatePlan(plan);
  return plan.children as Part[];
}
function occurrences(page: Part[], pattern: Part[]): number {
  return page.reduce((n, item, i) => n
    + Number(isDeepStrictEqual(page.slice(i, i + pattern.length), pattern))
    + occurrences(item.children ?? [], pattern), 0);
}
const page = read("customer-support");
for (const key of ["conversation-queue", "reply-desk", "case-details"]) {
  assert.equal(occurrences(page, read(key)), 1, "Pattern drift in " + key);
}
function count(parts: Part[], component: string): number {
  return parts.reduce((n, part) => n + Number(part.component === component) + count(part.children ?? [], component), 0);
}
for (const name of ["SplitView", "ChatConversation", "PromptInput", "DisclosureGroup"]) assert.equal(count(page, name), 1, name);

const rows = samples();
assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
assert.equal(rows.filter(t => inView(t, "queue")).length, 2);
const mine = rows.find(row => row.stage === "open" && row.owner === me)!;
const pending = rows.find(row => row.stage === "waiting")!;
const file = new File(["local"], "local.txt", { type: "text/plain" });
const working = { ...mine, draft: "draft", files: [file], quote: "source" };
assert.equal(replyTo(pending, "14:31", "denied", []), pending);
assert.equal(replyTo({ ...working, owner: "other" }, "14:31", "denied", []).messages, mine.messages);
assert.equal(replyTo(working, "14:31", " ", []), working);
const sent = replyTo(working, "14:31", working.draft, working.files, "Test");
assert.equal(sent.draft, "");
assert.equal(sent.quote, undefined);
assert.deepEqual(sent.files, []);
assert.deepEqual(sent.messages.at(-1)?.files, [{ name: "local.txt", size: 5 }]);
assert.equal(sent.messages.at(-1)?.agent, "Test");
assert.equal(sent.messages.at(-1)?.quote, "source");
assert.equal(working.draft, "draft");
const next = saveIssue(sent, { id: "extra", title: "Follow up", date: "2026-12-18", time: "00:07", status: "open" });
assert(search(next, "follow UP"));
const partial = saveIssue(next, { ...next.issues[0], status: "closed" });
assert.equal(partial.stage, "follow");
const closed = saveIssue(partial, { ...partial.issues[1], status: "closed" });
assert.equal(closed.stage, "closed");
assert.equal(replyTo(closed, "15:12", "denied", []), closed);
const reopened = saveIssue(closed, { ...closed.issues[0], status: "open" });
assert.equal(reopened.stage, "follow");
assert.equal(reopened.issues.length, 2);
assert.equal(reopened.issues[0].time, "00:07");
assert.equal(reopened.issues[1].status, "closed");
console.log("One instance of each support pattern. Ownership, drafts, attachments, search and issue transitions passed.");
