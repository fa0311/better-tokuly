import {
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { community, feed, moments, notes, plans } from "@tokuly/api";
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
import { momentQueries } from "@tokuly/core/moments";
import { planQueries } from "@tokuly/core/plans";
import { reread, rereadOnWelcome } from "@tokuly/core/query";
import { spacesKeys } from "@tokuly/core/spaces";
import { storyQueries } from "@tokuly/core/stories";
import { useEffect, useState } from "react";
import { useCurrentCall } from "#/features/chat";
import { useFriendStreams } from "#/features/live";
import { useCurrentVenue, useFriendsInRooms } from "#/features/spaces";
import { accountTimeZone } from "#/lib/account-time";
import { api } from "#/lib/api";
import { realtime } from "#/lib/realtime";
import { mapStoryClient } from "../stories-api";

/** What nobody announces (a friend's new note) is asked for this often while the map is on screen. */
const ASK_EVERY_MS = 60_000;

const activityClient = () => api().service(feed.ActivityService);
const storyClient = () => api().service(notes.StoryService);
const planClient = () => api().service(plans.PlanService);
const eventClient = () => api().service(community.CommunityEventService);
const momentClient = () => api().service(moments.MomentService);

interface Sources {
  /** `undefined` until every feature has answered once (or failed to). */
  happenings: Happening[] | undefined;
  /** Watched by the viewer, or taken back by whoever made it: off the layer at once. */
  withdrawn: ReadonlySet<string>;
  viewerRooms: ReadonlySet<string>;
}

/**
 * Everything the features know that belongs on the map. Each is asked through
 * its own query, so what its feature already keeps current (stories, streams,
 * moments) is current here too.
 */
export function useHappeningSources(viewerId: string): Sources {
  const queryClient = useQueryClient();
  const activity = useQuery({
    queryKey: mapKeys.friendsActivity,
    queryFn: async () =>
      (await activityClient().listFriendsActivity({ page: { limit: 50 } })).cards,
    staleTime: 30_000,
    refetchInterval: ASK_EVERY_MS,
  });
  const reels = useQuery({
    queryKey: mapKeys.storyReels,
    queryFn: async () => (await mapStoryClient().listMapStories({})).reels,
    staleTime: 30_000,
    refetchInterval: ASK_EVERY_MS,
  });
  const streams = useFriendStreams();
  const stories = useQuery(storyQueries.tray(storyClient));
  const todays = useQuery(momentQueries.map(momentClient));
  // The first page is enough: the soonest come first, and only the next days are on the map.
  const planned = useInfiniteQuery(planQueries.list(planClient, plans.PlanListFilter.UPCOMING));
  const events = useInfiniteQuery(communityQueries.myEvents(eventClient));
  const call = useCurrentCall();
  const venue = useCurrentVenue();
  const inRooms = useFriendsInRooms(venue !== null);
  const [deleted, setDeleted] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    const client = realtime();
    const offWelcome = rereadOnWelcome(queryClient, client, [
      mapKeys.friendsActivity,
      mapKeys.storyReels,
      liveKeys.friends,
    ]);
    const offForeground = client.onForeground(() => void rereadFeed(queryClient));
    const offFrame = client.onFrame(({ topic, body }) => {
      if (topic) return;
      if (body.case === "notify" && body.value.event.case === "received") {
        // Friends are told of a stream by a notification: whose it is says their activity.
        if (body.value.event.value.notification?.kind === "live.started")
          void rereadFeed(queryClient);
      } else if (body.case === "notes" && body.value.event.case === "storyDeleted") {
        const { storyId } = body.value.event.value;
        setDeleted((all) => new Set(all).add(`story:${storyId}`));
      } else if (body.case === "moments" && body.value.event.case === "deleted") {
        const { momentId } = body.value.event.value;
        setDeleted((all) => new Set(all).add(`moment:${momentId}`));
      }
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
  const inside = venue !== null;
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      void reread(queryClient, [liveKeys.friends, ...(inside ? [spacesKeys.friendsInRooms] : [])]);
    }, ASK_EVERY_MS);
    return () => clearInterval(timer);
  }, [queryClient, inside]);

  const entries = activityEntries(activity.data ?? []);
  const told = storyHappenings(stories.data ?? [], viewerId);
  const together = callHappenings(call, viewerId);
  const inRoom = roomHappenings(inRooms.data ?? [], venue);
  const answered = [activity, reels, streams, stories, todays, planned, events].every(
    (query) => query.isFetched,
  );
  return {
    happenings: answered
      ? merged(
          liveHappenings(streams.data ?? [], entries),
          together,
          inRoom,
          told.happenings,
          momentHappenings(todays.data?.moments ?? []),
          mapStoryHappenings(reels.data ?? []),
          activityHappenings(entries),
          planHappenings(planned.data?.pages[0]?.plans ?? [], accountTimeZone()),
          eventHappenings(events.data?.pages[0]?.items ?? []),
        )
      : undefined,
    withdrawn: new Set([...told.watched, ...deleted]),
    viewerRooms: new Set([
      ...(call ? [`call:${call.id}`] : []),
      ...(venue ? [`${venue.kind}:${venue.id}`] : []),
    ]),
  };
}

function rereadFeed(queryClient: QueryClient): Promise<unknown> {
  return reread(queryClient, [mapKeys.friendsActivity, mapKeys.storyReels, liveKeys.friends]);
}
