import { router } from "expo-router";

/** A list of vlogs that plays: friends' of the last 24 hours, a group chat's, or the caller's own of a day. */
export type VlogList =
  { of: "friends" } | { of: "group"; conversationId: string } | { of: "day"; date: string };

/**
 * Plays a list: a person's vlogs in the order of their times, then the next person's. From `vlogId` on, or from the
 * first of the list's first person.
 */
export const playVlogs = (list: VlogList, vlogId?: string) =>
  router.push({
    pathname: "/vlog/play",
    params: {
      ...(list.of === "group" && { group: list.conversationId }),
      ...(list.of === "day" && { day: list.date }),
      ...(vlogId && { vlog: vlogId }),
    },
  });
