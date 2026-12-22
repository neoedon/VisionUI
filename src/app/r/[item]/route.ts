import { componentsFromId } from "@/design-system/component-settings";
import { registryDigest, registryFiles, registryItem } from "@/design-system/registry";
import { edgeCacheHeaders, resolveConfigItem } from "@/lib/edge-cache";

/** Serves `/r/visionui.json` (default settings) and `/r/<encoded settings>.json` to the shadcn CLI. */
export async function GET(request: Request, ctx: RouteContext<"/r/[item]">) {
  const config = resolveConfigItem(request, (await ctx.params).item, ".json");
  if (config instanceof Response) return config;
  const components = componentsFromId(new URL(request.url).searchParams.get("c"));
  if (!components) return new Response("Invalid component settings", { status: 400 });
  const files = await registryFiles();
  if (process.env.NODE_ENV === "production" && registryDigest(files) !== process.env.VISIONUI_REGISTRY_DIGEST) {
    return new Response("Registry sources differ from the verified build.", {
      status: 503, headers: { "Cache-Control": "no-store" },
    });
  }
  return Response.json(registryItem(config, files, components), { headers: edgeCacheHeaders });
}
