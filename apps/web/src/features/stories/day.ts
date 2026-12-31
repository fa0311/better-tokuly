import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { type DayReel, dayReels, inPlace } from "@tokuly/core/stories";
import { useEffect, useState } from "react";
import { useFriendMoments, useFriendVlogs, useMyVlogs, useToday } from "#/features/moments/api";
import { useAccountToday } from "#/lib/account-time";
import { useMe } from "#/stores/session";
import { useStoryTray } from "./api";
import { openStoryViewer, useStoryViewer } from "./viewer-store";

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

  const reels = dayReels(
    {
      stories: stories.data,
      moment: today.data?.mine,
      moments: moments.data,
      myVlogs: myVlogs.data,
      vlogs: vlogs.data,
    },
    myId,
  );
  return {
    reels,
    /** Somebody may still come in: the row is not drawn by halves, since a face that comes later moves the others. */
    isPending: moreMoments || moreVlogs || lists.some((list) => list.isPending),
    /** A part could not be read: "nobody posted" is then not known. */
    unread: lists.filter((list) => list.isLoadingError),
  };
}

/** The people of `day` as they stand in the row that draws them (`inPlace`), and a press on one of them. */
export function useInPlace({
  reels,
  isPending,
}: Pick<ReturnType<typeof useDayRow>, "reels" | "isPending">) {
  const myId = useMe()?.user?.id ?? "";
  // The player lies over the row.
  const covered = useStoryViewer((state) => state.reels !== null);
  const [places, setPlaces] = useState<string>();
  const drawn = places !== undefined;
  const shown =
    drawn && !covered && !document.hidden ? inPlace(reels, places.split(","), myId) : reels;
  const now = shown.map(({ user }) => user.id).join();
  if ((drawn || !isPending) && now !== places) setPlaces(now);
  return {
    reels: shown,
    /** Nobody is drawn yet. Read again, the row stays. */
    isPending: isPending && !drawn,
    play: (reel: DayReel) => openStoryViewer(shown, { reelIndex: shown.indexOf(reel) }),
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
