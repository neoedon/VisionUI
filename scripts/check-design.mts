import "./check-inputs.mts";
// Source verification for the maintained library. The untrusted input boundary
// stays JSON-only (validatePlan). TypeScript below is parsed, never evaluated.
import "./resolve-src.mts";
import "./check-bindings.mts";
import { checkRoutes } from "./design-routes.mts";
import { readPlan } from "./read-plan.mts";
import { badComponents, badCompositions } from "./design-fixtures.mts";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, lstatSync } from "node:fs";
import { posix } from "node:path";
import ts from "typescript";
import { checkVisualSource, unusedRenderers } from "./design-utilities.mts";

const { aiContract, validatePlan } = await import("../src/design-system/ai-policy.ts");
const { componentDocs, componentNames, componentAnatomy } = await import("../src/design-system/component-docs.ts");
const { registryFiles } = await import("../src/design-system/registry.ts");
const read = (path: string) => readFileSync(path, "utf8");
const registry = new Set((await registryFiles()).map((f) => f.path));
const docs = Object.values(componentDocs);
const registered = new Set([...Object.keys(aiContract.components), ...docs.flatMap((d) => d.parts)]);
const shell = new Set(
  "brand brand-image component-settings components-showcase copy-button credits customizer foundations navigation opening-header preview-background prompt-dialog recipe-actions section stage studio theme-manager theme-provider toolbar".split(
    " ",
  ),
);
const infrastructure = new Set([
  "app/layout.tsx",
  "app/page.tsx",
  "app/foundations/page.tsx",
  "app/marketing/compositions.tsx",
  "app/marketing/page.tsx",
  "components/color-swatch.tsx",
  ..."actions controls library panel preview studio variables"
    .split(" ")
    .map((n) => "components/foundations/" + n + ".tsx"),
]);
const studio = "components/studio/";
function layer(path: string) {
  if (path.startsWith("components/ui/")) {
    assert(registry.has(path.slice("components/".length)), "Component absent from registry: " + path);
    return "component";
  }
  if (path.startsWith(studio))
    return shell.has(path.slice(studio.length).replace(/\.tsx$/, "")) ? "shell" : "composition";
  if (infrastructure.has(path)) return "shell";
  if (/^(app\/(r|skill)\/\[item\]\/route|design-system\/(?:docs\/)?[\w-]+|lib\/[\w-]+)\.ts$/.test(path))
    return "support";
  throw Error("Unclassified source: " + path);
}
const paths = readdirSync("src", { recursive: true, encoding: "utf8" }).sort();
const files: string[] = [];
for (const path of paths) {
  const stat = lstatSync("src/" + path);
  assert(!stat.isSymbolicLink(), "Symlink under src: " + path);
  if (stat.isDirectory()) continue;
  if (
    [
      "app/theme.css",
      "app/globals.css",
      "app/icon.svg",
      "app/apple-icon.png",
      "app/favicon.ico",
      "components/studio/viaim-logo.svg",
      "lib/visionui-components.json",
    ].includes(path)
  )
    continue;
  assert(/\.tsx?$/.test(path), "Unreviewed stylesheet or source: " + path);
  layer(path);
  files.push("src/" + path);
}
const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, process.cwd());
const project = ts.createProgram([...files, "node_modules/next/image-types/global.d.ts"], options);
const checker = project.getTypeChecker();
const errors: string[] = [];
let compositions = 0,
  tags = 0,
  styles = 0;
const compositionTags = new Map<string, Set<string>>();
const shared = new Map([
  ["section", ["DocSection"]],
  ["brand-image", ["BrandAvatar"]],
  ["theme-provider", ["useTheme"]],
]);
const forbidden =
  /^(?:style|css|sx|class|classNames?|styles|tw|dangerouslySetInnerHTML|innerHTML|outerHTML|cssText|strokeWidth|fill|stroke|fontSize|backgroundColor|borderRadius|boxShadow|trackImage|wrapperClassName|contentClassName|data-slot)$/i;
