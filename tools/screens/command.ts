import { readFileSync } from "node:fs";

/** What `--only` looks at of a screen: its file in the catalogue, its area and its address. */
export interface Selectable {
  file: string;
  area: string;
  path: string;
}

/**
 * `--only`: areas (`notes`) or globs over the catalogue's files and addresses (`_app/notes.*`,
 * `/notes/*`). Nothing given means every screen.
 */
export function selects(pattern: string, screen: Selectable): boolean {
  const glob = new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`);
  return pattern === screen.area || glob.test(screen.file) || glob.test(screen.path);
}

export function wanted(only: string[], screen: Selectable): boolean {
  return !only.length || only.some((pattern) => selects(pattern, screen));
}

/** The patterns of `--only` that pick no screen at all: a typo would otherwise shoot nothing. */
export function unmatched(only: string[], screens: Selectable[]): string[] {
  return only.filter((pattern) => !screens.some((screen) => selects(pattern, screen)));
}

/** Every area, for the message about a pattern that picks nothing. */
export const areasOf = (screens: Selectable[]): string[] =>
  [...new Set(screens.map((screen) => screen.area))].sort();

/** The arguments of a `screens` command, taken out of `args` one by one; what is left goes on. */
export function options(args: string[]) {
  const take = (name: string): string | undefined => {
    const index = args.indexOf(`--${name}`);
    if (index < 0) return undefined;
    const [, value] = args.splice(index, 2);
    return value;
  };
  const flag = (name: string): boolean => {
    const index = args.indexOf(`--${name}`);
    if (index >= 0) args.splice(index, 1);
    return index >= 0;
  };
  /** `--only a,b --only c`: every pattern. */
  const only = (): string[] => {
    const patterns: string[] = [];
    for (let value = take("only"); value; value = take("only"))
      patterns.push(...value.split(",").filter(Boolean));
    return patterns;
  };
  return { take, flag, only };
}

/** `--help`: the comment a command's file begins with, which is its usage. True where that was asked for. */
export function helped(args: string[], file: URL): boolean {
  if (!args.includes("--help") && !args.includes("-h")) return false;
  const [, ...lines] = readFileSync(file, "utf8").split("\n");
  const end = lines.findIndex((line) => !line.startsWith("//"));
  console.log(
    lines
      .slice(0, end)
      .map((line) => line.replace(/^\/\/ ?/, ""))
      .join("\n"),
  );
  return true;
}
