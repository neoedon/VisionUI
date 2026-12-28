import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { compareRgb, identical, needsCompositorReview } from "./standalone-parity.mjs";

test("one changed channel, geometry or CSS value independently fails exact parity", () => {
  const left = Buffer.alloc(6);
  const right = Buffer.from(left);
  const result = () => ({ ...compareRgb(left, right, 2), metrics: 0, geometry: true });
  assert(identical(result()));
  assert(!identical({ ...result(), metrics: 1 }));
  assert(!identical({ ...result(), geometry: false }));
  right[4] = 1;
  assert(!identical(result()));
  assert.deepEqual(result().firstPixels, [{ x: 1, y: 0, studio: [0, 0, 0], exported: [0, 1, 0] }]);
});

test("only the six archived RGB pairs in their original context qualify for another rendering", async () => {
  const require = createRequire(import.meta.url);
  const sharp = createRequire(require.resolve("next/package.json"))("sharp");
  const [a, b] = await Promise.all(["studio", "export"].map(side =>
    sharp(fileURLToPath(new URL("./fixtures/matcha-light-app-layout/control-" + side + ".png", import.meta.url))).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
  assert.deepEqual(a.info, b.info);
  const { width, height } = a.info;
  const report = { ...compareRgb(a.data, b.data, width), width, height, path: "components/app-layout", mode: "light", metrics: 0, geometry: true };
  const scope = { theme: "matcha", mode: "light", profile: "default", software: true };
  assert(!identical(report));
  assert(needsCompositorReview(report, scope));
  for (const change of [{ profile: "manual" }, { mode: "dark" }, { theme: "neutral" }, { software: false }])
    assert(!needsCompositorReview(report, { ...scope, ...change }));
  for (const change of [{ path: "components/button" }, { mode: "dark" }, { width: width + 1 }, { height: height - 1 }, { metrics: 1 }, { geometry: false }])
    assert(!needsCompositorReview({ ...report, ...change }, scope));
  const shifted = structuredClone(report);
  shifted.firstPixels[0].x++;
  assert(!needsCompositorReview(shifted, scope));
  const index = (788 * width + 582) * 3;
  b.data[index]++;
  assert(!needsCompositorReview({ ...report, ...compareRgb(a.data, b.data, width) }, scope));
  b.data[index]--;
  b.data[0] ^= 1;
  assert(!needsCompositorReview({ ...report, ...compareRgb(a.data, b.data, width) }, scope));
});
