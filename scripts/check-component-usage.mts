import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";

// A valid settings file cannot tell us whether the studio actually uses its components.
export function checkComponentUsage(names: readonly string[]) {
  const owners = new Map([
    ["kbd", "components/ui/misc.tsx"],
    ["input", "components/ui/input.tsx"],
    ["textarea", "components/ui/input.tsx"],
  ]);
  const providers: string[] = [];
  const consumers = new Set<string>();
  let searchShortcut = false;
  for (const path of readdirSync("src", { recursive: true, encoding: "utf8" })) {
    if (!/\.[jt]sx$/.test(path)) continue;
    const source = ts.createSourceFile(path, readFileSync("src/" + path, "utf8"), ts.ScriptTarget.Latest, true);
    function visit(node: ts.Node) {
      if (ts.isStringLiteralLike(node) && /\[&[^\]]*kbd\b/.test(node.text)) {
        assert.fail(path + ":" + (source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1)
          + " parent styles must not override Kbd");
      }
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "useComponentClass") {
        const [name] = node.arguments;
        if (name && ts.isStringLiteral(name)) consumers.add(name.text);
      }
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(source);
        const attrs = node.attributes.properties.filter(ts.isJsxAttribute);
        const attr = (name: string) => attrs.find(a => a.name.getText(source) === name);
        const location = path + ":" + (source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1);
        const type = attr("type")?.initializer;
        const upload = tag === "input" && type && ts.isStringLiteral(type) && type.text === "file"
          && attr("hidden") && !attr("hidden")?.initializer;
        if (!upload && (owners.has(tag) || ["select", "datalist", "label", "dialog", "progress"].includes(tag))) {
          assert.equal(path, owners.get(tag), location + " use a shared component instead of <" + tag + ">");
        }
        if (tag === "ComponentDefaults") providers.push(path);
        if (tag === "Kbd") {
          assert.ok(!attr("style") && !attr("className"), location + " Kbd styling belongs in the shared component");
          if (path === "components/foundations/library.tsx" && ts.isJsxElement(node.parent)) {
            searchShortcut ||= node.parent.children.some(child => ts.isJsxText(child) && child.text.trim() === "/");
          }
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  assert.ok(searchShortcut, "Foundations search must render / with Kbd");
  assert.deepEqual(providers, ["components/studio/theme-provider.tsx"], "Use the active theme across the workspace");
  for (const name of [...names, "Input text"]) assert.ok(consumers.has(name), "No settings consumer for " + name);
}
