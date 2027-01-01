import { useQueryClient } from "@tanstack/react-query";
import { type FriendMark, friendMarks, nextClassStart } from "@tokuly/core/map";
import { rereadAt } from "@tokuly/core/query";
import { schoolKeys } from "@tokuly/core/school";
import { serverNow } from "@tokuly/core/server/clock";
import { useEffect } from "react";
import { useBirthdays, useFreeBoard } from "#/features/plans";
import { useFriendTimetables, useStudyingFriends } from "#/features/school";
import { useAccountTimeZone } from "#/lib/account-time";
import { useTranslation } from "#/lib/use-translation";
import { useWhole } from "#/lib/use-whole";
import { useServerNow } from "./clock";

/**
 * What the friends are up to beside where they are, by user ID (`friendMarks`). Each list is its feature's own, which
 * keeps it current. Unread is quiet: a pin without a mark says nothing.
 */
export function useFriendMarks(): Readonly<Record<string, FriendMark[]>> {
  const { i18n } = useTranslation(["map", "school", "plans"]);
  const zone = useAccountTimeZone();
  const studying = useStudyingFriends();
  const timetables = useFriendTimetables();
  const free = useFreeBoard();
  const birthdays = useBirthdays();
  const now = useServerNow(30_000);
  return friendMarks(
    i18n,
    {
      studying: studying.data,
      timetables: timetables.data,
      free: free.data?.statuses,
      birthdays: birthdays.data,
      zone,
    },
    now,
  );
}

/**
 * Keeps them whole and current while the map is there: everybody who is ひま, however many pages, and the classes
 * again as the next one begins, which nobody announces.
 */
export function useMarksSync(): void {
  const queryClient = useQueryClient();
  useWhole(useFreeBoard().paging);
  const next = nextClassStart(useFriendTimetables().data, useServerNow(30_000));
  useEffect(
    () => rereadAt(queryClient, schoolKeys.friendTimetables, next, serverNow),
    [next, queryClient],
  );
}
