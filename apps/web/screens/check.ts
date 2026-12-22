import { isScreen, WEB_SCREENS } from "./catalogue.ts";
import { routeFiles } from "./routes.ts";

/**
 * What is wrong with the catalogue against the route files: a file without an entry, an entry
 * without a file, an entry for a layout, a screen whose parameters it does not give. Needs no
 * browser and no server.
 */
export async function catalogueProblems(): Promise<string[]> {
  const routes = await routeFiles();
  const problems: string[] = [];
  const files = new Set(routes.map((route) => route.file));
  // The root route is not in the generator's list of nodes; it renders around everything.
  files.add("__root.tsx");
  for (const route of routes) {
    const entry = WEB_SCREENS[route.file];
    if (route.layout) {
      if (entry)
        problems.push(`${route.file}: a layout (found from the route tree) needs no entry`);
      continue;
    }
    if (!entry) {
      problems.push(`${route.file} (${route.path}): no entry in apps/web/screens/catalogue.ts`);
      continue;
    }
    if (!isScreen(entry)) continue;
    const declared = entry.params
      ? Object.keys(entry.params(new Proxy({}, deep) as never, entry.variants?.[0] ?? ""))
      : [];
    const missing = route.params.filter((param) => !declared.includes(param));
    if (missing.length)
      problems.push(`${route.file}: no value for ${missing.map((p) => `$${p}`).join(", ")}`);
  }
  for (const file of Object.keys(WEB_SCREENS))
    if (!files.has(file)) problems.push(`${file}: in the catalogue but no such route file`);
  return problems;
}

/** A stand-in world: every field, however deep, is there. Only the keys of what `params` returns are read. */
const deep: ProxyHandler<object> = { get: () => new Proxy({}, deep) };
