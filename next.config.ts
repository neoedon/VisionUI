import { execFileSync } from "node:child_process";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  poweredByHeader: false,
  // The registry route reads component source files at request time.
  outputFileTracingIncludes: { "/r/[item]": ["./src/components/ui/**", "./src/lib/**"] },
  partialPrefetching: true,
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
