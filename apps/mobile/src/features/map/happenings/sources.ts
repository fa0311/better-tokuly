import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { feed, plans, social } from "@tokuly/api";
import { friendQueries } from "@tokuly/core/friends";
import {
  type Area,
  allAnswered,
  type Happening,
  happeningQueries,
  happeningsOf,
  hearHappenings,
  type MapReads,
  pullHappenings,
  roomsOf,
} from "@tokuly/core/happenings";
import { planQueries } from "@tokuly/core/plans";
import { useEffect, useMemo } from "react";
import { useNewest } from "#/components/identity";
import { useActiveCallId } from "#/features/chat/calls/session";
import { useLive } from "#/features/chat/live";
import { useFriendStreams } from "#/features/live/data";
import { planClient, usePlanZone } from "#/features/plans/data";
import { useFriendsInRooms } from "#/features/spaces/data";
import { useStoryTray } from "#/features/stories/data";
import { useVoice } from "#/features/voice/session";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { wereOpened } from "./store";

const happeningClient = () => api().service(feed.HappeningService);
const friendClient = () => api().service(social.FriendService);

export interface Sources {
  /** `undefined` until every feature has answered once (or failed to). */
  happenings: Happening[] | undefined;
  rooms: ReadonlySet<string>;
}

/**
 * Everything the features know that belongs on the map: what the server says
 * happened, and what each feature keeps current anyway through its own query
 * (who is on air, which stories were watched, calls, plans).
 * `watched`: the map is on screen; otherwise nothing is asked for again.
 * `area`: the piece of the ground on it.
 */
export function useHappeningSources(
  viewerId: string,
  watched: boolean,
  area: Area | undefined,
): Sources {
  const newestCopy = useNewest();
  const queryClient = useQueryClient();
  const newest = useQuery(happeningQueries.newest(happeningClient));
  const here = useQuery(happeningQueries.within(happeningClient, area));
  const streams = useFriendStreams();
  const stories = useStoryTray();
  // The first page is enough: the soonest come first, and only the next days are on the map.
  const planned = useInfiniteQuery(planQueries.list(planClient, plans.PlanListFilter.UPCOMING));
  const zone = usePlanZone();
  const callId = useActiveCallId();
  const call = useLive((state) => (callId ? state.calls[callId] : undefined));
  const venueKind = useVoice((state) => state.active?.kind);
  const venueId = useVoice((state) => state.active?.id);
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
  useEffect(() => (watched ? pullHappenings(queryClient) : undefined), [queryClient, watched]);

  const answered = allAnswered([newest, streams, stories, planned], here);

  return useMemo(() => {
    const reads: MapReads = {
      viewerId,
      streams: streams.data ?? [],
      reels: stories.data ?? [],
      newest: newest.data,
      here: here.data,
      call,
      venue: venueKind && venueId ? { kind: venueKind, id: venueId } : null,
      inRooms: inRooms.data,
      listening: listening.data,
      planned: planned.data?.pages[0]?.plans,
      zone,
    };
    return {
      happenings: answered ? happeningsOf(reads, newestCopy) : undefined,
      rooms: roomsOf(reads),
    };
  }, [
    newestCopy,
    answered,
    newest.data,
    here.data,
    stories.data,
    streams.data,
    inRooms.data,
    listening.data,
    planned.data,
    zone,
    call,
    venueKind,
    venueId,
    viewerId,
  ]);
}
