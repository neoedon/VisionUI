import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

// These are protected inputs, not a baseline for component code. Review
// intentional maintainer changes separately. No command rewrites approvals.
const { sources, browser } = JSON.parse(readFileSync("specs/verification.json", "utf8"));
assert.equal(Object.keys(sources).length, 9, "Incomplete protected inputs");
for (const [path, approved] of Object.entries(sources)) {
  const text = readFileSync(path, "utf8").replaceAll("\r\n", "\n");
  const actual = createHash("sha256").update(text).digest("hex");
  assert.equal(actual, approved, path + " differs from the approved design inputs");
}
assert(browser.length >= 34, "Incomplete browser coverage");
assert.deepEqual(
  readdirSync("scripts")
    .filter((s) => /^check-.*\.pw$/.test(s))
    .sort(),
  browser,
  "Review the browser suite inventory",
);
