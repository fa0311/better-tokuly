import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { community, feed, moments, notes, plans } from "@tokuly/api";
import { communityQueries } from "@tokuly/core/community";
import {
  type Area,
  applyFeedEvent,
  areaOf,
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
import { useMap } from "../map-view";

/** What nobody announces (a stream ended, a friend left the room) is asked for this often while the map is on screen. */
const ASK_EVERY_MS = 60_000;

const happeningClient = () => api().service(feed.HappeningService);
const storyClient = () => api().service(notes.StoryService);
const planClient = () => api().service(plans.PlanService);
const eventClient = () => api().service(community.CommunityEventService);
const momentClient = () => api().service(moments.MomentService);

interface Sources {
  /** `undefined` until every feature has answered once (or failed to). */
  happenings: Happening[] | undefined;
  viewerRooms: ReadonlySet<string>;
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
 * (who is on air, which stories were watched, moments, calls, plans).
 */
export function useHappeningSources(viewerId: string): Sources {
  const queryClient = useQueryClient();
  const newest = useQuery(happeningQueries.newest(happeningClient));
  const here = useQuery(happeningQueries.within(happeningClient, useArea()));
  const streams = useFriendStreams();
  const stories = useQuery(storyQueries.tray(storyClient));
  // Read whenever a map opens, as the listings are.
  const todays = useQuery({ ...momentQueries.map(momentClient), refetchOnMount: "always" });
  // The first page is enough: the soonest come first, and only the next days are on the map.
  const planned = useInfiniteQuery(planQueries.list(planClient, plans.PlanListFilter.UPCOMING));
  const events = useInfiniteQuery(communityQueries.myEvents(eventClient));
  const call = useCurrentCall();
  const venue = useCurrentVenue();
  const inRooms = useFriendsInRooms(venue !== null);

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

  const together = callHappenings(call, viewerId);
  const inRoom = roomHappenings(inRooms.data ?? [], venue);
  const answered =
    [newest, streams, stories, todays, planned, events].every((query) => query.isFetched) &&
    // Of other ground than before, what was there stays until it is read.
    (here.data !== undefined || here.isError);
  const standing = { viewerId, streams: streams.data ?? [], reels: stories.data ?? [] };
  return {
    happenings: answered
      ? merged(
          together,
          inRoom,
          listedHappenings(newest.data ?? [], standing),
          listedHappenings(here.data ?? [], standing),
          momentHappenings(todays.data?.moments ?? []),
          planHappenings(planned.data?.pages[0]?.plans ?? [], accountTimeZone()),
          eventHappenings(events.data?.pages[0]?.items ?? []),
        )
      : undefined,
    viewerRooms: new Set([
      ...(call ? [`call:${call.id}`] : []),
      ...(venue ? [`${venue.kind}:${venue.id}`] : []),
    ]),
  };
}
