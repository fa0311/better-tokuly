import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { feed, notes, plans, social } from "@tokuly/api";
import { friendQueries } from "@tokuly/core/friends";
import {
  type Area,
  allAnswered,
  areaOf,
  type Happening,
  happeningQueries,
  happeningsOf,
  hearHappenings,
  type MapReads,
  pullHappenings,
  roomsOf,
} from "@tokuly/core/happenings";
import { planQueries } from "@tokuly/core/plans";
import { storyQueries } from "@tokuly/core/stories";
import { useEffect, useState } from "react";
import { useNewest } from "#/components/identity";
import { useCurrentCall } from "#/features/chat";
import { useFriendStreams } from "#/features/live";
import { useFriendsInRooms } from "#/features/spaces";
import { useVoice } from "#/features/voice";
import { accountTimeZone } from "#/lib/account-time";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { wereOpened } from "../happenings-store";
import { useMap } from "../map-view";

const happeningClient = () => api().service(feed.HappeningService);
const friendClient = () => api().service(social.FriendService);
const storyClient = () => api().service(notes.StoryService);
const planClient = () => api().service(plans.PlanService);

interface Sources {
  /** `undefined` until every feature has answered once (or failed to). */
  happenings: Happening[] | undefined;
  rooms: ReadonlySet<string>;
}

/** The piece of the ground on screen, as of when the map last came to rest. */
function useArea(): Area | undefined {
  const map = useMap();
  const [area, setArea] = useState<Area>();
  useEffect(() => {
    const look = () => {
      const bounds = map.getBounds();
      setArea(
        areaOf({
          south: bounds.getSouth(),
          west: bounds.getWest(),
          north: bounds.getNorth(),
          east: bounds.getEast(),
        }),
      );
    };
    look();
    map.on("moveend", look);
    return () => void map.off("moveend", look);
  }, [map]);
  return area;
}

/**
 * Everything the features know that belongs on the map: what the server says
 * happened, and what each feature keeps current anyway through its own query
 * (who is on air, which stories were watched, calls, plans).
 */
export function useHappeningSources(viewerId: string): Sources {
  const queryClient = useQueryClient();
  const newestCopy = useNewest();
  const newest = useQuery(happeningQueries.newest(happeningClient));
  const here = useQuery(happeningQueries.within(happeningClient, useArea()));
  const streams = useFriendStreams();
  const stories = useQuery(storyQueries.tray(storyClient));
  // The first page is enough: the soonest come first, and only the next days are on the map.
  const planned = useInfiniteQuery(planQueries.list(planClient, plans.PlanListFilter.UPCOMING));
  const call = useCurrentCall();
  const venue = useVoice((state) => state.active);
  const inRooms = useFriendsInRooms();
  const listening = useQuery(friendQueries.playing(friendClient));

  useEffect(
    () =>
      hearHappenings(queryClient, realtime(), {
        language: () => i18n.language,
        opened: wereOpened,
      }),
    [queryClient],
  );

  // A stream that ended is no longer among the friends' streams, and who left a room not among
  // those in one; nor does anything say to a map what friends listen to.
  useEffect(
    () => pullHappenings(queryClient, () => document.visibilityState === "visible"),
    [queryClient],
  );

  const reads: MapReads = {
    viewerId,
    streams: streams.data ?? [],
    reels: stories.data ?? [],
    newest: newest.data,
    here: here.data,
    call,
    venue,
    inRooms: inRooms.data,
    listening: listening.data,
    planned: planned.data?.pages[0]?.plans,
    zone: accountTimeZone(),
  };
  return {
    happenings: allAnswered([newest, streams, stories, planned], here)
      ? happeningsOf(reads, newestCopy)
      : undefined,
    rooms: roomsOf(reads),
  };
}
