import { type Entry, isScreen, type Screen, WEB_SCREENS } from "./catalogue.ts";
import type { RouteFile } from "./routes.ts";

/**
 * `--only`: areas (`notes`) or globs over route files and addresses (`_app/notes.*`, `/notes/*`).
 * Nothing given means every screen.
 */
export function selects(pattern: string, file: string, screen: Screen, path: string): boolean {
  const glob = new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`);
  return pattern === screen.area || glob.test(file) || glob.test(path);
}

export function wanted(only: string[], file: string, screen: Screen, path: string): boolean {
  return !only.length || only.some((pattern) => selects(pattern, file, screen, path));
}

/** The patterns of `--only` that pick no screen at all: a typo would otherwise shoot nothing. */
export function unmatched(only: string[], routes: RouteFile[]): string[] {
  const paths = new Map(routes.map((route) => [route.file, route.path]));
  const screens = (Object.entries(WEB_SCREENS) as [string, Entry][]).flatMap(([file, entry]) =>
    isScreen(entry) ? [{ file, screen: entry, path: paths.get(file) ?? "" }] : [],
  );
  return only.filter(
    (pattern) => !screens.some(({ file, screen, path }) => selects(pattern, file, screen, path)),
  );
}

/** Every area of the catalogue, for the message about a pattern that picks nothing. */
export const areas = (): string[] =>
  [
    ...new Set(
      Object.values(WEB_SCREENS).flatMap((entry) => (isScreen(entry) ? [entry.area] : [])),
    ),
  ].sort();
