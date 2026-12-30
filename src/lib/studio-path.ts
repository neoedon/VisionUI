/** Public paths for both a root installation and a GitHub project site. */
export const basePath = process.env.NEXT_PUBLIC_STUDIO_BASE_PATH ?? "";
export const pagesBuild = process.env.NEXT_PUBLIC_PAGES_BUILD === "true";
export const serviceOrigin = "https://visionui-mcp.neoedon.workers.dev";
export const mcpEndpoint = serviceOrigin + "/mcp";
