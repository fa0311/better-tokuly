import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { type DayReel, dayReels, inPlace } from "@tokuly/core/stories";
import { router, useIsFocused } from "expo-router";
import { useEffect, useState } from "react";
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

  return {
    reels: dayReels(
      {
        stories: stories.data,
        moment: today.data?.mine,
        moments: moments.data,
        myVlogs: myVlogs.data,
        vlogs: vlogs.data,
      },
      myId,
    ),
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
  // The player, or another page, lies over the row.
  const seen = useIsFocused();
  const [wasSeen, setWasSeen] = useState(seen);
  const [places, setPlaces] = useState<string>();
  const drawn = places !== undefined;
  // Come back to, it is as it would have been drawn under what lay over it.
  const shown = drawn && seen && wasSeen ? inPlace(reels, places.split(","), myId) : reels;
  const now = shown.map(({ user }) => user.id).join();
  if ((drawn || !isPending) && now !== places) setPlaces(now);
  if (seen !== wasSeen) setWasSeen(seen);
  return {
    reels: shown,
    /** Nobody is drawn yet. Read again, the row stays. */
    isPending: isPending && !drawn,
    play: ({ user }: DayReel) =>
      router.push({
        pathname: "/stories/of/[userId]",
        params: { userId: user.id, row: now },
      }),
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
