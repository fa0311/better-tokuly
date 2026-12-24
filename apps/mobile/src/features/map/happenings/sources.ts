import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { feed, plans } from "@tokuly/api";
import { communityQueries } from "@tokuly/core/community";
import {
  type Area,
  applyFeedEvent,
  callHappenings,
  dropSubject,
  eventHappenings,
  HAPPENING_KEYS,
  type Happening,
  happeningQueries,
  listedHappenings,
  merged,
  momentHappenings,
  planHappenings,
  roomHappenings,
} from "@tokuly/core/happenings";
import { liveKeys } from "@tokuly/core/live";
import { momentKeys, momentQueries } from "@tokuly/core/moments";
import { planQueries } from "@tokuly/core/plans";
import { reread, rereadOnWelcome } from "@tokuly/core/query";
import { spacesKeys } from "@tokuly/core/spaces";
import { useEffect, useMemo } from "react";
import { useCallSession } from "#/features/chat/calls/session";
import { useLive } from "#/features/chat/live";
import { eventClient } from "#/features/community/data";
import { useFriendStreams } from "#/features/live/data";
import { momentClient } from "#/features/moments/data";
import { planClient, usePlanZone } from "#/features/plans/data";
import { useFriendsInRooms } from "#/features/spaces/data";
import { useAudioSession } from "#/features/spaces/session";
import { useStoryTray } from "#/features/stories/data";
import { api } from "#/lib/api";
import { realtime } from "#/lib/realtime";

/** What nobody announces (a stream ended, a friend left the room) is asked for this often while the map is on screen. */
const ASK_EVERY_MS = 60_000;

const happeningClient = () => api().service(feed.HappeningService);

export interface Sources {
  /** `undefined` until every feature has answered once (or failed to). */
  happenings: Happening[] | undefined;
  viewerRooms: ReadonlySet<string>;
}

/**
 * Everything the features know that belongs on the map: what the server says
 * happened, and what each feature keeps current anyway through its own query
 * (who is on air, which stories were watched, moments, calls, plans).
 * `watched`: the map is on screen; otherwise nothing is asked for again.
 * `area`: the piece of the ground on it.
 */
export function useHappeningSources(
  viewerId: string,
  watched: boolean,
  area: Area | undefined,
): Sources {
  const queryClient = useQueryClient();
  const newest = useQuery(happeningQueries.newest(happeningClient));
  const here = useQuery(happeningQueries.within(happeningClient, area));
  const todays = useQuery({
    ...momentQueries.map(momentClient),
    // Read whenever a map opens, as the listings are.
    refetchOnMount: "always",
    refetchInterval: watched ? ASK_EVERY_MS : false,
  });
  const streams = useFriendStreams();
  const stories = useStoryTray();
  // The first page is enough: the soonest come first, and only the next days are on the map.
  const planned = useInfiniteQuery(planQueries.list(planClient, plans.PlanListFilter.UPCOMING));
  const events = useInfiniteQuery(communityQueries.myEvents(eventClient));
  const zone = usePlanZone();
  const callId = useCallSession((state) => state.active?.callId);
  const call = useLive((state) => (callId ? state.calls[callId] : undefined));
  const venueKind = useAudioSession((state) => state.active?.kind);
  const venueId = useAudioSession((state) => state.active?.id);
  const inRooms = useFriendsInRooms(venueId !== undefined);

  useEffect(() => {
    const client = realtime();
    const keys = [...HAPPENING_KEYS, liveKeys.friends];
    const offWelcome = rereadOnWelcome(queryClient, client, keys);
    const offForeground = client.onForeground(() => void reread(queryClient, keys));
    const offFrame = client.onFrame(({ topic, body }) => {
      if (topic) return;
      if (body.case === "feed") {
        const { event } = body.value;
        applyFeedEvent(queryClient, event);
        // A stream shows while it is on air, and that is for the friends' streams to say.
        if (event.case === "happened" && event.value.activity?.kind === "live.started")
          void reread(queryClient, [liveKeys.friends]);
      } else if (body.case === "notes" && body.value.event.case === "storyDeleted")
        dropSubject(queryClient, body.value.event.value.storyId);
      else if (body.case === "moments" && body.value.event.case === "friendPosted")
        void reread(queryClient, [momentKeys.map]);
    });
    client.start();
    return () => {
      offWelcome();
      offForeground();
      offFrame();
    };
  }, [queryClient]);

  // A stream that ended is no longer among the friends' streams, and who came into or left the
  // viewer's room not among those in it; nothing says so to a map.
  const inside = venueId !== undefined;
  useEffect(() => {
    if (!watched) return;
    const keys = [liveKeys.friends, ...(inside ? [spacesKeys.friendsInRooms] : [])];
    const timer = setInterval(() => void reread(queryClient, keys), ASK_EVERY_MS);
    return () => clearInterval(timer);
  }, [queryClient, watched, inside]);

  const answered =
    [newest, streams, stories, todays, planned, events].every((query) => query.isFetched) &&
    // Of other ground than before, what was there stays until it is read.
    (here.data !== undefined || here.isError);

  return useMemo(() => {
    const standing = { viewerId, streams: streams.data ?? [], reels: stories.data ?? [] };
    const venue = venueKind && venueId ? { kind: venueKind, id: venueId } : null;
    return {
      happenings: answered
        ? merged(
            callHappenings(call, viewerId),
            roomHappenings(inRooms.data ?? [], venue),
            listedHappenings(newest.data ?? [], standing),
            listedHappenings(here.data ?? [], standing),
            momentHappenings(todays.data?.moments ?? []),
            planHappenings(planned.data?.pages[0]?.plans ?? [], zone),
            eventHappenings(events.data?.pages[0]?.items ?? []),
          )
        : undefined,
      viewerRooms: new Set([
        ...(call ? [`call:${call.id}`] : []),
        ...(venue ? [`${venue.kind}:${venue.id}`] : []),
      ]),
    };
  }, [
    answered,
    newest.data,
    here.data,
    stories.data,
    streams.data,
    inRooms.data,
    todays.data,
    planned.data,
    events.data,
    zone,
    call,
    venueKind,
    venueId,
    viewerId,
  ]);
}
