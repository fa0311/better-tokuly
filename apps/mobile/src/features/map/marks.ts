import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type FriendMark, friendMarks, nextClassStart } from "@tokuly/core/map";
import { rereadAt } from "@tokuly/core/query";
import { schoolKeys, schoolQueries } from "@tokuly/core/school";
import { serverNow } from "@tokuly/core/server/clock";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useBirthdays, usePlanZone } from "#/features/plans/data";
import { useFreeBoard } from "#/features/plans/free/data";
import { timetableClient, useStudyingFriends } from "#/features/school/data";
import { useWhole } from "#/lib/use-whole";

/**
 * What the friends are up to beside where they are, by user ID (`friendMarks`), as on the web. Each list is its
 * feature's own, which keeps it current; everybody who is ひま is read, however many pages, and the classes again as
 * the next one begins, which nobody announces. Unread is quiet: a pin without a mark says nothing.
 */
export function useFriendMarks(now: number): Readonly<Record<string, FriendMark[]>> {
  const queryClient = useQueryClient();
  const { i18n } = useTranslation();
  const zone = usePlanZone();
  const { data: studying } = useStudyingFriends();
  const { data: timetables } = useQuery(schoolQueries.friendTimetables(timetableClient));
  const { paging } = useFreeBoard();
  const { data: birthdays } = useBirthdays();
  const pages = paging.data?.pages;
  const at = serverNow(now);
  useWhole(paging);
  const next = nextClassStart(timetables, at);
  useEffect(
    () => rereadAt(queryClient, schoolKeys.friendTimetables, next, serverNow),
    [next, queryClient],
  );
  return useMemo(
    () =>
      friendMarks(
        i18n,
        {
          studying,
          timetables,
          free: pages?.flatMap(({ statuses }) => statuses),
          birthdays,
          zone,
        },
        at,
      ),
    [i18n, studying, timetables, pages, birthdays, zone, at],
  );
}
