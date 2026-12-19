import "./resolve-src.mts";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { posix } from "node:path";
import ts from "typescript";

const { componentNames, componentDocs, componentAnatomy } = await import("../src/design-system/component-docs.ts");
const { validatePlan } = await import("../src/design-system/ai-policy.ts");
const { registryFiles } = await import("../src/design-system/registry.ts");
const read = (file: string) => readFileSync(file, "utf8");
const scope: Record<string, string[]> = JSON.parse(read("specs/library-scope.json"));
const required: Record<string, number> = { webBase: 73, webPro: 76, nativeBase: 40, nativePro: 56, demos: 7 };
assert.deepEqual(new Set(Object.keys(scope)), new Set(Object.keys(required)), "Incomplete reference inventories");
const files = await registryFiles();
const install = new Set(files.map((file) => file.path));
assert.equal(install.size, files.length, "Duplicate registry file");
// A demo can work in the studio and still miss an internal dependency after installation.
const registryPaths = new Set([...install].map((path) => path.replace(/\.tsx?$/, "")));
registryPaths.add("lib/visionui-components.json");
for (const file of files) {
  for (const { fileName } of ts.preProcessFile(file.content).importedFiles) {
    if (!(fileName.startsWith("@/") || fileName.startsWith("."))) continue;
    const target = fileName.startsWith("@/")
      ? fileName.replace(/^@\/(?:components\/)?/, "")
      : posix.join(posix.dirname(file.path), fileName);
    assert(registryPaths.has(target), file.path + " uses an unshipped dependency " + fileName);
  }
}
const names = new Set(componentNames);
const samples = new Set<string>();
const study = "src/components/studio/";
for (const file of [
  "component-samples.tsx",
  ...readdirSync(study + "samples")
    .filter((path) => path.endsWith(".tsx"))
    .map((path) => "samples/" + path),
]) {
  const tree = ts.createSourceFile(file, read(study + file), ts.ScriptTarget.Latest, true);
  function visit(node: ts.Node) {
    if (ts.isPropertyAssignment(node) && ts.isObjectLiteralExpression(node.initializer)) {
      const props = node.initializer.properties.map((prop) => prop.name?.getText(tree));
      if (props.includes("usage") && props.includes("examples")) {
        const key = node.name.getText(tree).replace(/^["']|["']$/g, "");
        assert(!samples.has(key), "Duplicate sample for " + key);
        samples.add(key);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
}
assert.equal(names.size, componentNames.length, "Duplicate component in navigation");
assert.deepEqual(samples, names, "Documentation must have live usage and examples");
for (const name of componentNames) {
  const doc = componentDocs[name];
  assert(
    doc.description && doc.anatomy && doc.customize && doc.api.length && doc.foundations.length && doc.parts.length,
    "Missing documentation for " + name,
  );
  for (const related of doc.related) assert(names.has(related), "Missing related component " + related);
  if (doc.source.startsWith("studio/")) continue;
  assert(install.has("ui/" + doc.source + ".tsx"), "Registry missing " + name);
  const snippet = componentAnatomy(name);
  for (const [, source] of snippet.matchAll(/from "@\/components\/(ui\/[^"]+)"/g))
    assert(install.has(source + ".tsx"), name + " depends on missing registry file " + source);
}
// Type-check exactly what Copy code returns. Keep the virtual modules in
// memory so this test never writes or executes a generated example.
const examples = new Map(
  componentNames.map((name, index) => [
    process.cwd() + "/src/vision-example-" + index + ".tsx",
    { name, source: componentAnatomy(name) },
  ]),
);
const project = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
const { options } = ts.parseJsonConfigFileContent(project.config, ts.sys, process.cwd());
const host = ts.createCompilerHost(options);
const readFile = host.readFile.bind(host);
host.readFile = (file) => examples.get(file)?.source ?? readFile(file);
const program = ts.createProgram([...examples.keys()], options, host);
const invalid: string[] = [];
for (const [file, { name }] of examples) {
  const example = program.getSourceFile(file);
  assert(example, "Missing example for " + name);
  const primary = componentDocs[name].parts[0];
  let rendered = false;
  function inspect(node: ts.Node) {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText(example) === primary)
      rendered = true;
    ts.forEachChild(node, inspect);
  }
  inspect(example);
  assert(rendered, name + " must demonstrate its primary component " + primary);
  for (const error of [...program.getSyntacticDiagnostics(example), ...program.getSemanticDiagnostics(example)]) {
    const line = example.getLineAndCharacterOfPosition(error.start ?? 0).line + 1;
    invalid.push(name + " line " + line + " " + ts.flattenDiagnosticMessageText(error.messageText, " "));
  }
}
if (invalid.length) throw new Error(invalid.join("\n"));
for (const path of readdirSync("plans/studio").filter((file) => file.endsWith(".json"))) {
  try {
    validatePlan(JSON.parse(read("plans/studio/" + path)));
  } catch (e) {
    throw new Error("Invalid plan " + path, { cause: e });
  }
}
const pkg = JSON.parse(read("package.json"));
for (const name of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) {
  assert(!/^(?:@heroui(?:-pro)?\/|heroui(?:$|-))/.test(name), "Reference dependency: " + name);
}
for (const file of readdirSync("src", { recursive: true, encoding: "utf8" })) {
  if (/\.(tsx?|css|m?js)$/.test(file))
    assert.doesNotMatch(read("src/" + file), /["']@?heroui(?:-pro)?(?:\/|["'])/i, file);
}

// This reports candidates for functional review, never acceptance or visual parity.
const ids = new Set<string>(componentNames.map((name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-")));
const equivalent: Record<string, string> = {
  "text-area": "textarea",
  "date-time-picker": "date-and-time-picker",
  "progress-bar": "progress",
  modal: "dialog",
  segment: "segmented-control",
};
const pages = read(study + "navigation.tsx").match(/Pages:\s*\[([^\]]+)\]/)?.[1] ?? "";
console.log(names.size + " VisionUI entries with documentation, examples and valid references.");
console.log("Catalog candidates only. Interaction coverage requires separate tests.");
for (const [bucket, list] of Object.entries(scope)) {
  assert(list.length >= required[bucket], "Reference inventory shrank in " + bucket);
  assert.equal(new Set(list).size, list.length, "Duplicate in " + bucket);
  const missing = list.filter((item) =>
    bucket === "demos"
      ? !pages.toLowerCase().includes('"' + item.replaceAll("-", " ") + '"')
      : !ids.has(item) && !ids.has(equivalent[item]),
  );
  console.log(bucket, list.length - missing.length + "/" + list.length);
  if (process.argv.includes("--list")) console.log("  Remaining", missing.join(", ") || "none");
  assert.deepEqual(missing, [], "Missing entries in " + bucket + ": " + missing.join(", "));
}
