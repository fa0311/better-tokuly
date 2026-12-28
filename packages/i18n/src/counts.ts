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
