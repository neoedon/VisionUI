import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const url = new URL(process.argv[2] ?? "http://127.0.0.1:18787/mcp");
const client = new Client({ name: "visionui-verification", version: "1" });
await client.connect(new StreamableHTTPClientTransport(url));
try {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(tool => tool.name).sort(), [
    "get_component", "get_rules", "get_template", "list_templates", "search_components", "validate_plan",
  ]);
  assert(tools.every(tool => tool.annotations.readOnlyHint));
  async function call(name, args = {}) {
    const response = await client.callTool({ name, arguments: args });
    assert(!response.isError, JSON.stringify(response.content));
    return JSON.parse(response.content[0].text);
  }
  const { contract, examples, rules, renderedControlCheck } = await call("get_rules");
  assert(contract.components.Button && rules.includes("嵌套卡片"));
  assert(renderedControlCheck.includes("SelectTrigger") && renderedControlCheck.includes("top and bottom edges"));
  const task = await call("search_components", { query: "选择语言，然后添加" });
  assert(task.components.some(item => item.name === "Select"));
  assert(task.components.some(item => item.name === "Button"));
  const parts = await call("search_components", { query: "select-trigger", limit: 1 });
  assert.deepEqual(parts.components.map(item => item.name), ["SelectTrigger"]);
  const trigger = await call("get_component", { name: "SelectTrigger" });
  assert.equal(trigger.guide, "Select");
  assert.deepEqual(trigger.plan.props, {});
  assert(trigger.react.api.some(row => row.prop === "SelectTrigger.size" && row.initial === "medium"));
  assert(trigger.plan.context.some(row => row.part === "SelectItem" && row.parents.includes("SelectGroup")));
  const tooltip = await call("get_component", { name: "Tooltip" });
  assert.equal(tooltip.plan.registered, false);
  assert.equal(tooltip.plan.props, null);
  for (const args of [{ name: "NotAComponent" }, { name: "constructor" }]) {
    assert((await client.callTool({ name: "get_component", arguments: args })).isError);
  }
  const group = await call("get_component", { name: "Button group" });
  const inline = await call("get_component", { name: "InlineSelect" });
  const button = await call("get_component", { name: "Button" });
  assert.deepEqual(button.plan.props, contract.components.Button);
  const cli = fileURLToPath(new URL("../scripts/check-ai.mts", import.meta.url));
  async function checkPlan(plan, expected) {
    const response = await client.callTool({ name: "validate_plan", arguments: { plan } });
    const report = response.structuredContent;
    assert.equal(!!response.isError, !!expected.length);
    assert.equal(report.allowed, !expected.length);
    assert.deepEqual(report.diagnostics.map(d => [d.code, d.path]), expected);
    for (const issue of report.diagnostics) {
      assert.equal(issue.severity, "error");
      assert(issue.suggestion && response.content[0].text.includes(issue.suggestion));
    }
    const run = spawnSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", cli, "--json"],
      { input: JSON.stringify(plan), encoding: "utf8" });
    assert.equal(run.status, expected.length ? 1 : 0, run.stderr);
    assert.deepEqual(JSON.parse(run.stdout), report);
    return report;
  }
  const page = (...children) => ({ kind: "page", children });
  await checkPlan(page({ component: "Button", children: [{ component: "Button", text: "保存" }] }),
    [["NESTED_BUTTON", "children[0].children[0]"]]);
  await checkPlan(page({ component: "SelectItem", text: "中文" }), [["SELECT_CONTEXT", "children[0]"]]);
  const invalid = await checkPlan(page({ component: "SelectTrigger", props: { size: "medium" } }),
    [["FIELD_NOT_ALLOWED", "children[0].props.size"], ["SELECT_CONTEXT", "children[0]"]]);
  assert.match(invalid.diagnostics[0].suggestion, /omit size.*medium/i);
  const adjacent = await checkPlan(page({ component: "InlineSelect" },
    { component: "Button", text: "添加", props: { size: "small" } }), []);
  assert.equal(adjacent.renderedControlCheck, renderedControlCheck);
  for (const doc of [trigger, group, inline, button]) {
    assert(doc.plan.examples.length);
    for (const plan of doc.plan.examples) await checkPlan(plan, []);
  }
  const pairedControls = { kind: "pattern", children: [
    { component: "Select", children: [{ component: "SelectTrigger", children: [{ component: "SelectValue" }] }] },
    { component: "Button", text: "添加", props: { size: "medium" } },
  ] };
  const review = await call("validate_plan", { plan: pairedControls });
  assert(review.allowed && review.renderedControlCheck === renderedControlCheck);
  const listed = await call("list_templates");
  assert(listed.some(t => t.name.toLowerCase() === "canvas editor"));
  for (const { name } of listed) {
    const plan = await call("get_template", { name });
    assert((await call("validate_plan", { plan })).allowed);
  }
  for (const plan of Object.values(examples)) assert((await call("validate_plan", { plan })).allowed);
  for (const plan of [
    { kind: "page", children: [{ component: "Button", props: { className: "p-0" } }] },
    { kind: "pattern", children: [{ component: "select" }] },
    { kind: "component", tokens: { padding: "0px" } },
    { kind: "component", tokens: { borderRadius: "--ds-text-ui-xs" } },
    { kind: "theme", config: {} },
  ]) assert.equal((await client.callTool({ name: "validate_plan", arguments: { plan } })).isError, true);
  const duplicate = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
    body: '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"validate_plan","arguments":{"plan":{"kind":"theme","kind":"page"}}}}' });
  assert.equal(duplicate.status, 400);
  assert.equal((await fetch(url, { method: "POST", headers: { Origin: "https://unrelated.example" } })).status, 403);
  console.log(listed.length + " templates; SDK handshake, tool discovery, approved and rejected plans verified at " + url);
} finally { await client.close(); }
