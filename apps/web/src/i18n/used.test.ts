import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { en as shared } from "@tokuly/i18n";
import { countsNotPassed } from "@tokuly/i18n/counts";
import { namedIn, unreadKeys } from "@tokuly/i18n/read-check";
import { describe, expect, it } from "vitest";

const en = import.meta.glob<{ default: object }>("./en/*.ts", { eager: true });
const ja = import.meta.glob<{ default: object }>("./ja/*.ts", { eager: true });

function sources(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return path.endsWith("/i18n") ? [] : sources(path);
    return /\.tsx?$/.test(name) && !name.includes(".test.") ? [readFileSync(path, "utf8")] : [];
  });
}

/**
 * Groups read by a code the server sends (`errorMessage` looks up `<namespace>:errors.<REASON>`),
 * so no source names them.
 */
const READ_BY_REASON = ["errors."];

// The shared strings have the same test in `packages/i18n/src/used.test.ts`.
describe("the web's own strings", () => {
  const named = namedIn(sources("src").join("\n"));
  it.each(Object.keys(ja))("%s has no key nobody reads", (file) => {
    const unread = unreadKeys(ja[file]?.default ?? {}, named).filter(
      (key) => !READ_BY_REASON.some((group) => key.startsWith(group)),
    );
    expect(unread).toEqual([]);
  });
  it("are read with a number wherever they have a singular, as the shared ones are", () => {
    const own = Object.entries(en).map(([path, file]) => [
      path.replace(/^.*\/|\.ts$/g, ""),
      file.default,
    ]);
    const english = { ...shared, ...Object.fromEntries(own) };
    expect(
      sources("src")
        .flatMap((code) => countsNotPassed(code, english))
        .join("\n"),
    ).toBe("");
  });
});
