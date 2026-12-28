/**
 * The recap of a month or a year and its chapters: what `/recap?p=…&chapter=…` says and how a
 * person goes back and forth in it. Apart from the reads, like `./address`, because routes read it.
 */

/** The chapters, in the order they are named: the log's cards, going about, one's moments. */
export const RECAP_CHAPTERS = ["highlights", "numbers", "moments"] as const;
export type RecapChapter = (typeof RECAP_CHAPTERS)[number];

/** The month or the year a recap is about. */
export interface RecapPeriod {
  year: number;
  /** 1–12; 0 for a year. */
  month: number;
}

/** What the numbers can also be of: the last days up to now, or everything. */
export const RECAP_SPANS = ["7d", "30d", "all"] as const;
export type RecapSpan = (typeof RECAP_SPANS)[number];

export interface RecapSearch {
  /**
   * `2026-10` (a month), `2026` (a year; the web's router writes it as a number) or, of the
   * numbers, a `RecapSpan`; this month without it.
   */
  p?: string | number;
  /** The highlights without it. */
  chapter?: Exclude<RecapChapter, "highlights">;
}

/** Reads the query of the page; what it does not know is as if it were not there. */
export function parseRecap(search: Readonly<Record<string, unknown>>): RecapSearch {
  const p = String(search.p ?? "");
  const { chapter } = search;
  const known = RECAP_CHAPTERS.find((value) => value === chapter);
  return {
    ...(known === "numbers" && recapSpan(p) && { p }),
    ...(/^[2-9]\d{3}$/.test(p) && { p: Number(p) }),
    ...(/^\d{4}-(0[1-9]|1[0-2])$/.test(p) && { p }),
    ...(known && known !== "highlights" && { chapter: known }),
  };
}

/** The span a `p` names, when it names no month and no year. */
export const recapSpan = (p: RecapSearch["p"]): RecapSpan | undefined =>
  RECAP_SPANS.find((span) => span === p);

/** The address of a chapter of a period, in both apps. */
export function recapHref({ p, chapter }: RecapSearch): `/recap${string}` {
  const query = [p && `p=${p}`, chapter && `chapter=${chapter}`].filter(Boolean);
  return `/recap${query.length > 0 ? `?${query.join("&")}` : ""}`;
}

/** The period of an address, on the day `today` (`YYYY-MM-DD`) of the person's own clock. */
export function recapPeriod(p: RecapSearch["p"], today: string): RecapPeriod {
  const [year, month] = String(parseRecap({ p }).p ?? today)
    .split("-")
    .map(Number);
  return { year: year!, month: month ?? 0 };
}

const monthOf = ({ year, month }: RecapPeriod) => `${year}-${String(month).padStart(2, "0")}`;

/** The `p` of a period; none for this month, which is where the page opens. */
export function recapParam(period: RecapPeriod, today: string): RecapSearch["p"] {
  if (!period.month) return period.year;
  return isCurrentRecap(period, today) ? undefined : monthOf(period);
}

/** This month, or this year: there is nothing after it. */
export const isCurrentRecap = (period: RecapPeriod, today: string): boolean =>
  today.startsWith(period.month ? monthOf(period) : `${period.year}-`);

/** The period `delta` months, or years, away. */
export function shiftRecap(period: RecapPeriod, delta: number): RecapPeriod {
  if (!period.month) return { year: period.year + delta, month: 0 };
  const index = period.year * 12 + (period.month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/** The other kind of period around the same time: a year's month is this month, or its December. */
export function recapOf(kind: "month" | "year", period: RecapPeriod, today: string): RecapPeriod {
  if (kind === "year") return { year: period.year, month: 0 };
  if (period.month) return period;
  const [year, month] = today.split("-").map(Number);
  return { year: period.year, month: period.year === year ? month! : 12 };
}

/** The first day of a period (`YYYY-MM-DD`). */
export const recapStart = (period: RecapPeriod): string =>
  `${monthOf({ year: period.year, month: period.month || 1 })}-01`;
