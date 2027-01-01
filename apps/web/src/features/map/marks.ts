import { useQueryClient } from "@tanstack/react-query";
import { friendMarks, nextClassStart } from "@tokuly/core/map";
import { rereadAt } from "@tokuly/core/query";
import { schoolKeys } from "@tokuly/core/school";
import { serverNow } from "@tokuly/core/server/clock";
import { useEffect } from "react";
import { useBirthdays, useFreeBoard } from "#/features/plans/api";
import { useFriendTimetables, useStudyingFriends } from "#/features/school/api";
import { useAccountTimeZone } from "#/lib/account-time";
import { useTranslation } from "#/lib/use-translation";
import { useWhole } from "#/lib/use-whole";
import { useServerNow } from "./clock";
import { setFriendMarks } from "./marks-store";

/**
 * Reads what the friends are up to (`friendMarks`) for the pins and the cards (`useFriendMarks`) while the map is
 * there. Loaded after it: the school's and the plans' code and words are no part of the map's start. Each list is
 * its feature's own, which keeps it current; everybody who is ひま is read, however many pages, and the classes again
 * as the next one begins, which nobody announces.
 */
export function MarksReader(): null {
  const queryClient = useQueryClient();
  const { i18n } = useTranslation(["map", "school", "plans"]);
  const zone = useAccountTimeZone();
  const { data: studying } = useStudyingFriends();
  const { data: timetables } = useFriendTimetables();
  const { data: board, paging } = useFreeBoard();
  const { data: birthdays } = useBirthdays();
  const now = useServerNow(30_000);
  useWhole(paging);

  const next = nextClassStart(timetables, now);
  useEffect(
    () => rereadAt(queryClient, schoolKeys.friendTimetables, next, serverNow),
    [next, queryClient],
  );

  const marks = friendMarks(
    i18n,
    { studying, timetables, free: board?.statuses, birthdays, zone },
    now,
  );
  useEffect(() => setFriendMarks(marks), [marks]);
  useEffect(() => () => setFriendMarks({}), []);
  return null;
}
