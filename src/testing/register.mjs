// Lets Node's built-in test runner load the app's TypeScript: resolves the
// "@/" alias and imports written without a file extension.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const src = new URL("../", import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    const local = specifier.startsWith("@/")
      ? new URL(specifier.slice(2), src)
      : specifier.startsWith(".") && context.parentURL
        ? new URL(specifier, context.parentURL)
        : null;
    if (local && !existsSync(fileURLToPath(local))) {
      for (const extension of [".ts", ".tsx"]) {
        const file = new URL(local.href + extension);
        if (existsSync(fileURLToPath(file)))
          return nextResolve(file.href, context);
      }
    }
    return nextResolve(local?.href ?? specifier, context);
  },
});
