import { previewSources } from "./preview-sources";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import manifest from "../../package.json" with { type: "json" };
import type { registryFiles } from "./registry";

// Serve only public build inputs. Personal brand data and settings are added in
// the browser, so a download never puts a draft or its logos in a request URL.
export async function starterSources(files: Awaited<ReturnType<typeof registryFiles>>) {
  const read = (name: string) => readFile(join(process.cwd(), name), "utf8");
  const [license, lock, tsconfig, page, previews] = await Promise.all([
    read("LICENSE"), read("pnpm-lock.yaml"), read("tsconfig.json"), read("src/components/studio/weekly-report.tsx"), previewSources(),
  ]);
  const { dependencies, devDependencies, packageManager } = manifest;
  return {
    ...previews,
    ...Object.fromEntries(files.map(({ path, type, content }) => [
      (type === "registry:ui" ? "src/components/" : "src/") + path, content,
    ])),
    "src/app/weekly-report.tsx": page,
    "src/app/page.tsx": `import { Link } from "@/components/ui/navigation";
import { Surface } from "@/components/ui/surface";
import WeeklyReport from "./weekly-report";

export default function Page() {
  return <Surface flow="reading"><WeeklyReport /><Link href="/preview">Explore components and templates</Link></Surface>;
}
`,
    "tsconfig.json": tsconfig,
    "pnpm-lock.yaml": lock,
    LICENSE: license,
    "package.json": JSON.stringify({
      name: "visionui-standalone", private: true, packageManager,
      scripts: { dev: "next dev", build: "next build", start: "next start" },
      dependencies, devDependencies,
    }, null, 2),
    "next.config.mjs": `export default {
  devIndicators: false,
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};
`,
    "src/app/layout.tsx": `import display from "./display.json";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={display.mode === "dark" ? "dark" : undefined}>
      <head>
        <link rel="stylesheet" href="/visionui-theme.css" />
        {display.fonts.map(href => <link key={href} rel="stylesheet" href={href} />)}
      </head>
      <body>{children}</body>
    </html>
  );
}
`,
  };
}
