import reviewed from "./fixtures/matcha-light-app-layout/review.json" with { type: "json" };
import { isDeepStrictEqual } from "node:util";

// RGB is compared without perceptual thresholds. Coordinates are recorded for diagnostics only.
export function compareRgb(left, right, width) {
  if (!width || left.length !== right.length || !left.length || left.length % (3 * width))
    throw Error("Invalid RGB image dimensions");
  let pixels = 0, max = 0;
  const firstPixels = [];
  for (let i = 0; i < left.length; i += 3) {
    const delta = Math.max(Math.abs(left[i] - right[i]), Math.abs(left[i + 1] - right[i + 1]), Math.abs(left[i + 2] - right[i + 2]));
    if (!delta) continue;
    if (firstPixels.length < 12) firstPixels.push({
      x: (i / 3) % width, y: Math.floor(i / (3 * width)),
      studio: Array.from(left.subarray(i, i + 3)), exported: Array.from(right.subarray(i, i + 3)),
    });
    pixels++;
    max = Math.max(max, delta);
  }
  return { pixels, max, total: left.length / 3, firstPixels };
}

export function identical(report) {
  return report.pixels === 0 && report.metrics === 0 && report.geometry === true;
}

export function needsCompositorReview(report, scope) {
  return scope.theme === "matcha" && scope.mode === "light" && scope.profile === "default" && scope.software &&
    report.mode === "light" && report.path === "components/app-layout" && report.metrics === 0 && report.geometry &&
    report.width === reviewed.width && report.height === reviewed.height &&
    report.pixels === reviewed.firstPixels.length && isDeepStrictEqual(report.firstPixels, reviewed.firstPixels);
}
