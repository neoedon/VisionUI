// Run from the project root with Node 24. Only local source modules need JSX
// compilation. Static media needs Next's width and height shape for server rendering.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = pathToFileURL(process.cwd() + "/").href;
const require = createRequire(root + "package.json");
const hooks = registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/") || (name.startsWith(".") && context.parentURL?.startsWith(root + "src/"))) {
      const base = name.startsWith("@/") ? new URL(name.slice(2), root + "src/") : new URL(name, context.parentURL);
      const path = fileURLToPath(base);
      const file = [path, path + ".ts", path + ".tsx", path + "/index.ts"].find(existsSync);
      if (file) return next(file, context);
    }
    return next(name, context);
  },
  load(url, context, next) {
    if (url.startsWith(root + "src/") && /\.tsx?$/.test(url)) {
      const { outputText } = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
        fileName: url,
        compilerOptions: {
          target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
        },
      });
      return { format: "commonjs", shortCircuit: true, source: outputText };
    }
    if (url.startsWith(root) && /\.(png|svg)$/.test(url)) {
      const data = readFileSync(new URL(url));
      const svg = url.endsWith(".svg");
      const asset = {
        src: "/" + url.split("/").at(-1),
        width: svg ? Number(data.toString().match(/width="(\d+)"/)[1]) : data.readUInt32BE(16),
        height: svg ? Number(data.toString().match(/height="(\d+)"/)[1]) : data.readUInt32BE(20),
      };
      return { format: "commonjs", shortCircuit: true, source: "module.exports=" + JSON.stringify(asset) };
    }
    return next(url, context);
  },
});
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { StudioShell } = require("@/components/studio/studio");
const { Stage } = require("@/components/studio/stage");
const { studioRoute, slug, workspaceName } = require("@/components/studio/navigation");
const { componentNames, componentDocs, componentPrompt } = require("@/design-system/component-docs");
const { componentSamples } = require("@/components/studio/component-samples");
const { guidance } = require("@/design-system/docs/guidance");
const { templates, matchingTemplates, templateParts, templateIndex } = require("@/design-system/template-catalog");
const { presetReferences, presetIndex } = require("@/design-system/preset-references");
hooks.deregister();

function render(path) {
  const view = studioRoute(path);
  const stage = createElement(Stage, { view, navigate: () => {}, entries: [] });
  const html = renderToStaticMarkup(createElement(StudioShell, { stars: 0 }, stage));
  assert(html.includes('data-platform="' + (view.native ? "native" : "web") + '"'), path);
  renders++;
  return html;
}

let renders = 0;
assert.deepEqual(Object.keys(guidance).sort(), [...componentNames].sort());
assert.equal(new Set(templates.map(t => t.name)).size, templates.length);
assert.equal(templates.length, 39);
const references = templates.flatMap(template => template.reference ? [template.reference] : []);
assert.equal(references.length, 27);
assert.equal(new Set(references).size, references.length);
assert.equal(new Set(Object.values(guidance).map(([practice]) => practice)).size, componentNames.length);
assert.equal(matchingTemplates("Prompt Input", "AI Chat").length, 2);
assert(matchingTemplates("DataGrid", "Table").some(t => t.name === "CRM"));
assert.equal(matchingTemplates("zzzz", "").length, 0);
for (const group of ["Tools", "AI Chat", "Login", "Form", "Settings", "Dashboard", "Table", "Content", "Gallery", "Shell"]) {
  assert(matchingTemplates("", group).length, group);
}
assert.equal(studioRoute("/#themes").item, presetIndex);
assert.equal(studioRoute("/#templates").item, templateIndex);
for (const page of ["customer-support", "recording-workspace"]) {
  for (const root of ["pages", "templates"]) assert(studioRoute("/#" + root + "/" + page + "/full").full);
}
const tabs = [
  ["Overview", ["Usage", "Best practices", "Anatomy", "Examples", "API Reference"]],
  ["Properties", ["Search properties", "active settings", "AI plan support", "Live preview", "React props"]],
  ["Accessibility", ["Manual checks", "Name and meaning", "Interaction", "Contrast and focus", "Review notes", "Copy review"]],
];

