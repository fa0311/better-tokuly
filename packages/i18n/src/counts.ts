/**
 * Which counted English strings have no singular ("1 notes"), for the tests of the shared strings and of
 * the web's own. A count is a placeholder followed by a plural ("{{count}} new notes"); i18next takes
 * `_one` or `_other` by the `count` the code passes, whatever placeholder shows it.
 */
const COUNTED = /{{(\w+)}} (?:[a-z-]+ ){0,3}?([a-z]+s|people)\b/g;

/** A unit that stands beside its number ("days", "places visited"): a text that starts small, with a plural. */
const UNIT =
  /^(?!(?:your|this|vs|includes) )(?:[a-z]+ )?([a-z]+s)(?! (?:is|a|the)\b)(?: [a-z ]+)?$/;

/** Bounds and names: never one, or no number at all. */
const NOT_COUNTED = /^(max|min|most|minimum|name|names|actor|xp|rank|share|provider)$/;
/** Words that end like a plural and are none. */
const NO_PLURAL =
  /^(is|was|less|has|does|this|its|as|bonus|says|sends|sees|needs|wants|waits|sets|knows|leaves|arrives|switches|includes|who|address|proxies|yours|theirs|becomes|ones|ms)$/;

export function countsWithoutSingular(strings: object, prefix = ""): string[] {
  return Object.entries(strings).flatMap(([key, value]) => {
    const path = `${prefix}${key}`;
    if (typeof value !== "string")
      return value && typeof value === "object" ? countsWithoutSingular(value, `${path}.`) : [];
    if (key.endsWith("_one")) return [];
    if (key.endsWith("_other")) {
      const one = path.replace(/other$/, "one");
      return `${key.slice(0, -5)}one` in strings ? [] : [one];
    }
    const counted = [...value.matchAll(COUNTED)].some(
      ([, name = "", word = ""]) => !NOT_COUNTED.test(name) && !NO_PLURAL.test(word),
    );
    const unit = UNIT.exec(value)?.[1];
    return counted || (unit && !NO_PLURAL.test(unit)) ? [`${path}: ${value}`] : [];
  });
}

/** Whether `key` is a counted string of a namespace (`one`), a plain one (`plain`), or none of its own. */
function formOf(strings: object | undefined, key: string): "one" | "plain" | undefined {
  const parts = key.split(".");
  const last = parts.pop()!;
  const group = parts.reduce<unknown>(
    (at, part) => (at as Record<string, unknown> | undefined)?.[part],
    strings,
  );
  if (!group || typeof group !== "object") return undefined;
  return `${last}_one` in group ? "one" : last in group ? "plain" : undefined;
}

/** A count already made into a text ("1,234"): no number to i18next. Pass the number, and the text beside it. */
const FORMATTED = /\bcount:\s*(?:String|format\w*|compact\w*)\(/;

/** The arguments after the key, up to the call's own closing bracket. */
function restOfCall(code: string, from: number): string {
  let depth = 1;
  let at = from;
  for (; at < code.length && depth > 0; at += 1) {
    const char = code[at]!;
    if ("([{".includes(char)) depth += 1;
    else if (")]}".includes(char)) depth -= 1;
  }
  return code.slice(from, at);
}

/**
 * The calls of `t` in a source that read a counted English string without a `count` that is a number.
 * i18next finds no form for them and shows the key itself; `t` is not typed by key, so nothing else says so.
 * `english` is every namespace's strings; a source reads those it names (`ns:key`, `useTranslation("ns")`).
 * A key put together of parts (`kind.${kind}`) is not looked at: which of the group it reads is not in the source.
 */
export function countsNotPassed(code: string, english: Readonly<Record<string, object>>): string[] {
  const taken = [...code.matchAll(/useTranslation\(([^)]*)\)/g)].map(([, names]) => names).join();
  const named = Object.keys(english).filter((ns) => taken.includes(`"${ns}"`));
  const problems: string[] = [];
  for (const call of code.matchAll(/\bt\(\s*(["'`])((?:(?!\1)[^\\$])+)\1/g)) {
    const [, ns, key = ""] = /^(?:(\w+):)?(.*)$/s.exec(call[2]!) ?? [];
    const spaces = ns ? [ns] : named.length > 0 ? named : Object.keys(english);
    const forms = spaces.map((name) => formOf(english[name], key));
    // A namespace kept in a constant is not in the source: a key another one has plain says nothing.
    if (!forms.includes("one") || forms.includes("plain")) continue;
    const rest = restOfCall(code, call.index + call[0].length);
    if (
      !/\bcount(?=:|,| })|\.\.\./.test(rest) ||
      /\bcount:[^,}]*\bas never\b/.test(rest) ||
      FORMATTED.test(rest)
    )
      problems.push(`${call[2]}${rest.replace(/\s+/g, " ")}`);
  }
  return problems;
}
