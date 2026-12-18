import { componentsFromId } from "@/design-system/component-settings";
import { registryFiles, registryItem } from "@/design-system/registry";
import { edgeCacheHeaders, resolveConfigItem } from "@/lib/edge-cache";

/** Serves `/r/visionui.json` (default settings) and `/r/<encoded settings>.json` to the shadcn CLI. */
export async function GET(request: Request, ctx: RouteContext<"/r/[item]">) {
  const config = resolveConfigItem(request, (await ctx.params).item, ".json");
  if (config instanceof Response) return config;
  const components = componentsFromId(new URL(request.url).searchParams.get("c"));
  if (!components) return new Response("Invalid component settings", { status: 400 });
  return Response.json(registryItem(config, await registryFiles(), components), { headers: edgeCacheHeaders });
}
