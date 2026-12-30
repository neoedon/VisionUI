import "../scripts/resolve-src.mts";
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const { aiContract, inspectPlan, validatePlan } = await import("../src/design-system/ai-policy.ts");
const { getComponent, searchComponents } = await import("../src/design-system/component-reference.ts");
const { componentNames } = await import("../src/design-system/component-docs.ts");

test("every registered name resolves to its own plan permissions and an existing source", () => {
  for (const [name, props] of Object.entries(aiContract.components)) {
    const info = getComponent(name);
    assert.equal(info.name, name);
    assert.equal(info.plan.registered, true);
    assert.deepEqual(info.plan.props, props);
    assert.equal(searchComponents(name, 1).components[0].name, name);
    const path = new URL(info.source).pathname.split("/blob/main/")[1];
    assert(readFileSync(new URL("../" + path, import.meta.url), "utf8").includes(name), name);
  }
  for (const guide of componentNames) {
    assert.equal(getComponent(guide).guide, guide);
    assert.equal(searchComponents(guide, 1).components[0].guide, guide);
  }
  for (const part of ["Avatar", "WheelPicker", "ToggleButton"]) {
    const info = getComponent(part);
    assert.equal(info.guide.replaceAll(" ", "").toLowerCase(), part.toLowerCase());
    assert(info.alsoUsedIn.length);
  }
  assert.equal(getComponent("AvatarImage").plan.registered, false);
  assert.equal(getComponent("AvatarImage").plan.props, null);
  assert.deepEqual(getComponent("DialogClose").plan.props, {});
  assert.throws(() => getComponent("__proto__"));
});

const tree = (...parts) => parts.reduceRight((child, component) =>
  child ? { component, children: [child] } : { component }, null);

test("context follows each branch and cannot leak through siblings or a nested Select", () => {
  const plan = { kind: "pattern", children: [
    tree("Button", "Surface", "Button"),
    tree("Select", "SelectTrigger", "SelectItem"),
    tree("Select", "SelectContent", "Select", "SelectItem"),
    tree("Select", "SelectContent", "SelectGroup", "SelectItem"),
    tree("SelectItem"),
    tree("ButtonGroup", "Button"),
    tree("Select"),
  ] };
  assert.deepEqual(inspectPlan(plan).diagnostics.map(d => [d.code, d.path]), [
    ["NESTED_BUTTON", "children[0].children[0].children[0]"],
    ["SELECT_CONTEXT", "children[1].children[0].children[0]"],
    ["SELECT_CONTEXT", "children[2].children[0].children[0].children[0]"],
    ["SELECT_CONTEXT", "children[4]"],
  ]);
  assert.throws(() => validatePlan(plan), /NESTED_BUTTON/);
  const fragment = JSON.parse(readFileSync(new URL("../plans/studio/menu-focus.json", import.meta.url)));
  validatePlan(fragment);
  assert.throws(() => validatePlan({ kind: "page", children: fragment.children }), /SELECT_CONTEXT/);
});

test("report independent errors without admitting unregistered fields, props or tokens", () => {
  const report = inspectPlan({ kind: "page", children: [
    { component: "Button", style: {}, props: { size: "huge", className: "p-0" } },
    { component: "constructor", children: [null] },
    { component: "SelectTrigger", props: { size: "medium" } },
  ] });
  assert.equal(report.allowed, false);
  assert.equal(report.truncated, false);
  assert.deepEqual(report.diagnostics.map(d => d.path), [
    "children[0].style", "children[0].props.className", "children[0].props.size",
    "children[1].component", "children[2].props.size", "children[2]",
  ]);
  assert.deepEqual(report.diagnostics[2].allowedValues, aiContract.components.Button.size);
  assert.deepEqual(report.diagnostics[4].allowedValues, []);
  const tokens = inspectPlan({ kind: "component", tokens: { padding: "4px", borderRadius: "--ds-text-ui-xs" } });
  assert.deepEqual(tokens.diagnostics.map(d => d.path), ["tokens.padding", "tokens.borderRadius"]);
  const many = inspectPlan({ kind: "page", children: Array(1000).fill(null) });
  assert(!many.allowed && many.truncated && many.diagnostics.length < 1000);
  const deep = { kind: "pattern", children: [tree(...Array(33).fill("Surface"))] };
  assert.throws(() => validatePlan(deep), /32 levels/);
});

test("CLI rejects duplicate fields before JSON parsing can hide them, in both output modes", () => {
  const file = fileURLToPath(new URL("../scripts/check-ai.mts", import.meta.url));
  const input = '{"kind":"page","children":[{"component":"Unknown","component":"Button"}]}';
  for (const flags of [[], ["--json"]]) {
    const run = spawnSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", file, ...flags], { input, encoding: "utf8" });
    assert.equal(run.status, 1);
    if (flags.length) {
      const report = JSON.parse(run.stdout);
      assert.equal(report.allowed, false);
      assert.match(report.diagnostics[0].message, /Duplicate field/);
    } else assert.match(run.stderr, /Blocked: Duplicate field/);
  }
});
