import { DEFAULT_SPAN, SPANS_OF_A_YEAR, type SpanOfAYear } from "../span";

/**
 * The address of つくる's one page of numbers, `/studio/analytics?kind=…&short=…&span=…` in both apps.
 * Free of the generated API code: a route reads its query with this before anything of the page is loaded.
 */

/** What a channel makes that is counted: the page's tabs. */
export const NUMBER_KINDS = ["videos", "shorts", "streams"] as const;
export type NumberKind = (typeof NUMBER_KINDS)[number];

export interface NumbersSearch {
  /** The videos without it. */
  kind?: Exclude<NumberKind, "videos">;
  /** Of the shorts, one's numbers instead of the channel's. */
  short?: string;
  /** Thirty days without it. */
  span?: SpanOfAYear;
}

/** Reads the query of the page; what it does not know is as if it were not there. */
export function parseNumbers(search: Readonly<Record<string, unknown>>): NumbersSearch {
  const kind = NUMBER_KINDS.find((value) => value === search.kind);
  const span = SPANS_OF_A_YEAR.find((value) => value === search.span);
  // The router reads an ID of digits alone as a number.
  const short = kind === "shorts" && search.short ? String(search.short) : undefined;
  return {
    ...(kind && kind !== "videos" && { kind }),
    ...(short && { short }),
    ...(span && span !== DEFAULT_SPAN && { span }),
  };
}

/** What `/shorts/studio/analytics?short=…&days=…`, where the shorts' numbers were, is now. */
export const parseShortNumbers = (search: Readonly<Record<string, unknown>>): NumbersSearch =>
  parseNumbers({ kind: "shorts", short: search.short, span: `${search.days}d` });

/** The address of the page with a kind chosen. */
export function numbersHref(search: NumbersSearch = {}): `/studio/analytics${string}` {
  const query = new URLSearchParams({ ...search }).toString();
  return `/studio/analytics${query && `?${query}`}`;
}
