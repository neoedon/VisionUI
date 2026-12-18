import { componentsFromId } from "@/design-system/component-settings";
import { generateSkill } from "@/design-system/skill";
import { resolveConfigItem } from "@/lib/edge-cache";

/** Serves `/skill/visionui.md` (default settings) and `/skill/<encoded settings>.md` as a SKILL.md. */
export async function GET(request: Request, ctx: RouteContext<"/skill/[item]">) {
  const config = resolveConfigItem(request, (await ctx.params).item, ".md");
  if (config instanceof Response) return config;
  const components = componentsFromId(new URL(request.url).searchParams.get("c"));
  if (!components) return new Response("Invalid component settings", { status: 400 });
  return new Response(generateSkill(config, components), {
    // Guidance evolves between releases even when the theme URL is unchanged.
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, no-cache" },
  });
}
