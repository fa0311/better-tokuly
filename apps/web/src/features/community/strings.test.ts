import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ja from "@tokuly/i18n/ja/community";
import { describe, expect, it } from "vitest";

/** Every leaf of a strings file as "a.b.c". */
function paths(value: unknown, prefix = ""): string[] {
  if (typeof value === "string") return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    paths(child, prefix ? `${prefix}.${key}` : key),
  );
}

/** Every `.ts` / `.tsx` source of this feature (tests aside). */
function sources(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry.name) && !entry.name.includes(".test.") ? [path] : [];
  });
}

describe("community strings", () => {
  it("has every key the screens ask for", () => {
    // A plural key (`memberCount`) is defined as its forms (`memberCount_one`, `memberCount_other`).
    const known = new Set(paths(ja).flatMap((path) => [path, path.replace(/_(one|other)$/, "")]));
    const here = dirname(fileURLToPath(import.meta.url));
    const missing = sources(here).flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/\bt\(\s*"([A-Za-z0-9_.]+)"/g)]
        .map((match) => match[1] ?? "")
        .filter((key) => !known.has(key))
        .map((key) => `${file.slice(here.length + 1)}: ${key}`),
    );
    expect(missing).toEqual([]);
  });
});
