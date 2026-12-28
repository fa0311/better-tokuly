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
