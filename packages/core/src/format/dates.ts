import { formatterLocale } from "@tokuly/i18n/language";

/**
 * A moment written in the language shown. Each app names one of the shapes below and never asks the
 * runtime itself, so a date in one place reads the same in both; the comments show Japanese and
 * English.
 */
const SHAPES = {
  /** "15:30" / "03:30 PM" */
  time: { hour: "2-digit", minute: "2-digit" },
  /** "15:30" / "3:30 PM" */
  timeShort: { hour: "numeric", minute: "2-digit" },

  /** "土" / "S" */
  weekdayNarrow: { weekday: "narrow" },
  /** "土" / "Sat" */
  weekday: { weekday: "short" },
  /** "土曜日" / "Saturday" */
  weekdayLong: { weekday: "long" },
  /** "12月" / "Dec" */
  month: { month: "short" },
  /** "12月" / "December" */
  monthLong: { month: "long" },
  /** "2026年" / "2026" */
  year: { year: "numeric" },
  /** "2026年12月" / "December 2026" */
  yearMonth: { year: "numeric", month: "long" },

  /** "12/26" / "12/26" */
  dayNumeric: { month: "numeric", day: "numeric" },
  /** "12月26日" / "Dec 26" */
  day: { month: "short", day: "numeric" },
  /** "12月26日" / "December 26" */
  dayLong: { month: "long", day: "numeric" },
  /** "12月26日(土)" / "Sat, Dec 26" */
  dayWeekday: { month: "short", day: "numeric", weekday: "short" },
  /** "12月26日(土)" / "Sat, December 26" */
  dayLongWeekday: { month: "long", day: "numeric", weekday: "short" },

  /** "2026/12/26" / "12/26/2026" */
  dateNumeric: { year: "numeric", month: "numeric", day: "numeric" },
  /** "2026/12/26(土)" / "Sat, 12/26/2026" */
  dateNumericWeekday: { year: "numeric", month: "numeric", day: "numeric", weekday: "short" },
  /** "2026/12/26" / "Dec 26, 2026" */
  date: { dateStyle: "medium" },
  /** "2026年12月26日" / "Dec 26, 2026" */
  dateWords: { year: "numeric", month: "short", day: "numeric" },
  /** "2026年12月26日" / "December 26, 2026" */
  dateLong: { year: "numeric", month: "long", day: "numeric" },

  /** "12/26 15時" / "12/26, 03 PM" */
  dayNumericHour: { month: "numeric", day: "numeric", hour: "2-digit" },
  /** "12月26日 15時" / "Dec 26, 03 PM" */
  dayHour: { month: "short", day: "numeric", hour: "2-digit" },
  /** "12/26 15:30" / "12/26, 03:30 PM" */
  dayNumericTime: { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" },
  /** "12月26日 15:30" / "Dec 26, 03:30 PM" */
  dayTime: { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" },
  /** "12月26日 15:30" / "December 26 at 03:30 PM" */
  dayLongTime: { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" },
  /** "12/26(土) 15:30" / "Sat, 12/26, 03:30 PM" */
  dayNumericWeekdayTime: {
    month: "numeric",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  },
  /** "12月26日(土) 15:30" / "Sat, Dec 26, 03:30 PM" */
  dayWeekdayTime: {
    month: "short",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  },
  /** "2026年12月26日(土)" / "Sat, December 26, 2026" */
  dateLongWeekday: { year: "numeric", month: "long", day: "numeric", weekday: "short" },
  /** "2026/12/26 15:30" / "12/26/26, 3:30 PM" */
  dateTimeShort: { dateStyle: "short", timeStyle: "short" },
  /** "2026/12/26 15:30" / "Dec 26, 2026, 3:30 PM" */
  dateTime: { dateStyle: "medium", timeStyle: "short" },
  /** "2026/12/26 15:30:45" / "Dec 26, 2026, 3:30:45 PM" */
  dateTimeSeconds: { dateStyle: "medium", timeStyle: "medium" },
  /** "2026年12月26日 15:30" / "Dec 26, 2026, 03:30 PM" */
  dateWordsTime: {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  },
  /** "2026年12月26日 15:30" / "December 26, 2026 at 3:30 PM" */
  dateTimeLong: {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  },
  /** "2026/12/26 15:30" / "12/26/2026, 03:30 PM" */
  dateTimeDigits: {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

export type DateShape = keyof typeof SHAPES;

/** A formatter costs far more to make than to use, and a list writes a date in every row. */
const formats = new Map<string, Intl.DateTimeFormat>();

function formatOf(language: string, shape: DateShape, zone: string | undefined, withYear: boolean) {
  // Without a zone the device's counts, which a traveller changes while the app is open.
  const clock = zone ?? new Date().getTimezoneOffset();
  const key = [language, shape, clock, withYear].join(" ");
  let format = formats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(formatterLocale(language, Intl.DateTimeFormat), {
      ...SHAPES[shape],
      ...(withYear ? { year: "numeric" } : {}),
      timeZone: zone,
    });
    formats.set(key, format);
  }
  return format;
}

/** The zone the device is set to. */
export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * `at` in the given shape, on `zone`'s clock (the device's without one). No moment, or one that is
 * no date, has no text.
 */
export function formatDate(
  language: string,
  at: Date | number,
  shape: DateShape,
  zone?: string,
): string;
export function formatDate(
  language: string,
  at: Date | number | null | undefined,
  shape: DateShape,
  zone?: string,
): string | undefined;
export function formatDate(
  language: string,
  at: Date | number | null | undefined,
  shape: DateShape,
  zone?: string,
): string | undefined {
  if (at == null || Number.isNaN(Number(at))) return undefined;
  return formatOf(language, shape, zone, false).format(at);
}

/** A day of this year without its year, and one of another year with it. */
export function formatNearDate(
  language: string,
  at: Date | number,
  shape:
    | "dayNumeric"
    | "day"
    | "dayWeekday"
    | "dayLongWeekday"
    | "dayWeekdayTime"
    | "dayNumericWeekdayTime",
  { now = Date.now(), zone }: { now?: Date | number; zone?: string } = {},
): string {
  const year = (moment: Date | number) => formatOf("en", "year", zone, false).format(moment);
  return formatOf(language, shape, zone, year(at) !== year(now)).format(at);
}
