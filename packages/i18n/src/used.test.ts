import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ja, NAMESPACES } from "./index";

/** Every leaf key, plural suffixes folded; a list is one key (read whole, with `returnObjects`). */
function keys(strings: object, prefix = ""): string[] {
  return Object.entries(strings).flatMap(([key, value]) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? keys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`.replace(/_(zero|one|two|few|many|other)$/, "")],
  );
}

/** Where the shared strings are read: both apps, the studio and the packages they share. */
const READERS = [
  "../../apps/web/src",
  "../../apps/mobile/app",
  "../../apps/mobile/src",
  "../../apps/studio/src",
  "../core/src",
];

function sources(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory())
      return name === "node_modules" || name === "i18n" ? [] : sources(path);
    return /\.tsx?$/.test(name) && !name.includes(".test.") ? [readFileSync(path, "utf8")] : [];
  });
}

/**
 * Groups no source names whole, with what reads them:
 * - the `errors` namespace and every `errors.` group: a reason the server sends
 *   (`errors:<REASON>`, `<namespace>:errors.<REASON>`).
 * - `enums.` and `profileBook.`: a name of the API's enum values, the UNSPECIFIED ones included.
 */
const READ_BY_VALUE = ["errors.", "enums.", "profileBook."];

// A key is read when some reader names it whole, or names one of its groups followed by a
// template part (`t(\`button.${state}\`)`). Heuristic, but a key that matches neither is read by
// nothing. The web's own namespaces have the same test in `apps/web/src/i18n/used.test.ts`.
// Each key is looked for in all the readers' code, which is slow for the large namespaces: hence
// the time allowed.
describe("the shared strings", () => {
  const code = READERS.flatMap(sources).join("\n");
  it.each([...NAMESPACES])(
    "%s has no key nobody reads",
    (namespace) => {
      if (namespace === "errors") return;
      const unread = [...new Set(keys(ja[namespace]))].filter((key) => {
        if (code.includes(key)) return false;
        if (READ_BY_VALUE.some((group) => key.startsWith(group) || key.includes(`.${group}`)))
          return false;
        const parts = key.split(".");
        for (let end = parts.length - 1; end > 0; end -= 1) {
          if (code.includes(`${parts.slice(0, end).join(".")}.\${`)) return false;
        }
        return true;
      });
      expect(unread).toEqual([]);
    },
    60_000,
  );
});
