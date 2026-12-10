import type { QueryClient } from "@tanstack/query-core";
import type { moments } from "@tokuly/api";
import { type ClientSource, journal, nextCursor, reread } from "../query";

type Vlogs = ClientSource<typeof moments.VlogService>;

/** The longest vlog the server takes, in seconds. */
export const VLOG_SECONDS = 2;
/** The longest comment on a vlog; one line. */
export const VLOG_CAPTION_MAX = 100;

/** Query keys of the 2-second vlog. */
export const vlogKeys = {
  all: ["vlogs"] as const,
  /** Friends' vlogs of the last 24 hours (infinite). */
  friends: ["vlogs", "friends"] as const,
  /** The caller's own vlogs of one day (`YYYY-MM-DD`). */
  day: (date: string) => ["vlogs", "day", date] as const,
  days: ["vlogs", "day"] as const,
  calendar: (year: number, month: number) => ["vlogs", "calendar", year, month] as const,
  calendars: ["vlogs", "calendar"] as const,
  vlog: (vlogId: string) => ["vlogs", "vlog", vlogId] as const,
};

/** Query options of the vlog. Each app adds `enabled` and its hooks around them. */
export const vlogQueries = {
  /** Friends' vlogs of the last 24 hours, newest first. */
  friends: (client: Vlogs) => ({
    queryKey: vlogKeys.friends,
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      client().listFriendVlogs({ page: { cursor: pageParam, limit: 30 } }, { signal }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    persister: journal,
    staleTime: 30_000,
  }),

  /** The caller's own vlogs of one day, oldest first: the day's log. */
  day: (client: Vlogs, date: string) => ({
    queryKey: vlogKeys.day(date),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().listMyVlogs({ date }, { signal })).vlogs,
    persister: journal,
  }),

  /** The days of a month (`month` 1–12) on which the caller posted. */
  calendar: (client: Vlogs, year: number, month: number) => ({
    queryKey: vlogKeys.calendar(year, month),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().getVlogCalendar({ year, month }, { signal })).days,
  }),

  vlog: (client: Vlogs, vlogId: string) => ({
    queryKey: vlogKeys.vlog(vlogId),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().getVlog({ vlogId }, { signal })).vlog,
    persister: journal,
  }),
};

/** A comment as the server takes it: one line, trimmed, at most `VLOG_CAPTION_MAX` characters. */
export function cleanVlogCaption(text: string): string {
  return Array.from(text.replace(/\s+/g, " ").trim()).slice(0, VLOG_CAPTION_MAX).join("");
}

/** One hour of a day with the vlogs posted in it. */
export interface VlogHour {
  /** `YYYY-MM-DD` and the hour (0–23), by the author's clock when it was posted. */
  date: string;
  hour: number;
  vlogs: moments.Vlog[];
}

/**
 * Vlogs grouped by the hour they were posted in, keeping the order given (a
 * day's log runs from the morning on; friends' vlogs from the newest back).
 */
export function vlogHours(vlogs: readonly moments.Vlog[]): VlogHour[] {
  const hours: VlogHour[] = [];
  for (const vlog of vlogs) {
    const last = hours[hours.length - 1];
    if (last && last.date === vlog.date && last.hour === vlog.hour) last.vlogs.push(vlog);
    else hours.push({ date: vlog.date, hour: vlog.hour, vlogs: [vlog] });
  }
  return hours;
}

/** What a pushed vlog event changes: the lists are read again as the caller may see them. */
export function applyVlogEvent(
  queryClient: QueryClient,
  event: { case: "vlogPosted" | "vlogDeleted"; value: moments.VlogRef },
): void {
  if (event.case === "vlogDeleted")
    queryClient.removeQueries({ queryKey: vlogKeys.vlog(event.value.vlogId) });
  void reread(queryClient, [vlogKeys.friends, vlogKeys.days, vlogKeys.calendars]);
}

/** After the caller posted or deleted a vlog: their days and the calendar are read again. */
export function vlogsChanged(queryClient: QueryClient, deletedId?: string): void {
  if (deletedId) queryClient.removeQueries({ queryKey: vlogKeys.vlog(deletedId) });
  void reread(queryClient, [vlogKeys.days, vlogKeys.calendars]);
}
