import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const url = new URL(process.argv[2] ?? "http://127.0.0.1:18787/mcp");
const client = new Client({ name: "visionui-verification", version: "1" });
await client.connect(new StreamableHTTPClientTransport(url));
try {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(tool => tool.name).sort(), ["get_rules", "get_template", "list_templates", "validate_plan"]);
  assert(tools.every(tool => tool.annotations.readOnlyHint));
  async function call(name, args = {}) {
    const response = await client.callTool({ name, arguments: args });
    assert(!response.isError, JSON.stringify(response.content));
    return JSON.parse(response.content[0].text);
  }
  const { contract, examples, rules, renderedControlCheck } = await call("get_rules");
  assert(contract.components.Button && rules.includes("嵌套卡片"));
  assert(renderedControlCheck.includes("SelectTrigger") && renderedControlCheck.includes("top and bottom edges"));
  const pairedControls = { kind: "pattern", children: [
    { component: "Select", children: [{ component: "SelectTrigger", children: [{ component: "SelectValue" }] }] },
    { component: "Button", text: "添加", props: { size: "medium" } },
  ] };
  const review = await call("validate_plan", { plan: pairedControls });
  assert(review.allowed && review.renderedControlCheck === renderedControlCheck);
  const listed = await call("list_templates");
  assert(listed.some(t => t.name.toLowerCase() === "canvas editor"));
  for (const name of ["Canvas editor", "Checkout wizard"]) {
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
