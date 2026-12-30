// Run from the project root against a built, running Studio.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { openSync, closeSync, writeSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { chromium } from "playwright";
import { checkPeerControlEdges, largeTypeProfiles } from "./peer-control-edges.mjs";
import { checkStickyGuide } from "./component-guide-sticky.mjs";
import { exportCase } from "./standalone-export-case.mjs";

const themes = ["neutral", "stone", "gothic", "matcha", "butter", "y2k", "0009"];
const args = process.argv.slice(2);
const profiles = ["light-default", "light-manual", "dark-default", "dark-manual"];
const selectedProfile = args.find(arg => arg.startsWith("--case="));
if (selectedProfile) assert(profiles.includes(selectedProfile.slice(7)), "Invalid --case");
const selected = args.filter(arg => arg !== selectedProfile);
assert.equal(new Set(args).size, args.length, "Duplicate command-line argument");
assert(selected.every(t => themes.includes(t)), "Expected theme names: " + themes.join(", "));
const origin = process.env.STUDIO_ORIGIN || "http://127.0.0.1:3000";
const root = resolve(process.env.PARITY_OUTPUT || "output/playwright/standalone-regression");
await mkdir(root, { recursive: true });
const output = await mkdtemp(join(root, "run-"));
console.log("Visual regression results:", output);
const channel = process.env.CHROME_CHANNEL || "chromium";
const browser = await chromium.launch({ channel });
const results = [];
const workspace = await mkdtemp(join(tmpdir(), "visionui-regression-"));
const dependencies = join(workspace, "installed-dependencies");
let dependencyInputs;

async function installDependencies(project, log) {
  // Each case has fresh application sources and a cold Next build cache. Reuse
  // only installed packages from this run and only for byte-identical manifests.
  const inputs = await Promise.all(["package.json", "pnpm-lock.yaml"].map(f => readFile(join(project, f), "utf8")));
  if (dependencyInputs && inputs.every((value, i) => value === dependencyInputs[i])) {
    await rename(dependencies, join(project, "node_modules"));
    dependencyInputs = undefined;
  } else {
    await rm(dependencies, { recursive: true, force: true });
    dependencyInputs = undefined;
    const installation = spawnSync("pnpm", ["install", "--frozen-lockfile", "--ignore-scripts"], {
      cwd: project, stdio: ["ignore", log, log], timeout: 600000,
    });
    if (installation.error) throw installation.error;
    assert.equal(installation.status, 0, "Failed to install the ZIP's dependencies");
  }
  return inputs;
}

