// Studio owns hash navigation. Capture its two entry documents from the
// verified production build; the Worker serves personalized HTTP routes.
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
const source = new URL(process.argv[2]);
const out = "out";
async function put(path: string, contents: string | Uint8Array) {
  const dest = join(out, path);
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, contents);
}
for (const [route, file] of [["", "index.html"], ["foundations", "foundations/index.html"], ["icon.svg", "icon.svg"], ["apple-icon.png", "apple-icon.png"], ["favicon.ico", "favicon.ico"],
  ["r/visionui.json?starter=1", "downloads/starter.json"], ["r/visionui.json", "r/visionui.json"],
  ["skill/visionui.md", "skill/visionui.md"]]) {
  const response = await fetch(new URL(route, source));
  if (!response.ok) throw Error(route + ": " + response.status);
  await put(file, new Uint8Array(await response.arrayBuffer()));
}
await cp(".next/static", join(out, "_next/static"), { recursive: true });
await cp("public", out, { recursive: true });
await put(".nojekyll", "");
const html = await readFile(join(out, "index.html"), "utf8");
if (!html.includes(source.pathname + "_next/static/")) throw Error("Build does not match the Pages base path.");
