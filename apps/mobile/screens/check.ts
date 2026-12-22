import { existsSync } from "node:fs";
import { join } from "node:path";
import { APP_SCREENS, isScreen } from "./catalogue.ts";
import { appRoot, screenFiles } from "./routes.ts";

/**
 * What is wrong with the catalogue against the files of `app/`: a file without an entry, an entry
 * without a file, an entry for a layout, a screen whose parameters it does not give, a web route
 * it names that the web does not have. Needs no device and no server.
 */
export function catalogueProblems(): string[] {
  const files = screenFiles();
  const problems: string[] = [];
  const webRoutes = join(appRoot, "..", "web", "src", "routes");
  for (const { file, path, params, layout } of files) {
    const entry = APP_SCREENS[file];
    if (layout) {
      if (entry) problems.push(`${file}: a layout needs no entry`);
      continue;
    }
    if (!entry) {
      problems.push(`${file} (${path}): no entry in apps/mobile/screens/catalogue.ts`);
      continue;
    }
    if (!isScreen(entry)) continue;
    for (const variant of entry.variants ?? [""]) {
      const declared = Object.keys(entry.params?.(new Proxy({}, deep) as never, variant) ?? {});
      const missing = params.filter((param) => !declared.includes(param));
      if (missing.length)
        problems.push(`${file}: no value for ${missing.map((p) => `[${p}]`).join(", ")}`);
      const web = typeof entry.web === "function" ? entry.web(variant) : entry.web;
      if (web && !existsSync(join(webRoutes, web.split("#")[0] ?? "")))
        problems.push(`${file}: its web route ${web} is not a file of apps/web/src/routes`);
    }
  }
  const known = new Set(files.map(({ file }) => file));
  for (const file of Object.keys(APP_SCREENS))
    if (!known.has(file)) problems.push(`${file}: in the catalogue but no such file under app/`);
  return problems;
}

/** A stand-in world: every field, however deep, is there. Only the keys of what `params` returns are read. */
const deep: ProxyHandler<object> = { get: () => new Proxy({}, deep) };
