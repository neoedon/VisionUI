import "./resolve-src.mts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { posix } from "node:path";
import ts from "typescript";

const { componentFile, fields } = await import("../src/lib/component-options.ts");
const { componentId } = await import("../src/design-system/component-settings.ts");
const endpoint = new URL("/r/visionui.json", process.argv[2] ?? "http://127.0.0.1:3000");
type Item = {
  files: { type: string; path: string; content: string }[];
  dependencies: string[];
};
async function download(id = "") {
  const url = new URL(endpoint);
  if (id) url.searchParams.set("c", id);
  const response = await fetch(url);
  assert.equal(response.status, 200);
  const item: Item = await response.json();
  const files = new Map(
    item.files.map(({ path, type, content }) => [type === "registry:ui" ? "components/" + path : path, content]),
  );
  assert.equal(files.size, item.files.length, "Duplicate registry entry");
  const snapshot = files.get("lib/visionui-components.json");
  assert(snapshot);
  const paths = new Set(files.keys());
  files.delete("lib/visionui-components.json");
  return { files, paths, settings: JSON.parse(snapshot), dependencies: item.dependencies };
}

const installed = await download();
assert.deepEqual(installed.settings, componentFile({}));
const options = Object.fromEntries(
  Object.entries(fields).map(([name, parts]) => [
    name,
    Object.fromEntries(parts.map(({ label, choices }) => [label, Object.keys(choices)[0]])),
  ]),
);
const id = componentId(options);
const configured = await download(id);
const guide = new URL("/skill/visionui.md", endpoint);
guide.searchParams.set("c", id);
const skill = await fetch(guide);
assert.equal(skill.status, 200);
assert(
  (await skill.text()).includes(JSON.stringify(componentFile(options), null, 2)),
  "Missing customized defaults in the skill",
);
console.log(
  "Settings parameter length",
  id.length,
  "previously",
  Buffer.from(JSON.stringify(componentFile(options))).toString("base64url").length,
);
assert.deepEqual(configured.settings, componentFile(options));
assert.deepEqual(configured.files, installed.files);
assert.deepEqual(configured.dependencies, installed.dependencies);

// Resolve the same paths that the installer creates, including lazy imports.
let imports = 0;
for (const [path, source] of installed.files) {
  assert(source === readFileSync("src/" + path, "utf8"), "Source differs in " + path);
  for (const { fileName } of ts.preProcessFile(source, true, true).importedFiles) {
    if (fileName.startsWith(".") || fileName.startsWith("@/")) {
      const target = fileName.startsWith("@/") ? fileName.slice(2) : posix.join(posix.dirname(path), fileName);
      assert(
        ["", ".ts", ".tsx", ".json"].some((ext) => installed.paths.has(target + ext)),
        path + " imports missing " + fileName,
      );
      imports++;
    } else {
      const name = fileName
        .split("/")
        .slice(0, fileName.startsWith("@") ? 2 : 1)
        .join("/");
      assert(name === "react" || installed.dependencies.includes(name), path + " requires missing package " + name);
    }
  }
}
console.log(
  installed.paths.size,
  "registry files,",
  imports,
  "internal imports. Default and custom registry downloads and the configured skill passed.",
);
