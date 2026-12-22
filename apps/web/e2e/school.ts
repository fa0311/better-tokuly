import type { APIRequestContext } from "@playwright/test";
import { type Account, rpc } from "./support";

// The school area arranged through the API: the school specs and the screenshot world.

const TIMETABLE = "tokuly.school.v1.TimetableService";

export const ALL_WEEKDAYS = [
  "WEEKDAY_MONDAY",
  "WEEKDAY_TUESDAY",
  "WEEKDAY_WEDNESDAY",
  "WEEKDAY_THURSDAY",
  "WEEKDAY_FRIDAY",
  "WEEKDAY_SATURDAY",
  "WEEKDAY_SUNDAY",
];

/** The calendar date in Tokyo (the accounts' time zone), `days` from today. */
export function tokyoDate(days = 0): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(
    new Date(Date.now() + days * 86_400_000),
  );
}

export async function createSubject(
  request: APIRequestContext,
  as: Account,
  name: string,
): Promise<string> {
  const { subject } = await rpc<{ subject: { id: string } }>(
    request,
    `${TIMETABLE}/CreateSubject`,
    { name },
    as,
  );
  return subject.id;
}

/**
 * A term that has classes every day of the week (so "today" always has some)
 * with `subjectId` in the given periods of every weekday.
 */
export async function createTerm(
  request: APIRequestContext,
  as: Account,
  options: { name: string; subjectId: string; periods: number[]; audience?: string },
): Promise<string> {
  const { term } = await rpc<{ term: { id: string } }>(
    request,
    `${TIMETABLE}/CreateTerm`,
    {
      name: options.name,
      startDate: tokyoDate(-30),
      endDate: tokyoDate(90),
      layout: { preset: "LAYOUT_PRESET_HIGH_SCHOOL_6", weekdays: ALL_WEEKDAYS },
      observePublicHolidays: false,
      audience: options.audience ?? "TIMETABLE_AUDIENCE_NOBODY",
    },
    as,
  );
  await rpc(
    request,
    `${TIMETABLE}/PutTimetableEntries`,
    {
      termId: term.id,
      entries: ALL_WEEKDAYS.flatMap((weekday) =>
        options.periods.map((period) => ({ weekday, period, subjectId: options.subjectId })),
      ),
    },
    as,
  );
  return term.id;
}
