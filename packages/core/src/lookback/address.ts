import type { ColorName } from "../tokens";

/**
 * What ふりかえり's kinds are called and its addresses, apart from the reads (`@tokuly/core/lookback`):
 * a route reads its query with this before anything of the page is loaded.
 */

/** What a day of the past can hold, in the order a day tells it and the chips name it. */
export const LOOKBACK_KINDS = ["story", "moment", "vlog", "route", "visit", "plan", "log"] as const;
export type LookbackKind = (typeof LOOKBACK_KINDS)[number];

/** The dot of each kind, on its chip and on the days that hold it. */
export const LOOKBACK_COLOR: Record<LookbackKind, ColorName> = {
  story: "pink",
  moment: "sun",
  vlog: "coral",
  route: "lime",
  visit: "sky",
  plan: "brand",
  log: "mint",
};

/** The page of one day (`YYYY-MM-DD`), in both apps. */
export const lookbackDay = (date: string): `/lookback/${string}` => `/lookback/${date}`;

/** What the page of the months shows: `/lookback?kind=…&month=YYYY-MM&nights=1`. */
export interface LookbackSearch {
  /** One kind alone; every kind without it. */
  kind?: LookbackKind;
  /** The month shown; this one without it. */
  month?: string;
  /** Of the visits, where the person slept. */
  nights?: true;
}

/** Reads the query of the page; what it does not know is as if it were not there. */
export function parseLookback(search: Readonly<Record<string, unknown>>): LookbackSearch {
  const kind = LOOKBACK_KINDS.find((value) => value === search.kind);
  const { month } = search;
  return {
    ...(kind && { kind }),
    ...(typeof month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && { month }),
    ...(kind === "visit" && search.nights !== undefined && { nights: true as const }),
  };
}

/** The address of the page with a kind chosen, a month open. */
export function lookbackHref({ kind, month, nights }: LookbackSearch): `/lookback${string}` {
  const query = [kind && `kind=${kind}`, month && `month=${month}`, nights && "nights=1"].filter(
    Boolean,
  );
  return `/lookback${query.length > 0 ? `?${query.join("&")}` : ""}`;
}
