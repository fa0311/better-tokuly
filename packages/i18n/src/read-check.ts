/**
 * Which strings no code reads, for the tests of the shared strings (`used.test.ts`) and of the web's
 * own (`apps/web/src/i18n/used.test.ts`).
 */

/** Every leaf key, plural suffixes folded; a list is one key (read whole, with `returnObjects`). */
function leaves(strings: object, prefix = ""): string[] {
  return Object.entries(strings).flatMap(([key, value]) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? leaves(value, `${prefix}${key}.`)
      : [`${prefix}${key}`.replace(/_(zero|one|two|few|many|other)$/, "")],
  );
}

/** The keys and the groups of keys a source names. */
export interface Named {
  keys: ReadonlySet<string>;
  /** `button` of `t(\`button.${state}\`)`. */
  groups: ReadonlySet<string>;
}

/**
 * Reads the names out of the code once: looking for each of thousands of keys in all of it takes
 * minutes on a small machine.
 */
export function namedIn(code: string): Named {
  const keys = new Set<string>();
  const groups = new Set<string>();
  for (const [name] of code.matchAll(/[\w-]+(?:\.[\w-]+)*(?:\.(?=\$\{))?/g)) {
    const into = name.endsWith(".") ? groups : keys;
    // What stands before it may be no part of the key (`${group}.title`, `nav.title` of a longer path).
    for (let rest = name.replace(/\.$/, ""); rest; ) {
      into.add(rest);
      const dot = rest.indexOf(".");
      rest = dot < 0 ? "" : rest.slice(dot + 1);
    }
  }
  return { keys, groups };
}

/**
 * The keys of `strings` that nothing reads: neither named whole, nor in a group named with a template
 * part after it. Heuristic, but a key that matches neither is read by nothing.
 */
export function unreadKeys(strings: object, { keys, groups }: Named): string[] {
  return [...new Set(leaves(strings))].filter((key) => {
    if (keys.has(key)) return false;
    const parts = key.split(".");
    for (let end = parts.length - 1; end > 0; end -= 1)
      if (groups.has(parts.slice(0, end).join("."))) return false;
    return true;
  });
}
