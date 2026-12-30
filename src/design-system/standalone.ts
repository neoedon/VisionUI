import { basePath, pagesBuild } from "@/lib/studio-path";
import { strToU8, zipSync } from "fflate";
import { installedComponents } from "./component-install";
import { fontStylesheets } from "./config";
import { tailwindTheme } from "./theme";
import { themeJson } from "./theme-export";
import { themePreset, type SavedTheme } from "./theme-library";
import { generateThemeCss } from "./tokens";

export async function standaloneZip(theme: SavedTheme) {
  const response = await fetch(pagesBuild ? basePath + "/downloads/starter.json" : "/r/visionui.json?starter=1", { cache: "no-store" });
  if (!response.ok) throw Error("Cannot load VisionUI sources");
  const files: Record<string, string> = await response.json();
  if (!files["src/app/preview/page.tsx"] || !files["src/components/studio/component-samples.tsx"] || !files["src/components/ui/component-defaults.tsx"] || !files["src/app/weekly-report.tsx"] || !files["src/app/page.tsx"] || !files["package.json"]) {
    throw Error("Incomplete VisionUI sources");
  }
  const { config, components } = theme;
  const preset = themePreset(theme);
  files["theme.json"] = themeJson(theme);
  files["src/lib/visionui-components.json"] = JSON.stringify(installedComponents(config, components, preset?.id), null, 2);
  files["src/app/preview/data.json"] = JSON.stringify({ config, brandName: theme.brandName, mark: theme.logos?.mark ?? null });
  files["src/app/display.json"] = JSON.stringify({ mode: config.mode, fonts: fontStylesheets(config) }, null, 2);
  files["src/app/globals.css"] = ['@import "tailwindcss" source("../");', tailwindTheme].join("\n\n");
  // Serve theme declarations verbatim, matching the live Studio stylesheet.
  // CSS optimization can quantize translucent colors to 8-bit hex alpha.
  files["public/visionui-theme.css"] = generateThemeCss(config);
  files["README.md"] = `# VisionUI standalone

This project starts in ${config.mode} mode with the ${preset?.name ?? "default"} component appearance.
The home page includes the Weekly report form from Studio. It sends no email.
Open /preview to browse every component and template or visit /preview#components/button
and /preview#templates/login-card directly. Use browser Back to leave a full workspace.
The preview includes the active brand name and mark. Remove src/app/preview and its
home page link before publishing if you only want to ship your own screens.

Run with Node.js 24 and pnpm from this directory.

    pnpm install --frozen-lockfile --ignore-scripts
    pnpm dev

For production use pnpm build and pnpm start. The app runs independently of Studio.
The configured fonts load from the URLs in src/app/display.json. Allow those URLs
or self-host the same font files and weights. Use the dark class on the document
root for dark mode. Remove it for light mode.

Keep src/components/ui, src/lib, the global Tailwind stylesheet, public/visionui-theme.css, the theme and font links
and the @/* path mapping together when integrating into an existing project.
The component snapshot includes manual choices and any preset-specific behavior.
Use matching versions of the supplied components and stylesheet.

The root theme.json is a backup for Studio import. It can include private brand
text and logos. Keep it out of public assets. Changes to this backup do not
update the running project. Export a fresh project after changing Studio settings.
`;
  const entries = Object.entries(files).map(([path, text]) => {
    if (!/^[a-zA-Z0-9_./-]+$/.test(path) || path.startsWith("/") || path.includes("..") || typeof text !== "string") {
      throw Error("Invalid project file");
    }
    return [path, strToU8(text)];
  });
  return zipSync(Object.fromEntries(entries), { level: 6 });
}
