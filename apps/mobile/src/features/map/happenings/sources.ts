import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { feed, plans } from "@tokuly/api";
import { communityQueries } from "@tokuly/core/community";
import {
  activityEntries,
  activityHappenings,
  callHappenings,
  eventHappenings,
  type Happening,
  liveHappenings,
  mapStoryHappenings,
  merged,
  momentHappenings,
  planHappenings,
  roomHappenings,
  storyHappenings,
} from "@tokuly/core/happenings";
import { liveKeys } from "@tokuly/core/live";
import { mapKeys } from "@tokuly/core/map";
import { momentKeys, momentQueries } from "@tokuly/core/moments";
import { planQueries } from "@tokuly/core/plans";
import { reread, rereadOnWelcome } from "@tokuly/core/query";
import { spacesKeys } from "@tokuly/core/spaces";
import { useEffect, useMemo, useState } from "react";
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

/** What nobody announces (a friend's new note) is asked for this often while the map is on screen. */
const ASK_EVERY_MS = 60_000;

const activityClient = () => api().service(feed.ActivityService);
const mapStoryClient = () => api().service(feed.MapStoryService);

export interface Sources {
  /** `undefined` until every feature has answered once (or failed to). */
  happenings: Happening[] | undefined;
  /** Watched by the viewer, or taken back by whoever made it: off the layer at once. */
  withdrawn: ReadonlySet<string>;
  viewerRooms: ReadonlySet<string>;
}

/**
 * Everything the features know that belongs on the map. Each is asked through
 * its own query, so what its feature already keeps current (stories, streams,
 * moments) is current here too. `watched`: the map is on screen; otherwise
 * nothing is asked for.
 */
export function useHappeningSources(viewerId: string, watched: boolean): Sources {
  const queryClient = useQueryClient();
  const refetchInterval = watched ? ASK_EVERY_MS : false;
  const activity = useQuery({
    queryKey: mapKeys.friendsActivity,
    queryFn: async () =>
      (await activityClient().listFriendsActivity({ page: { limit: 50 } })).cards,
    staleTime: 30_000,
    refetchInterval,
  });
  const reels = useQuery({
    queryKey: mapKeys.storyReels,
    queryFn: async () => (await mapStoryClient().listMapStories({})).reels,
    staleTime: 30_000,
    refetchInterval,
  });
  const todays = useQuery({ ...momentQueries.map(momentClient), refetchInterval });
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
  const [deleted, setDeleted] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    const client = realtime();
    const feedKeys = [mapKeys.friendsActivity, mapKeys.storyReels, liveKeys.friends];
    const offWelcome = rereadOnWelcome(queryClient, client, [...feedKeys, momentKeys.map]);
    const offForeground = client.onForeground(() => void reread(queryClient, feedKeys));
    const offFrame = client.onFrame(({ topic, body }) => {
      if (topic) return;
      if (body.case === "notify" && body.value.event.case === "received") {
        // Friends are told of a stream by a notification: whose it is says their activity.
        if (body.value.event.value.notification?.kind === "live.started")
          void reread(queryClient, feedKeys);
      } else if (body.case === "notes" && body.value.event.case === "storyDeleted") {
        const { storyId } = body.value.event.value;
        setDeleted((all) => new Set(all).add(`story:${storyId}`));
      } else if (body.case === "moments" && body.value.event.case === "deleted") {
        const { momentId } = body.value.event.value;
        setDeleted((all) => new Set(all).add(`moment:${momentId}`));
      } else if (body.case === "moments" && body.value.event.case === "friendPosted")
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

  const answered = [activity, reels, streams, stories, todays, planned, events].every(
    (query) => query.isFetched,
  );

  return useMemo(() => {
    const entries = activityEntries(activity.data ?? []);
    const told = storyHappenings(stories.data ?? [], viewerId);
    const venue = venueKind && venueId ? { kind: venueKind, id: venueId } : null;
    return {
      happenings: answered
        ? merged(
            liveHappenings(streams.data ?? [], entries),
            callHappenings(call, viewerId),
            roomHappenings(inRooms.data ?? [], venue),
            told.happenings,
            momentHappenings(todays.data?.moments ?? []),
            mapStoryHappenings(reels.data ?? []),
            activityHappenings(entries),
            planHappenings(planned.data?.pages[0]?.plans ?? [], zone),
            eventHappenings(events.data?.pages[0]?.items ?? []),
          )
        : undefined,
      withdrawn: new Set([...told.watched, ...deleted]),
      viewerRooms: new Set([
        ...(call ? [`call:${call.id}`] : []),
        ...(venue ? [`${venue.kind}:${venue.id}`] : []),
      ]),
    };
  }, [
    answered,
    activity.data,
    stories.data,
    streams.data,
    inRooms.data,
    todays.data,
    reels.data,
    planned.data,
    events.data,
    zone,
    call,
    venueKind,
    venueId,
    viewerId,
    deleted,
  ]);
}
