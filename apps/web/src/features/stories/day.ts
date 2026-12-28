import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { type DayReel, dayReels } from "@tokuly/core/stories";
import { useEffect } from "react";
import { useFriendMoments, useFriendVlogs, useMyVlogs, useToday } from "#/features/moments/api";
import { useAccountToday } from "#/lib/account-time";
import { useMe } from "#/stores/session";
import { useStoryTray } from "./api";
import { openStoryViewer } from "./viewer-store";

/**
 * What the viewer and their friends posted today, one reel for each person: stories, いまの瞬間 and
 * 2秒Vlog together. Each list is its own domain's, by its own rule; it is the same row wherever it stands.
 */
export function useDayRow() {
  const myId = useMe()?.user?.id ?? "";
  const stories = useStoryTray();
  const today = useToday();
  const moments = useFriendMoments();
  const vlogs = useFriendVlogs();
  const myVlogs = useMyVlogs(useAccountToday());
  const moreMoments = useWhole(moments);
  const moreVlogs = useWhole(vlogs);
  const lists = [stories, today, moments, vlogs, myVlogs];

  const mine = today.data?.mine;
  const reels = dayReels(
    {
      stories: stories.data,
      moments: [
        ...(mine ? [mine] : []),
        ...(moments.data?.pages.flatMap((page) => page.moments) ?? []),
      ],
      vlogs: [...(myVlogs.data ?? []), ...(vlogs.data?.pages.flatMap((page) => page.vlogs) ?? [])],
    },
    myId,
  );
  return {
    reels,
    /** Somebody may still come in: the row is not drawn by halves, since a face that comes later moves the others. */
    isPending: moreMoments || moreVlogs || lists.some((list) => list.isPending),
    /** A part could not be read: "nobody posted" is then not known. */
    unread: lists.filter((list) => list.isLoadingError),
    play: (reel: DayReel) => openStoryViewer(reels, { reelIndex: reels.indexOf(reel) }),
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
