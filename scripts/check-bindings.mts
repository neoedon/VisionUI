// Catch literal cross-property references in the component source as well as in declarative plans.
// This is a lint check. Only the JSON plan boundary should ever accept untrusted input.
import "./resolve-src.mts";
import { readFileSync, readdirSync } from "node:fs";
import { strict as assert } from "node:assert";
const { aiContract } = await import("../src/design-system/ai-policy.ts");
const { bindings } = await import("../src/design-system/catalog.ts");

const slots = aiContract.componentTokenSlots;
const property: Record<string, string> = {
  "rounded": "borderRadius", "border-radius": "borderRadius", borderRadius: "borderRadius",
  "font-size": "fontSize", fontSize: "fontSize", "font-weight": "fontWeight", fontWeight: "fontWeight",
  "line-height": "lineHeight", lineHeight: "lineHeight", "letter-spacing": "letterSpacing", letterSpacing: "letterSpacing",
  "font-family": "fontFamily", fontFamily: "fontFamily", "stroke-width": "iconStroke", strokeWidth: "iconStroke",
  leading: "lineHeight", tracking: "letterSpacing", size: "iconSize",
  ring: "borderWidth", outline: "focusWidth", "outline-offset": "focusOffset", "backdrop-blur": "backdropBlur",
  w: "controlSize", h: "controlSize", duration: "duration", scale: "pressScale", shadow: "boxShadow",
  padding: "padding", margin: "margin", gap: "gap", "max-w": "maxWidth", "box-shadow": "boxShadow",
  backgroundColor: "backgroundColor", "background-color": "backgroundColor", color: "color", bg: "backgroundColor",
};
function violations(text: string, file = "") {
  const errors: string[] = [];
  for (const [index, line] of text.split("\n").entries()) {
    for (const match of line.matchAll(/--([a-z][\w-]*)/g)) {
      const key = match[1];
      if (key.startsWith("radix-")) continue;
      const before = line.slice(0, match.index);
      const css = /([\w-]+)\s*:\s*["'`]?\s*var\(\s*$/.exec(before);
      const utility = /([\w-]+?)-(?:\[|\()(?:length:)?(?:var\()?\s*$/.exec(before);
      const name = css?.[1] ?? utility?.[1] ?? "";
      let slot = Object.hasOwn(property, name) ? property[name] : "";
      if (before.endsWith("[&_[data-wave-bar]]:w-(")) slot = "waveformBarWidth";
      if (before.endsWith("[&_[data-wave-bar]]:max-w-(")) slot = "waveformBarMaxWidth";
      if (file === "charts.tsx" && before.endsWith("[&_[data-bar]]:w-(")) slot = "chartBarWidth";
      if (file === "dialog.tsx" && name === "max-w") slot = "dialogMaxWidth";
      if (file === "dialog.tsx" && name === "inset-x") slot = "margin";
      if (file === "overlays.tsx" && (name === "left" || name === "right")) slot = "margin";
      if (file === "select.tsx" && before.endsWith("max-h-[min(var(--radix-select-content-available-height),var(")) slot = "selectMaxHeight";
      if (/animate-\[ds-fade_var\($/.test(before)) slot = "duration";
      if (/^p[xytsbrel]?$/.test(name)) slot = "padding";
      if (/^m[xytsbrel]?$/.test(name)) slot = "margin";
      if (name === "text") slot = before.endsWith("length:") ? "fontSize" : "color";
      if (!slot || !slots[slot]?.includes("--" + key) || Object.hasOwn(bindings, key)) {
        errors.push(`${index + 1}: ${name || "unsupported expression"} cannot reference --${key}`);
      }
    }
  }
  return errors;
}

assert.equal(violations('className="rounded-(--ds-radius-md)"').length, 0);
assert.equal(violations('className="rounded-[var(--ds-text-ui-xs)]"').length, 1);
assert.equal(violations('style={{ borderRadius: "var(--ds-text-ui-xs)" }}').length, 1);
assert.equal(violations('style={{ "--ds-text-ui-xs": "8px" }}').length, 1);
assert.equal(violations('[&_[data-wave-bar]]:w-(--ds-wave-bar-width-1)').length, 0);
assert.equal(violations('[&_[data-wave-bar]]:w-(--ds-size-control)').length, 1);
assert.equal(violations('[&_[data-wave-bar]]:w-(--ds-space-1)').length, 1);
assert.equal(violations('[&_[data-wave-bar]]:max-w-(--ds-content-width)').length, 1);
assert.equal(violations('w-(--ds-wave-bar-width-1)').length, 1);
assert.equal(violations('max-w-(--ds-wave-bar-max-width)').length, 1);
assert.equal(violations('[&_[data-bar]]:w-(--ds-chart-bar-width-md)', "charts.tsx").length, 0);
assert.equal(violations('[&_[data-bar]]:w-(--ds-wave-bar-width-1)', "charts.tsx").length, 1);
assert.equal(violations('w-(--ds-chart-bar-width-md)', "charts.tsx").length, 1);
assert.equal(violations('max-w-(--ds-dialog-max-width-md)', "dialog.tsx").length, 0);
assert.equal(violations('max-w-(--ds-global-controls-max-width)', "dialog.tsx").length, 1);
assert.equal(violations('max-w-(--ds-dialog-max-width-md)', "select.tsx").length, 1);
assert.equal(violations('max-h-[min(var(--radix-select-content-available-height),var(--ds-select-max-height-md))]', "select.tsx").length, 0);
assert.equal(violations('max-h-[min(var(--radix-select-content-available-height),var(--ds-secondary-nav-max-width))]', "select.tsx").length, 1);
assert.equal(violations('inset-x-(--ds-radius-md)', "dialog.tsx").length, 1);

const errors = [];
for (const file of readdirSync("src/components/ui", { recursive: true }).filter((name) => /\.(?:tsx?|css)$/.test(name))) {
  for (const error of violations(readFileSync("src/components/ui/" + file, "utf8"), file)) errors.push(file + ":" + error);
}
if (errors.length) throw Error(errors.join("\n"));
console.log("Component CSS variable references match their allowed properties.");
