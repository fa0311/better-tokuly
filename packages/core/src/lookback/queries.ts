import { feed, type geo, type moments, type notes, type plans } from "@tokuly/api";
import { recapQuery } from "../feed";
import { yearAndMonth } from "../format";
import { historyQueries } from "../history";
import { momentQueries, vlogQueries } from "../moments";
import { planQueries } from "../plans";
import type { ClientSource } from "../query";
import { storyQueries } from "../stories";
import type { LookbackKind } from "./address";
import type { PastMonth } from "./month";

/** The domains a month is put together from. */
export interface PastClients {
  stories: ClientSource<typeof notes.StoryService>;
  moments: ClientSource<typeof moments.MomentService>;
  vlogs: ClientSource<typeof moments.VlogService>;
  history: ClientSource<typeof geo.HistoryService>;
  plans: ClientSource<typeof plans.CalendarService>;
  recaps: ClientSource<typeof feed.RecapService>;
}

/**
 * What is read of a month (`YYYY-MM`), each domain with the call it has: all of it, or with `kind`
 * only what holds that. For `useQueries`; `pastMonth` puts the answers together.
 */
export function pastQueries(
  clients: PastClients,
  month: string,
  zone: string,
  kind: LookbackKind | undefined,
) {
  const { year, month: number } = yearAndMonth(month);
  const asked = (...kinds: LookbackKind[]) => ({ enabled: !kind || kinds.includes(kind) });
  return [
    { ...storyQueries.calendar(clients.stories, year, number), ...asked("story") },
    { ...momentQueries.calendar(clients.moments, year, number), ...asked("moment") },
    { ...vlogQueries.calendar(clients.vlogs, year, number), ...asked("vlog") },
    { ...historyQueries.month(clients.history, month, zone), ...asked("route", "visit") },
    { ...planQueries.calendar(clients.plans, month, zone), ...asked("plan") },
    // The recap of the month is what counts the log by day.
    { ...recapQuery(clients.recaps, feed.RecapPeriod.MONTH, `${month}-01`), ...asked("log") },
  ] as const;
}

/** The answers of `pastQueries`, in its order. */
export const pastMonth = ([stories, own, vlogs, history, calendar, recap]: readonly [
  { data?: readonly notes.StoryDay[] },
  { data?: { days: readonly moments.CalendarDay[] } },
  { data?: readonly moments.VlogDay[] },
  { data?: { days: readonly geo.DaySummary[] } },
  { data?: readonly plans.CalendarEntry[] },
  { data?: { days: readonly feed.RecapDay[] } },
]): PastMonth => ({
  stories: stories.data,
  moments: own.data?.days,
  vlogs: vlogs.data,
  outings: history.data?.days,
  plans: calendar.data,
  log: recap.data?.days,
});
