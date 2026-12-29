import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { type Answers, answerOf } from ".";

const ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
const CORE = join(ROOT, "packages/core/src");

/** The table of every area that has one, with its name in the code. */
const tables = readdirSync(CORE).flatMap((area) => {
  const file = join(CORE, area, "answers.ts");
  try {
    readFileSync(file);
  } catch {
    return [];
  }
  return [{ area, file }];
});

const sourcesUnder = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory())
      return ["generated", "__tests__"].includes(entry.name) ? [] : sourcesUnder(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
const read = (paths: string[]) => paths.map((path) => ({ path, text: readFileSync(path, "utf8") }));

const APPS = {
  web: read(sourcesUnder(join(ROOT, "apps/web/src"))),
  app: read(sourcesUnder(join(ROOT, "apps/mobile/src"))),
};
/** Rules both apps draw from say their lines for both. */
const shared = read(sourcesUnder(CORE)).filter(
  ({ path }) => !path.endsWith("answers.ts") && !path.includes("/answers/"),
);

/**
 * Pages only the web has, for the staff: what they say has no other app to agree with
 * (`docs/product.md`).
 */
const STAFF = /\/admin[^/]*(\.tsx?$|\/)/;

/**
 * What is said of an action by hand. An error's words come from what went wrong (the server's, or a
 * rule of core that gives its reason), never from a key picked at the toast.
 */
const BY_HAND =
  /\btoast(?:\.(?:success|info|message|warning))?\(|\btoast\.error\(\s*(?:i18n\.)?t\(/;

async function tableOf(file: string): Promise<{ name: string; table: Answers }> {
  const [entry] = Object.entries((await import(file)) as Record<string, Answers>);
  if (!entry) throw new Error(`no table in ${file}`);
  return { name: entry[0], table: entry[1] };
}

describe.each(tables)("what $area says", ({ area, file }) => {
  it("is written in every language", async () => {
    const { table } = await tableOf(file);
    const missing: string[] = [];
    for (const language of ["ja", "en"]) {
      for (const line of Object.keys(table.lines)) {
        const { detail, step } = answerOf(table, line);
        for (const key of [line, detail, step].filter((each) => each !== undefined)) {
          const [path = "", namespace = table.namespace] = key.split(":").reverse();
          const catalogue = readCatalogue(language, namespace);
          if (!(await catalogue).has(path)) missing.push(`${language} ${namespace}:${path}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("is said by both apps", async () => {
    const { name, table } = await tableOf(file);
    const quiet: string[] = [];
    for (const client of ["web", "app"] as const) {
      const text = [
        ...APPS[client].filter(
          ({ text }) => text.includes(name) || (area === "copy" && text.includes("copyAndSay")),
        ),
        ...shared,
      ]
        .map((source) => source.text)
        .join("\n");
      for (const line of Object.keys(table.lines)) {
        const { only } = answerOf(table, line);
        // A line that is one client's alone, with the reason why, is not said by the other (which
        // may well show the same words in a place of their own).
        if (only && only.client !== client) {
          if (new RegExp(`${name},\\s*"${line.replaceAll(".", "\\.")}"`).test(text))
            quiet.push(`${client} says it after all: ${line}`);
        } else if (!text.includes(`"${line}"`)) quiet.push(`${client}: ${line}`);
      }
    }
    expect(quiet).toEqual([]);
  });

  it("comes from the table alone", () => {
    const own = Object.values(APPS)
      .flat()
      .filter(({ path }) => path.includes(`/src/features/${area}/`) && !STAFF.test(path))
      .filter(({ text }) => BY_HAND.test(text))
      .map(({ path }) => relative(ROOT, path));
    expect(own).toEqual([]);
  });
});

const catalogues = new Map<string, Promise<Set<string>>>();
/** The keys of a namespace, without what marks a plural. */
function readCatalogue(language: string, namespace: string): Promise<Set<string>> {
  const file = join(ROOT, "packages/i18n/src", language, `${namespace}.ts`);
  const known = catalogues.get(file);
  if (known) return known;
  const read = import(file).then((module: Record<string, unknown>) => {
    const keys = new Set<string>();
    const walk = (value: unknown, path: string) => {
      if (typeof value === "string") keys.add(path.replace(/_(zero|one|two|few|many|other)$/, ""));
      else
        for (const [key, each] of Object.entries(value ?? {}))
          walk(each, path ? `${path}.${key}` : key);
    };
    walk(Object.values(module)[0], "");
    return keys;
  });
  catalogues.set(file, read);
  return read;
}
