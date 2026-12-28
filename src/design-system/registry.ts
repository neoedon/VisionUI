import { createHash } from "node:crypto";
import { installedComponents } from "./component-install";
import { type ComponentSettings } from "@/lib/component-options";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { type ThemeConfig, fontStylesheets } from "./config";
import { tailwindTheme } from "./theme";
import { themeVariables } from "./tokens";

/** Component files shipped by the registry, including shared color controls. */
const uiFiles = [
  "artboard", "map",
  "touch", "wheel",
  "audio",
  "copy-button", "writing", "code-highlight", "document-editor", "composer", "messaging",
  "collections", "layout",
  "charts",
  "overlays", "table", "cells",
  "navigation", "surface", "metrics", "rolling-number", "loading", "tags",
  "action-menu", "native-select", "list-box", "suggestions",
  "color-picker", "color-swatch",
  "form", "field-controls", "choice-group", "number-field", "button-group",
  "agenda", "calendar", "date-field", "date-picker", "popover",
  "accordion", "alert", "avatar", "badge", "brand-icons", "button", "card", "checkbox", "component-defaults", "dialog", "image-placeholder",
  "input", "label", "misc", "radio", "radio-group", "select", "separator", "slider", "switch", "tabs", "textarea", "tile-group", "tooltip",
];
const libFiles = ["civil-date", "control-state", "utils", "gradients", "component-options"];
const dependencies = ["lowlight", "marked", "@tiptap/react", "@tiptap/pm", "@tiptap/starter-kit", "@tiptap/extensions", "culori", "@types/culori", "class-variance-authority", "clsx", "lucide-react", "radix-ui", "tailwind-merge"];

type CssTree = { [selector: string]: string | CssTree };

/** Parses the small, well-formed subset of CSS in theme.ts into the nested object the registry format expects. */
function parseCss(source: string): CssTree {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0;
  const parseBlock = (): CssTree => {
    const tree: CssTree = {};
    let buffer = "";
    while (i < text.length) {
      const char = text[i++];
      if (char === "{") {
        const selector = buffer.trim().replace(/\s+/g, " ");
        tree[selector] = parseBlock();
        buffer = "";
      } else if (char === "}") {
        return tree;
      } else if (char === ";") {
        const colon = buffer.indexOf(":");
        if (colon > 0) tree[buffer.slice(0, colon).trim()] = buffer.slice(colon + 1).trim();
        buffer = "";
      } else {
        buffer += char;
      }
    }
    return tree;
  };
  return parseBlock();
}

export function registryItem(config: ThemeConfig, files: { path: string; type: string; content: string }[], components: ComponentSettings = {}, preset?: string) {
  // shadcn projects already declare the dark variant.
  const { "@theme inline": themeBlock, ...rules } = parseCss(tailwindTheme.replace(/@custom-variant[^;]*;/, ""));
  // Wildcard resets are dropped: an existing project keeps its Tailwind palette and only gains tokens.
  const theme = Object.fromEntries(
    Object.entries(themeBlock as Record<string, string>)
      .filter(([key]) => !key.includes("*") && key !== "--color-transparent" && key !== "--color-current")
      .map(([key, value]) => [key.replace(/^--/, ""), value]),
  );
  // A CSS @import can't follow Tailwind's, so fonts are loaded with links in the document head.
  const fontLinks = fontStylesheets(config).map((href) => `<link rel="stylesheet" href="${href}" />`).join("\n");
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "visionui",
    // Only theme items may overwrite the color variables shadcn init created.
    type: "registry:theme",
    title: "VisionUI",
    description: "The VisionUI design system: tokens, type, elevation and components for a shadcn/ui project.",
    dependencies,
    cssVars: {
      theme,
      ...themeVariables(config),
    },
    css: rules,
    docs: `VisionUI is installed. Use the ${config.mode} mode on the document root. Add these font links to your document head:\n\n${fontLinks}\n`,
    files: [...files, {
      path: "lib/visionui-components.json",
      type: "registry:lib",
      content: JSON.stringify(installedComponents(config, components, preset), null, 2),
    }],
  };
}

export function registryDigest(files: {path: string; type: string; content: string}[]) {
  return createHash("sha256").update(JSON.stringify(files)).digest("hex");
}

/** A production build is immutable. A development export must include edits since the last download. */
let filesPromise: ReturnType<typeof readRegistryFiles> | undefined;
export function registryFiles() {
  if (process.env.NODE_ENV === "development") return readRegistryFiles();
  filesPromise ??= readRegistryFiles().catch((error) => {
    filesPromise = undefined;
    throw error;
  });
  return filesPromise;
}

async function readRegistryFiles() {
  const read = (path: string) => readFile(join(process.cwd(), "src", path), "utf8");
  return Promise.all([
    ...uiFiles.map(async (name) => ({ path: `ui/${name}.tsx`, type: "registry:ui", content: await read(`components/ui/${name}.tsx`) })),
    ...libFiles.map(async (name) => ({ path: `lib/${name}.ts`, type: "registry:lib", content: await read(`lib/${name}.ts`) })),
  ]);
}
