import {
  HEADER_MENUS,
  HUB_ENTRIES,
  MAP_PANELS,
  NOTIFICATIONS,
  PRIMARY_ITEMS,
  parentLabel,
  type SectionParent,
  SUB_PAGES,
} from "./index";
import { SETTINGS_LABEL, type SettingsPage } from "./settings";
import type { Destination, IconName, Need, Tint, Words } from "./types";

/**
 * Finding the areas and the settings by what a person types: over the lists of this folder, on the
 * device, so the answer is there with the letter. What can be found is derived from the lists that
 * draw the navigation and the settings; nothing is listed a second time for the search.
 */

/** Something of the app itself that a text can point at. */
export interface Findable {
  id: string;
  /** i18next key of its name. */
  label: string;
  /** Keys of the other names it is shown under (the first sub-page of an area: "タイムライン" for ノート). */
  alsoNamed?: readonly string[];
  /** Key of a line that says what is inside. */
  hint?: string;
  keywords: Words;
}

/** A place the navigation leads to. */
export interface PlaceInApp extends Destination {
  tint: Tint;
  alsoNamed: readonly string[];
  /** Key of the name of what it belongs to (ノート, for its lists); none for what stands by itself. */
  within?: string;
}

/**
 * Every place the navigation leads to, once each: the primary items, the hub's entries, the
 * notifications, every sub-page, the pages of the header menus and the panels of the map.
 */
export function placesInApp(): PlaceInApp[] {
  const tintOf = (parent: string): Tint =>
    HUB_ENTRIES.find((entry) => entry.id === parent)?.tint ?? "sky";
  const below = (pages: Readonly<Partial<Record<SectionParent, readonly Destination[]>>>) =>
    Object.entries(pages).flatMap(([parent, list]) =>
      (list ?? []).map((page) => ({
        ...page,
        tint: tintOf(parent),
        within: parentLabel(parent as SectionParent),
      })),
    );
  const all: Omit<PlaceInApp, "alsoNamed">[] = [
    ...PRIMARY_ITEMS.map((item) => ({ ...item, tint: "sky" as const })),
    ...HUB_ENTRIES,
    { ...NOTIFICATIONS, tint: "pink" },
    ...below(SUB_PAGES),
    ...below(HEADER_MENUS),
    ...MAP_PANELS.map((panel) => ({
      ...panel,
      tint: "mint" as const,
      within: parentLabel("map"),
    })),
  ];
  // An area's own page is also the first of its sub-pages, often under another name: one place.
  const places = new Map<string, PlaceInApp>();
  for (const place of all) {
    const known = places.get(place.path);
    if (!known) places.set(place.path, { ...place, alsoNamed: [] });
    else if (place.label !== known.label)
      places.set(place.path, {
        ...known,
        alsoNamed: [...known.alsoNamed, place.label],
        keywords: {
          ja: [...known.keywords.ja, ...place.keywords.ja],
          en: [...known.keywords.en, ...place.keywords.en],
        },
      });
  }
  return [...places.values()];
}

/** An area or a setting as a line of the search: what it is called, what it belongs to and how it opens. */
export interface InApp<Open> extends Findable {
  icon: IconName;
  tint: Tint;
  /** Key of the name of what it belongs to: its area, or the settings. */
  within?: string;
  needs?: Need;
  open: Open;
}

/**
 * Everything of the app itself the search can find: the places of the navigation, then the pages of
 * the settings an app has (`rows`). What a viewer does not have is left out with `isShownTo`, the
 * rule the navigation and the settings follow. `open` says how the app opens each.
 */
export function everythingInApp<Row extends SettingsPage, Open>(
  rows: readonly Row[],
  open: { place(path: string): Open; setting(row: Row): Open },
): InApp<Open>[] {
  return [
    ...placesInApp().map(({ path, ...place }) => ({ ...place, id: path, open: open.place(path) })),
    ...rows.map((row) => ({
      id: `settings-${row.id}`,
      label: row.label,
      hint: row.hint,
      keywords: row.keywords,
      icon: row.icon,
      tint: row.tint,
      needs: row.needs,
      within: SETTINGS_LABEL,
      open: open.setting(row),
    })),
  ];
}

/** As letters are compared: full and half width, capitals, and katakana and hiragana are the same. */
function folded(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60))
    .replace(/[\s・、,]+/g, " ")
    .trim();
}

const foldedNames = new Map<string, string>();

/** A name or a word of the lists, folded once: every letter typed is compared with all of them. */
function foldedName(name: string): string {
  let known = foldedNames.get(name);
  if (known === undefined) {
    known = folded(name);
    foldedNames.set(name, known);
  }
  return known;
}

/** Written with spaces between its words: a match starts at a word, "in" is not in "clips in". */
const SPACED = /^[\p{Script=Latin}\p{Number}\p{Punctuation}\s]+$/u;

/** How well a name or a word answers `query`: 0 is the word itself, `undefined` not at all. */
function answering(query: string): (word: string) => number | undefined {
  // One letter starts many words and is inside nearly all of them.
  const inside = [...query].length > 1;
  const spaced = SPACED.test(query);
  return (word) => {
    if (word === query) return 0;
    if (word.startsWith(query)) return 1;
    if (!inside) return undefined;
    return (spaced ? ` ${word}`.includes(` ${query}`) : word.includes(query)) ? 2 : undefined;
  };
}

/** A name counts more than another word for it, and both more than the line under it. */
const NAME = 0;
const KEYWORD = 1;
const HINT = 6;

/**
 * What `text` points at, best first: by its name in the app's language (`translate`), by its words in
 * any language, or by the line that says what is inside. Those that match equally well keep the order
 * of `entries`.
 */
export function findInApp<Entry extends Findable>(
  text: string,
  entries: readonly Entry[],
  translate: (key: string) => string,
): Entry[] {
  const query = folded(text);
  if (!query) return [];
  const closeness = answering(query);
  const rank = (entry: Entry): number | undefined => {
    const ranks = [
      ...[entry.label, ...(entry.alsoNamed ?? [])].map(
        (key) => [NAME, closeness(foldedName(translate(key)))] as const,
      ),
      ...Object.values(entry.keywords)
        .flat()
        .map((word) => [KEYWORD, closeness(foldedName(word))] as const),
      [HINT, entry.hint && closeness(foldedName(translate(entry.hint)))] as const,
    ].flatMap(([weight, close]) =>
      typeof close === "number" ? [weight === HINT ? HINT : close * 2 + weight] : [],
    );
    return ranks.length > 0 ? Math.min(...ranks) : undefined;
  };
  return entries
    .flatMap((entry) => {
      const value = rank(entry);
      return value === undefined ? [] : [{ entry, value }];
    })
    .sort((a, b) => a.value - b.value)
    .map(({ entry }) => entry);
}
