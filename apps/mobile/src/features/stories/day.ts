import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { dayReels } from "@tokuly/core/stories";
import { useEffect } from "react";
import { useAccountToday } from "#/features/history/data";
import { useFriendMoments, useMomentToday } from "#/features/moments/data";
import { useFriendVlogs, useMyVlogs } from "#/features/moments/vlog/data";
import { useMe } from "#/features/session/store";
import { useStoryTray } from "./data";

/**
 * What the viewer and their friends posted today, one reel for each person: stories, いまの瞬間 and
 * 2秒Vlog together. Each list is its own domain's, by its own rule.
 */
export function useDayRow() {
  const myId = useMe()?.user?.id ?? "";
  const stories = useStoryTray();
  const today = useMomentToday();
  const moments = useFriendMoments();
  const vlogs = useFriendVlogs();
  const myVlogs = useMyVlogs(useAccountToday());
  const moreMoments = useWhole(moments);
  const moreVlogs = useWhole(vlogs);
  const lists = [stories, today, moments, vlogs, myVlogs];

  const mine = today.data?.mine;
  return {
    reels: dayReels(
      {
        stories: stories.data,
        moments: [
          ...(mine ? [mine] : []),
          ...(moments.data?.pages.flatMap((page) => page.moments) ?? []),
        ],
        vlogs: [
          ...(myVlogs.data ?? []),
          ...(vlogs.data?.pages.flatMap((page) => page.vlogs) ?? []),
        ],
      },
      myId,
    ),
    /** Somebody may still come in: the row is not drawn by halves, since a face that comes later moves the others. */
    isPending: moreMoments || moreVlogs || lists.some((list) => list.isPending),
    /** A part could not be read: "nobody posted" is then not known. */
    unread: lists.filter((list) => list.isLoadingError),
  };
}

/** Reads a list to its end; `true` while there is more to come. */
function useWhole<Page>(list: UseInfiniteQueryResult<InfiniteData<Page>>): boolean {
  const { hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } = list;
  const more = hasNextPage && !isFetchNextPageError;
  useEffect(() => {
    if (more && !isFetching) void fetchNextPage();
  }, [more, isFetching, fetchNextPage]);
  return more;
}
