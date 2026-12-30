import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { visit } from "jsonc-parser";
import { z } from "zod";
import { aiContract, examples, formatDiagnostic, inspectPlan, validatePlan } from "../src/design-system/ai-policy";
import { getComponent, searchComponents } from "../src/design-system/component-reference";
import { peerControlHeightCheck } from "../src/design-system/guidelines";
import { templates } from "../src/design-system/template-catalog";
import { registryItem } from "../src/design-system/registry-item";
import { generateSkill } from "../src/design-system/skill";
import { requestedPreset } from "../src/design-system/component-install";
import { componentsFromId } from "../src/design-system/component-settings";
import { resolveConfigItem } from "../src/lib/edge-cache";
import files from "./generated/registry.json";
import rules from "./generated/rules.json";

const instructions = "Read get_rules first. Use search_components and get_component for usage and examples. Only plan.props grants writable props. Submit each plan to validate_plan and fix the reported paths. Verify geometry, states and contrast after rendering. Request missing capabilities from the maintainer.";
const result = (value) => ({ content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value) }] });
const structured = (data) => ({ ...result(data), structuredContent: data });
const readOnly = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };

function createServer() {
  const server = new McpServer({ name: "VisionUI", version: "1.1.0" }, { instructions });
  server.registerTool("get_rules", {
    description: "Read the project design rules, approved component props and semantic token slots.", annotations: readOnly
  }, () => result({ rules, renderedControlCheck: peerControlHeightCheck, contract: aiContract, examples: { page: examples.page, component: examples.component } }));
  server.registerTool("search_components", {
    description: "Find Studio components by name, part or task. Check registered before using a result in a plan.",
    inputSchema: { query: z.string().trim().min(1).max(128), limit: z.number().int().min(1).max(30).optional() },
    annotations: readOnly,
  }, ({ query, limit }) => structured(searchComponents(query, limit)));
  server.registerTool("get_component", {
    description: "Read a Studio component or part by name. See plan for permissions, composition and JSON examples. React examples are for reference only.",
    inputSchema: { name: z.string().trim().min(1).max(128) }, annotations: readOnly,
  }, ({ name }) => structured(getComponent(name)));
  server.registerTool("list_templates", {
    description: "List reviewed Studio templates.", annotations: readOnly
  }, () => result(templates.map(({ name, group, description }) => ({ name, group, description }))));
  server.registerTool("get_template", {
    description: "Read a validated Studio template plan by its listed name.", inputSchema: { name: z.string().max(128) }, annotations: readOnly
  }, ({ name }) => {
    const template = templates.find(item => item.name === name);
    if (!template) throw Error("Unknown template.");
    validatePlan(template.plan);
    return result(template.plan);
  });
  server.registerTool("validate_plan", {
    description: "Check a JSON plan against the Studio contract. Tool errors include diagnostic codes, node paths and fixes. A valid plan still needs rendered checks.", inputSchema: { plan: z.unknown() }, annotations: readOnly
  }, ({ plan }) => {
    const report = inspectPlan(plan);
    if (!report.allowed) {
      const messages = report.diagnostics.map(formatDiagnostic);
      if (report.truncated) messages.push("Additional errors omitted. Fix these and check again.");
      return { ...result(messages.join("\n")), isError: true, structuredContent: report };
    }
    return structured(report);
  });
  return server;
}

// Reject oversized/chunked requests and duplicate fields before JSON parsing can discard them.
async function readMessage(request) {
  const limit = 128 * 1024;
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let source = "", size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) { await reader.cancel(); throw new RangeError("Request too large"); }
    source += decoder.decode(value, { stream: true });
  }
  source += decoder.decode();
  const fields = [];
  visit(source, {
    onObjectBegin: () => fields.push(new Set()),
    onObjectEnd: () => fields.pop(),
    onObjectProperty(key) {
      const current = fields.at(-1);
      if (current.has(key)) throw Error("Duplicate field");
      current.add(key);
    },
  });
  return JSON.parse(source);
}

async function mcp(request) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin && origin !== "https://neoedon.github.io") return new Response(null, { status: 403 });
  let message;
  try { message = await readMessage(request); }
  catch (error) {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Invalid request body" } }, { status: error instanceof RangeError ? 413 : 400 });
  }
  const server = createServer();
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  try { return await transport.handleRequest(request, { parsedBody: message }); }
  finally { await server.close(); }
}

const worker = {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/mcp") return mcp(request);
    const route = /^\/(r|skill)\/([^/]+)$/.exec(url.pathname);
    if (!route || request.method !== "GET") return new Response("Not found", { status: 404 });
    const registry = route[1] === "r";
    const config = resolveConfigItem(request, route[2], registry ? ".json" : ".md");
    if (config instanceof Response) return config;
    const preset = requestedPreset(url.searchParams);
    const settings = componentsFromId(url.searchParams.get("c"));
    if (preset === null || !settings) return new Response("Invalid component settings", { status: 400 });
    return registry
      ? Response.json(registryItem(config, files, settings, preset?.id))
      : new Response(generateSkill(config, settings, preset?.id), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
  },
};

export default worker;
