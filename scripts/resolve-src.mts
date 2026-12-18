import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

// The design-system modules use the app's `@/` alias and extensionless imports; map both for Node.
const src = new URL("../src/", import.meta.url);
registerHooks({
  resolve(specifier, context, next) {
    let url: URL | undefined;
    if (specifier.startsWith("@/")) url = new URL(specifier.slice(2), src);
    else if (/^\.\.?\//.test(specifier) && context.parentURL?.startsWith("file:") && !/\.[cm]?[jt]sx?$/.test(specifier)) url = new URL(specifier, context.parentURL);
    if (url) {
      const file = [".ts", ".tsx", "/index.ts"].map((ext) => fileURLToPath(url) + ext).find(existsSync);
      if (file) return next(pathToFileURL(file).href, context);
    }
    return next(specifier, context);
  },
});