const unsafe =
  /^(?:createElement|createElementNS|cloneElement|createPortal|jsx|jsxs|jsxDEV|setProperty|removeProperty|insertRule|replaceSync|insertAdjacentHTML|setAttribute|setAttributeNS|write|writeln|eval|Function|require)$/;
const rawStyle =
  /(?:\b(?:var|calc|rgba?|hsla?|oklch|color-mix)\s*\(|--(?:ds-|fg\b|primary\b|surface\b|neutral-)|^#[\da-f]{3,8}$|^\s*\d+(?:\.\d+)?(?:px|rem|em|vh|vw|ms)\s*$)/i;
function audit(src: ts.SourceFile, kind: string, file = src.fileName) {
  const composition = kind === "composition";
  const snippet = kind === "snippet";
  const imports = new Map<string, [string, string]>();
  const names = new Set<string>();
  const local = new Set<string>();
  const issue = (n: ts.Node, reason: string) => {
    const pos = src.getLineAndCharacterOfPosition(n.getStart(src));
    errors.push(file + ":" + (pos.line + 1) + ":" + (pos.character + 1) + " " + reason);
  };
  for (const statement of src.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name) local.add(statement.name.text);
    if (ts.isVariableStatement(statement))
      for (const decl of statement.declarationList.declarations)
        if (decl.initializer && ts.isArrowFunction(decl.initializer)) local.add(decl.name.getText(src));
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    const from = statement.moduleSpecifier.text;
    const binding = statement.importClause?.namedBindings;
    if (binding && ts.isNamedImports(binding))
      for (const part of binding.elements) {
        const original = (part.propertyName ?? part.name).text;
        imports.set(part.name.text, [from, original]);
        if (unsafe.test(original)) issue(part, "imperative renderer " + original);
      }
    if ((composition || snippet || kind === "component") && /\.(?:css|scss|sass|less)(?:\?|$)/i.test(from))
      issue(statement, "component-local stylesheet");
    if (kind === "component") {
      const local = from.startsWith(".")
        ? posix.join(posix.dirname(file), from).replace(/^src\/(components\/)?/, "")
        : from.replace(/^@\/(components\/)?/, "");
      if (
        !registry.has(local + ".tsx") &&
        !registry.has(local + ".ts") &&
        local !== "lib/visionui-components.json" &&
        ![
          "react",
          "radix-ui",
          "lucide-react",
          "class-variance-authority",
          "@tiptap/extensions",
          "@tiptap/react",
          "@tiptap/react/menus",
          "@tiptap/starter-kit",
          "culori",
          "marked",
          "lowlight",
        ].includes(from)
      )
        issue(statement, "unregistered component dependency " + from);
    }
    if (!(composition || snippet) || statement.importClause?.isTypeOnly) continue;
    if (
      from === "react" ||
      from === "lucide-react" ||
      from === "@/lib/civil-date" ||
      (from === "@/design-system/tokens" && file.endsWith("/sample-colors.ts")) ||
      (from === "@/design-system/guidelines" && file.endsWith("concentric-corners.tsx"))
    )
      continue;
    if (from.startsWith("@/components/ui/") && registry.has(from.slice(13) + ".tsx")) continue;
    const path = from.startsWith(".") ? posix.join(posix.dirname(file), from) : from.replace(/^@\//, "src/");
    if (path.startsWith("src/" + studio)) {
      const sourceName = path.slice(4 + studio.length);
      if (
        shared.has(sourceName) &&
        binding &&
        ts.isNamedImports(binding) &&
        binding.elements.every((p) => shared.get(sourceName)?.includes((p.propertyName ?? p.name).text))
      )
        continue;
      if (!shell.has(sourceName) && files.some((f) => f === path + ".tsx" || f === path + ".ts")) continue;
    }
    issue(statement, "unregistered dependency " + from);
  }
  function checkSpread(node: ts.JsxSpreadAttribute) {
    if (
      !project.getSourceFile(src.fileName) ||
      ts.isAsExpression(node.expression) ||
      ts.isTypeAssertionExpression(node.expression)
    )
      return issue(node, "unverified props spread");
    const inspect = (type: ts.Type): boolean => {
      if (type.isUnionOrIntersection()) return type.types.every(inspect);
      const props = type.getProperties();
      return (
        Boolean(type.flags & ts.TypeFlags.Object) &&
        !type.getStringIndexType() &&
        props.length > 0 &&
        props.every((p) => !forbidden.test(p.name) && !/ClassName$/.test(p.name))
      );
    };
    if (!inspect(checker.getTypeAtLocation(node.expression)))
      issue(node, "props spread contains visual or unresolved fields");
  }
  function visit(n: ts.Node, strict = composition || snippet) {
    if (
      ts.isFunctionDeclaration(n) &&
      ((file.endsWith("/stage.tsx") && ["Overview", "PatternSamples", "Content"].includes(n.name?.text ?? "")) ||
        (file.endsWith("/brand-image.tsx") && n.name?.text === "BrandAvatar"))
    )
      strict = true;
    if (ts.isCallExpression(n) || ts.isNewExpression(n)) {
      const target = n.expression.getText(src);
      const callee = target.split(".").at(-1)!;
      const lazyUI =
        kind === "component" &&
        n.expression.kind === ts.SyntaxKind.ImportKeyword &&
        n.arguments?.length === 1 &&
        ts.isStringLiteral(n.arguments[0]) &&
        /^\.\/[\w-]+$/.test(n.arguments[0].text) &&
        registry.has("ui/" + n.arguments[0].text.slice(2) + ".tsx");
      const clone =
        kind === "component" &&
        target === "React.cloneElement" &&
        n.arguments?.length === 2 &&
        ts.isObjectLiteralExpression(n.arguments[1]) &&
        n.arguments[1].properties.every(
          (p) =>
            (ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p)) &&
            ["id", "aria-invalid", "aria-describedby"].includes(p.name.getText(src).replace(/["']/g, "")),
        );
      const localWrite =
        target === "write" && checker.getSymbolAtLocation(n.expression)?.declarations?.some(ts.isBindingElement);
      if (
        (strict || kind === "component") &&
        !clone &&
        !localWrite &&
        !lazyUI &&
        (unsafe.test(callee) ||
          n.expression.kind === ts.SyntaxKind.ImportKeyword ||
          (ts.isElementAccessExpression(n.expression) && n.expression.expression.getText(src) !== "jumps") ||
          (strict && callee === "animate"))
      )
        issue(n, "unreviewed rendering call " + callee);
    }
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const name = n.tagName.getText(src);
      if (/^[a-z]/.test(name) && strict) issue(n, "raw element " + name);
      if (strict) {
        tags++;
        const [from, original] = imports.get(name) ?? ["", name];
        const symbol = !snippet && checker.getSymbolAtLocation(n.tagName);
        const dynamic =
          symbol &&
          symbol.declarations?.some((d) => {
            if (ts.isVariableDeclaration(d) && d.initializer) {
              const init = d.initializer;
              const candidates = ts.isConditionalExpression(init)
                ? [init.whenTrue, init.whenFalse]
                : ts.isElementAccessExpression(init) && ts.isArrayLiteralExpression(init.expression)
                  ? init.expression.elements
                  : ts.isElementAccessExpression(init) && ts.isObjectLiteralExpression(init.expression)
                    ? init.expression.properties.map((p) => (ts.isPropertyAssignment(p) ? p.initializer : p))
                    : [];
              return (
                candidates.length &&
                candidates.every((c) => {
                  const [owner, part] = imports.get(c.getText(src)) ?? ["", ""];
                  return owner === "lucide-react" || (owner.startsWith("@/components/ui/") && registered.has(part));
                })
              );
            }
            return (
              ts.isBindingElement(d) &&
              d.propertyName?.getText(src) === "icon" &&
              checker
                .getTypeAtLocation(n.tagName)
                .getCallSignatures()
                .some((sig) => sig.getDeclaration()?.getSourceFile().fileName.includes("react"))
            );
          });
        if (from.startsWith("@/components/ui/")) {
          names.add(original);
          if (!registered.has(original) && !parts.has(original)) issue(n, "unregistered UI export " + original);
        } else if (
          from === "lucide-react" ||
          name === "React.Fragment" ||
          dynamic ||
          ["DemoNotice.Provider", "CopyFeedback.Provider"].includes(name) ||
          local.has(name) ||
          (from.startsWith(".") && !/^[a-z]/.test(name)) ||
          (file.endsWith("/stage.tsx") && ["Library", "LivePreview"].includes(name)) ||
          (snippet && from.startsWith("@/components/studio/"))
        ) {
          // Local helpers are visited too, including JSX in callbacks and slots.
        } else issue(n, "raw or unregistered element <" + name + ">");
        for (const a of n.attributes.properties) {
          if (ts.isJsxSpreadAttribute(a)) checkSpread(a);
          else {
            const key = a.name.getText(src);
            const contract = aiContract.components[original];
            if (contract && Object.hasOwn(contract, key) && !a.initializer)
              issue(a, "missing " + original + "." + key + " value");
            if (contract && Object.hasOwn(contract, key) && a.initializer) {
              const value = ts.isJsxExpression(a.initializer) ? a.initializer.expression : a.initializer;
              const allowed = contract[key];
              function checkLiteral(expr: ts.Expression) {
                if (ts.isParenthesizedExpression(expr) || ts.isAsExpression(expr)) return checkLiteral(expr.expression);
                if (ts.isConditionalExpression(expr)) {
                  checkLiteral(expr.whenTrue);
                  checkLiteral(expr.whenFalse);
                } else if (ts.isStringLiteralLike(expr)) {
                  if (!allowed.includes(expr.text))
                    issue(expr, "unsupported " + original + "." + key + " value " + expr.text);
                } else if (!snippet) {
                  const type = checker.getTypeAtLocation(expr);
                  const alternatives = type.isUnion() ? type.types : [type];
                  if (
                    !alternatives.every(
                      (t) => t.flags & ts.TypeFlags.Undefined || (t.isStringLiteral() && allowed.includes(t.value)),
                    )
                  ) {
                    issue(expr, "unverified " + original + "." + key);
                  }
                }
              }
              if (value) checkLiteral(value as ts.Expression);
            }
            if (
              forbidden.test(key) ||
              /(?:ClassName|Style|Styles)$/.test(key) ||
              (from === "lucide-react" && !/^(?:key|aria-.*|role|title)$/.test(key))
            )
              issue(a, "visual override " + key);
          }
        }
      }
      if (["select", "datalist", "style"].includes(name) && (kind === "component" || strict))
        issue(n, "forbidden native element " + name);
    }
    if (strict) {
      if (ts.isAsExpression(n) && n.type.kind === ts.SyntaxKind.AnyKeyword) issue(n, "unverified any cast");
      if (ts.isTemplateExpression(n) && /--|var\(|calc\(/.test(n.head.text)) issue(n, "computed CSS");
      if (
        ts.isPropertyAccessExpression(n) &&
        /^(?:style|classList|className|innerHTML|outerHTML|cssText|adoptedStyleSheets|dataset)$/.test(n.name.text)
      )
        issue(n, "imperative styling " + n.name.text);
      if (
        ts.isStringLiteralLike(n) &&
        (rawStyle.test(n.text) ||
          (ts.isElementAccessExpression(n.parent) && (forbidden.test(n.text) || unsafe.test(n.text))))
      )
        issue(n, "CSS or imperative access in composition " + n.text.slice(0, 55));
      if (ts.isPropertyAssignment(n) || ts.isShorthandPropertyAssignment(n)) {
        const field = (ts.isComputedPropertyName(n.name) ? n.name.expression : n.name)
          .getText(src)
          .replace(/['"]/g, "");
        if (
          (forbidden.test(field) || /ClassName$/.test(field)) &&
          !(
            field === "style" &&
            ts.isPropertyAssignment(n) &&
            ts.isStringLiteral(n.initializer) &&
            ["currency", "percent", "decimal", "unit"].includes(n.initializer.text)
          )
        )
          issue(n, "indirect visual field " + field);
      }
    }
    ts.forEachChild(n, (child) => visit(child, strict));
  }
  visit(src);
  if (composition) {
    compositions++;
    compositionTags.set(file, names);
  }
  if (kind !== "snippet") styles += checkVisualSource(src, kind, issue, checker);
}
// Compound slots, icons and providers do not expand the untrusted JSON API.
const parts = new Set(["AppleIcon", "GooglePlayIcon"]);
for (const path of files) {
  const source = project.getSourceFile(path)!;
  assert(source, "Missing source " + path);
  if (!path.startsWith("src/app/")) {
    for (const d of [...project.getSyntacticDiagnostics(source), ...project.getSemanticDiagnostics(source)]) {
      const at = source.getLineAndCharacterOfPosition(d.start ?? 0);
      errors.push(path + ":" + (at.line + 1) + " " + ts.flattenDiagnosticMessageText(d.messageText, " "));
    }
  }
  audit(source, layer(path.slice(4)), path);
}
for (const name of componentNames) {
  const source = ts.createSourceFile(
    "example.tsx",
    componentAnatomy(name),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  assert.equal(source.parseDiagnostics.length, 0, "Malformed copy example " + name);
  audit(source, "snippet", "copy/" + name);
}
assert.deepEqual(unusedRenderers(), [], "Remove obsolete renderer contracts");
const plans = readdirSync("plans/studio", { recursive: true, encoding: "utf8" }).filter((p) => p.endsWith(".json"));
const planParts = new Map();
for (const path of plans) {
  const data = readPlan(read("plans/studio/" + path));
  planParts.set(path.slice(0, -5), data.children);
  try {
    validatePlan(data);
  } catch (error) {
    throw Error("Invalid plan " + path, { cause: error });
  }
}
checkRoutes(project.getSourceFile("src/components/studio/navigation.tsx")!, compositionTags, planParts);
assert.throws(() => readPlan('{"kind":"page","kind":"component"}'));
assert.throws(() => readPlan('{"props":{"mode":1,"mo\\u0064e":2}}'));
if (errors.length) {
  console.error(errors.join("\n"));
  throw Error(errors.length + " design violations");
}
console.log(
  files.length +
    " sources, " +
    compositions +
    " composition modules, " +
    componentNames.length +
    " copied examples, " +
    tags +
    " JSX uses, " +
    styles +
    " visual sites",
);

const sampleImport = 'import { Button } from "@/components/ui/button"; ';
function fixture(code: string, layer: string, reject: boolean) {
  const path = "fixture.tsx";
  const ast = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  assert.equal(ast.parseDiagnostics.length, 0, "Malformed fixture " + code);
  audit(ast, layer, path);
  const messages = errors.splice(0);
  assert.equal(messages.length > 0, reject, code + " → " + messages.join(", "));
}
fixture(sampleImport + '<Button variant="primary" />', "snippet", false);
fixture('<div className="grid gap-(--ds-space-2) text-fg" />', "component", false);
for (const source of badCompositions) fixture(sampleImport + source, "snippet", true);
for (const source of badComponents) fixture(source, "component", true);
console.log(
  plans.length + " plans, " + (badComponents.length + badCompositions.length + 2) + " invalid cases rejected",
);
