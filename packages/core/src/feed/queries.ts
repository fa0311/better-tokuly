import { type feed, fromDate } from "@tokuly/api";
import { dayRange } from "../history/dates";
import { type ClientSource, nextCursor } from "../query";
import { feedKeys } from "./keys";

/** The caller's own log of one day (`YYYY-MM-DD`) on `zone`'s clock, newest first. */
export function dayLogQuery(
  client: ClientSource<typeof feed.ActivityService>,
  date: string,
  zone: string,
) {
  const range = dayRange(date, zone);
  return {
    queryKey: feedKeys.day(date, zone),
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listMyActivity({
        from: range ? fromDate(range.from) : undefined,
        to: range ? fromDate(range.to) : undefined,
        page: { cursor: pageParam, limit: 30 },
      }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: range !== null,
  };
}

/** The recap of the month or year containing `anchorDate` (`YYYY-MM-DD`, empty = today). */
export const recapQuery = (
  client: ClientSource<typeof feed.RecapService>,
  period: feed.RecapPeriod,
  anchorDate: string,
) => ({
  queryKey: feedKeys.recap(period, anchorDate),
  queryFn: async () => (await client().getRecap({ period, anchorDate })).recap,
  staleTime: 5 * 60_000,
});

/** What of the caller is written in their activity log, and who sees it. */
export const activityPreferencesQuery = (client: ClientSource<typeof feed.ActivityService>) => ({
  queryKey: feedKeys.preferences,
  queryFn: async () => (await client().getActivityPreferences({})).kinds,
});
