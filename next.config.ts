import { execFileSync } from "node:child_process";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_STUDIO_BASE_PATH ?? "",
  images: { unoptimized: process.env.NEXT_PUBLIC_PAGES_BUILD === "true" },
  cacheComponents: true,
  poweredByHeader: false,
  // The registry route reads component source files at request time.
  outputFileTracingIncludes: { "/r/[item]": [
    "./src/components/ui/**", "./src/lib/**", "./src/components/studio/**/*.tsx",
    "./src/components/studio/*.ts", "./src/components/studio/viaim-logo.svg", "./public/visionui.png",
    "./src/design-system/{config,foundation-values,guidelines,theme,tokens}.ts",
    "./LICENSE", "./pnpm-lock.yaml", "./tsconfig.json",
  ] },
  partialPrefetching: true,
  // Keep the same Tailwind entry point when building with next build --webpack.
  webpack(config) {
    config.module.rules.push({
      test: /[\\/]globals\.css$/,
      enforce: "pre",
      use: ["@tailwindcss/turbopack"],
    });
    return config;
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Run for direct Next builds as well as package scripts. Never regenerate
// protected inputs as a side effect of verification.
export default function config(phase: string): NextConfig {
  if (phase !== PHASE_PRODUCTION_BUILD) return nextConfig;
  const digest = execFileSync(
    process.execPath,
    ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/check-release.mts"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
  ).trim();
  if (!/^[0-9a-f]{64}$/.test(digest)) throw Error("Missing verified registry digest");
  return { ...nextConfig, env: { VISIONUI_REGISTRY_DIGEST: digest } };
}