async function runCase(testCase, directory) {
  const project = await mkdtemp(join(workspace, "project-"));
  const state = join(directory, "studio-state.json");
  let server, stopped, inputs;
  const log = openSync(join(directory, "server.log"), "w");
  try {
    await exportCase(browser, origin, project, state, testCase);
    inputs = await installDependencies(project, log);
    const listener = createServer();
    listener.listen(0, "127.0.0.1");
    await once(listener, "listening");
    const port = listener.address().port;
    await new Promise(done => listener.close(done));
    server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-H", "127.0.0.1", "-p", String(port)], {
      cwd: project, stdio: ["ignore", log, log], env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    });
    stopped = once(server, "exit");
    const kit = "http://127.0.0.1:" + port;
    const css = await readFile(join(project, "public", "visionui-theme.css"), "utf8");
    const deadline = Date.now() + 120000;
    while (true) {
      assert(server.exitCode === null && server.signalCode === null && Date.now() < deadline, "Standalone startup failed");
      const response = await fetch(kit + "/visionui-theme.css", { signal: AbortSignal.timeout(3000) }).catch(() => null);
      if (response?.ok) {
        assert.equal(await response.text(), css);
        break;
      }
      await wait(200);
    }
    const env = { ...process.env, STUDIO_ORIGIN: origin, KIT_ORIGIN: kit, CHROME_CHANNEL: channel,
      SOFTWARE: "1", PARITY_PROFILE: testCase.manual ? "manual" : "default", EXPECTED_MODE: testCase.mode, STUDIO_TEST_STATE: state, AUDIT_DIR: directory };
    // Catalog coverage is mandatory. Filtering belongs to the single-project diagnostic.
    for (const key of ["FILTER", "SHARD", "NARROW"]) delete env[key];
    async function compareCatalog(settings) {
      await mkdir(settings.AUDIT_DIR, { recursive: true });
      const trace = openSync(join(settings.AUDIT_DIR, "comparison.log"), "w");
      try {
        const child = spawn(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "tests/standalone-visual.mjs", testCase.theme], {
          env: settings, stdio: ["ignore", "pipe", "pipe"], timeout: 15 * 60 * 1000,
        });
        for (const stream of ["stdout", "stderr"]) child[stream].on("data", chunk => {
          writeSync(trace, chunk);
          process[stream].write(chunk);
        });
        return (await once(child, "close"))[0];
      } finally {
        closeSync(trace);
      }
    }
    const enlarged = testCase.manual ? [] : await largeTypeProfiles(browser, origin, state);
    for (const width of [1520, 360]) {
      const settings = { ...env, AUDIT_DIR: join(directory, String(width)) };
      const guide = await checkStickyGuide(browser, origin, state, testCase, width);
      await mkdir(settings.AUDIT_DIR, { recursive: true });
      await writeFile(join(settings.AUDIT_DIR, "component-guide-sticky.json"), JSON.stringify(guide, null, 2));
      if (!testCase.manual) {
        const edges = await checkPeerControlEdges(browser, origin, state, testCase, width);
        await writeFile(join(settings.AUDIT_DIR, "peer-control-edges.json"), JSON.stringify(edges, null, 2));
        console.log("Alignment Lab border boxes:", JSON.stringify(edges));
        for (const profile of enlarged) {
          const rows = await checkPeerControlEdges(browser, origin, profile.state, testCase, width, profile);
          for (const [index, row] of rows.entries()) {
            assert.equal(row.size, edges[index].size);
            for (const control of ["select", "button"]) {
              assert(parseFloat(row[control].fontSize) > parseFloat(edges[index][control].fontSize),
                `Expected a larger ${control} label: ${JSON.stringify(row)}`);
            }
          }
          await writeFile(join(settings.AUDIT_DIR, "peer-control-edges-" + profile.density + ".json"), JSON.stringify(rows, null, 2));
        }
      }
      if (width === 360) settings.NARROW = "1";
      if (await compareCatalog(settings) !== 0) {
        // A separate, cold browser can verify whether a pixel-only discrepancy
        // repeats. Preserve both attempts. A CSS/geometry or runtime error is final.
        const evidence = join(settings.AUDIT_DIR, testCase.theme);
        const completion = await readFile(join(evidence, "complete.json"), "utf8").catch(error => {
          if (error.code === "ENOENT") throw Error("Catalog comparison stopped early. See " + join(settings.AUDIT_DIR, "comparison.log"));
          throw error;
        });
        const complete = JSON.parse(completion);
        const rows = (await readFile(join(evidence, "results.jsonl"), "utf8")).trim().split("\n").map(row => JSON.parse(row));
        assert.equal(rows.length, complete.routes);
        assert.equal(complete.pageErrors.length, 0);
        assert(rows.every(row => row.metrics === 0 && row.geometry && row.compositorReview !== "failed"));
        const differences = rows.filter(row => row.pixels && !row.compositorReview);
        assert(differences.length && differences.every(row => /^(components|templates)\/[a-z0-9-]+$/.test(row.path)));
        const filter = "^(" + differences.map(row => row.path).join("|") + ")$";
        const fresh = join(settings.AUDIT_DIR, "fresh-browser");
        assert.equal(await compareCatalog({ ...settings, FILTER: filter, AUDIT_DIR: fresh }), 0, "Fresh browser did not match");
        const confirmed = (await readFile(join(fresh, testCase.theme, "results.jsonl"), "utf8")).trim().split("\n").map(row => JSON.parse(row));
        assert.deepEqual(confirmed.map(row => row.path).sort(), differences.map(row => row.path).sort());
        for (const row of confirmed) {
          assert(!row.pixels && !row.metrics && row.geometry, "Fresh capture must be pixel-identical");
          const original = differences.find(previous => previous.path === row.path);
          for (const key of ["width", "height", "count", "nodes"])
            assert.equal(row[key], original[key], row.path + " fresh capture changed " + key);
        }
      }
    }
  } finally {
    if (server && server.exitCode === null && server.signalCode === null) {
      server.kill("SIGTERM");
      await stopped;
    }
    closeSync(log);
    if (inputs) {
      await rename(join(project, "node_modules"), dependencies);
      dependencyInputs = inputs;
    }
    await rm(state, { force: true });
    await rm(project, { recursive: true, force: true, maxRetries: 3 });
  }
}

try {
  for (const theme of selected.length ? selected : themes) {
    for (const mode of ["light", "dark"]) for (const manual of theme === "0009" ? [false] : [false, true]) {
      const label = [theme, mode, manual ? "manual" : "default"].join("-");
      if (selectedProfile && label !== theme + "-" + selectedProfile.slice(7)) continue;
      const directory = join(output, label);
      await mkdir(directory);
      console.log(label);
      try {
        await runCase({ theme, mode, manual }, directory);
        results.push({ label, passed: true });
      } catch (error) {
        console.error(label, error.message);
        results.push({ label, passed: false, error: error.message });
      }
      await writeFile(join(output, "summary.json"), JSON.stringify(results, null, 2));
    }
  }
} finally {
  await browser.close();
  await rm(workspace, { recursive: true, force: true, maxRetries: 3 });
}
assert(results.every(result => result.passed), "See " + output);