for (const native of [false, true]) {
  const suffix = native ? "/native" : "";
  const gallery = render("/#templates/all-templates" + suffix);
  for (const { name, plan, reference } of templates) {
    const path = "/#templates/" + slug(name) + suffix;
    const view = studioRoute(path);
    assert.deepEqual([workspaceName(view.tab), view.item, view.native], ["Templates", name, native]);
    if (!reference) {
      assert.deepEqual(studioRoute(path.replace("#templates/", "#pages/")), { ...view, legacyPages: true });
    }
    assert.equal(plan.kind, "page");
    assert(componentNames.some(key => templateParts.get(name).has(componentDocs[key].parts[0])), name);
    assert(gallery.includes("Preview " + name), name);
    const html = render(path);
    assert(html.includes("Copy prompt") && html.includes("Reuse") && html.includes(name), path);
  }
  for (const name of [presetIndex, ...presetReferences.map(item => item.name)]) {
    const path = "/#themes/" + slug(name) + suffix;
    assert.equal(studioRoute(path).item, name);
    const html = render(path);
    assert(!html.includes("astryx.atmeta.com"), path);
    if (name === presetIndex) {
      assert.equal(html.match(/<img /g)?.length, presetReferences.length, path);
      assert(html.includes("Apply preset"), path);
    } else {
      assert(html.includes("Revenue") && html.includes("Weekly report") && html.includes("Save preferences"), path);
      assert(!html.includes("Read-only reference"), path);
    }
  }
  for (const name of componentNames) {
    const base = "/#components/" + slug(name) + suffix;
    const prompt = componentPrompt(name, "light", native);
    for (const note of guidance[name]) assert(prompt.includes(note), name);
    for (const [tab, labels] of tabs) {
      const path = base + (tab === "Overview" ? "" : "/" + slug(tab));
      const view = studioRoute(path);
      assert.deepEqual([view.item, view.native], [name, native]);
      if (tab !== "Overview") assert.deepEqual(studioRoute(base + "?tab=" + slug(tab)), view);
      const html = render(path);
      const list = html.match(/<div [^>]*aria-label="Component documentation"[^>]*>[\s\S]*?<\/div>/)?.[0];
      assert(list?.includes('data-slot="segmented"') && list.includes('role="tablist"'), path);
      assert(list.includes("w-fit") && !list.includes("data-[state=active]:grow-2"), path);
      const triggers = list.match(/<button [^>]*role="tab"[^>]*>[^<]*<\/button>/g);
      assert.equal(triggers?.length, 3, path);
      assert(triggers.every(item => item.includes("max-w-max") && item.includes("px-(--ds-space-3)")), path);
      const panels = html.match(/<div [^>]*role="tabpanel"[^>]*>/g);
      for (const [title] of tabs) {
        const trigger = triggers.find(item => item.includes(">" + title + "<"));
        const id = trigger?.match(/ id="([^"]+)"/)?.[1];
        const target = trigger?.match(/ aria-controls="([^"]+)"/)?.[1];
        const panel = panels?.find(item => item.includes('id="' + target + '"'));
        assert(id && target && panel?.includes('aria-labelledby="' + id + '"'), path);
        assert.equal(trigger.includes('aria-selected="true"'), title === tab, path);
        assert.equal(panel.includes(' hidden='), title !== tab, path);
      }
      if (tab === "Overview") {
        const targets = [...html.matchAll(/data-topic="(example-[^"]+)"/g)].map(match => match[1]);
        assert.equal(targets.length, componentSamples[name].examples.length, path);
        assert.equal(new Set(targets).size, targets.length, path);
        for (const key of targets) {
          assert(html.includes('href="' + base.slice(1) + '/' + key + '"'), path);
          assert(html.includes('href="' + base.slice(1) + '/preview-' + key + '"'), path);
        }
      } else if (tab === "Properties") {
        if (componentSamples[name].examples.length) assert(html.includes("Preview example"), path);
        if (["Calendar", "Button", "Badge", "Input"].includes(name)) assert(html.includes("Copy JSON plan"), path);
      }
      for (const label of labels) assert(html.includes(label), path + " missing " + label);
    }
  }
}
console.log(renders + " server renders passed across component tabs, templates and interactive theme previews.");
