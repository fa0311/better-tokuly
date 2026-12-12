import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ja = import.meta.glob<{ default: object }>("./ja/*.ts", { eager: true });

/** Every leaf key, plural suffixes folded. */
function keys(strings: object, prefix = ""): string[] {
  return Object.entries(strings).flatMap(([key, value]) =>
    value && typeof value === "object"
      ? keys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`.replace(/_(zero|one|two|few|many|other)$/, "")],
  );
}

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

// A key is read when the web's code names it whole, or names one of its groups followed by a
// template part (`t(\`nav.${id}\`)`). Heuristic, but a key that matches neither is read by nothing.
describe("the web's own strings", () => {
  const code = sources("src").join("\n");
  it.each(Object.keys(ja))("%s has no key nobody reads", (file) => {
    const unread = [...new Set(keys(ja[file]?.default ?? {}))].filter((key) => {
      if (code.includes(key) || READ_BY_REASON.some((group) => key.startsWith(group))) return false;
      const parts = key.split(".");
      for (let end = parts.length - 1; end > 0; end -= 1) {
        if (code.includes(`${parts.slice(0, end).join(".")}.\${`)) return false;
      }
      return true;
    });
    expect(unread).toEqual([]);
  });
});
