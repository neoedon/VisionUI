// Check the actual index / ref. Unstaged fixes cannot mask a broken snapshot.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";

const index = process.argv[2] === "index";
assert(index || process.argv[2] === "push");
const refs = index
  ? ["index"]
  : readFileSync(0, "utf8")
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => line.split(" ")[1])
      .filter((id) => !/^0+$/.test(id));
for (const ref of new Set(refs)) {
  const root = mkdtempSync(join(tmpdir(), "visionui-"));
  try {
    if (index) {
      execFileSync("git", ["checkout-index", "--all", "--prefix=" + root + "/"]);
    } else {
      assert(/^[0-9a-f]{40,64}$/.test(ref));
      const archive = execFileSync("git", ["archive", "--format=tar", ref], { maxBuffer: 128 * 1024 * 1024 });
      execFileSync("tar", ["-xf", "-", "-C", root], { input: archive });
    }
    symlinkSync(resolve("node_modules"), join(root, "node_modules"), "dir");
    execFileSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/check-release.mts"], {
      cwd: root,
      stdio: "inherit",
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
