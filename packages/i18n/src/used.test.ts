import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { countsNotPassed } from "./counts";
import { en, ja, NAMESPACES } from "./index";
import { namedIn, unreadKeys } from "./read-check";

/** Where the shared strings are read: both apps, the studio and the packages they share. */
const READERS = [
  "../../apps/web/src",
  "../../apps/mobile/app",
  "../../apps/mobile/src",
  "../../apps/studio/src",
  "../core/src",
  "../secret-talk/src",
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

// The web's own namespaces have the same test in `apps/web/src/i18n/used.test.ts`.
describe("the shared strings", () => {
  const named = namedIn(READERS.flatMap(sources).join("\n"));
  it.each([...NAMESPACES])("%s has no key nobody reads", (namespace) => {
    if (namespace === "errors") return;
    const unread = unreadKeys(ja[namespace], named).filter(
      (key) => !READ_BY_VALUE.some((group) => key.startsWith(group) || key.includes(`.${group}`)),
    );
    expect(unread).toEqual([]);
  });
  // The web's sources read its own namespaces too: `apps/web/src/i18n/used.test.ts`.
  it("are read with a number wherever they have a singular", () => {
    const readers = READERS.filter((path) => path !== "../../apps/web/src").flatMap(sources);
    expect(readers.flatMap((code) => countsNotPassed(code, en)).join("\n")).toBe("");
  });
  it("are found when the number was made into a text first", () => {
    const strings = { shorts: { uses_one: "", uses_other: "" } };
    expect(countsNotPassed('t("uses", { count: compactCount(n, "en") })', strings)).toHaveLength(1);
    expect(countsNotPassed('t("uses", { count: n, formatted: compactCount(n) })', strings)).toEqual(
      [],
    );
  });
});
