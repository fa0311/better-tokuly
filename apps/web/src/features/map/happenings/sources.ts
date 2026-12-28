import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { community, feed, notes, plans, social } from "@tokuly/api";
import { communityQueries } from "@tokuly/core/community";
import { friendKeys, friendQueries } from "@tokuly/core/friends";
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
  musicHappenings,
  openRooms,
  planHappenings,
  roomHappenings,
  withNewest,
} from "@tokuly/core/happenings";
import { liveKeys } from "@tokuly/core/live";
import { planQueries } from "@tokuly/core/plans";
import { reread, rereadOnWelcome } from "@tokuly/core/query";
import { spacesKeys } from "@tokuly/core/spaces";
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

/** What nobody announces: a stream ended, a friend left the room or plays a song. */
const PULLED_KEYS = [liveKeys.friends, spacesKeys.friendsInRooms, friendKeys.playing];
/** It is asked for this often while the map is on screen. */
const ASK_EVERY_MS = 60_000;

const happeningClient = () => api().service(feed.HappeningService);
const friendClient = () => api().service(social.FriendService);
const storyClient = () => api().service(notes.StoryService);
const planClient = () => api().service(plans.PlanService);
const eventClient = () => api().service(community.CommunityEventService);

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
  const events = useInfiniteQuery(communityQueries.myEvents(eventClient));
  const call = useCurrentCall();
  const venue = useVoice((state) => state.active);
  const inRooms = useFriendsInRooms();
  const listening = useQuery(friendQueries.playing(friendClient));

  useEffect(() => {
    const client = realtime();
    const keys = [...HAPPENING_KEYS, liveKeys.friends];
    const offWelcome = rereadOnWelcome(queryClient, client, keys);
    const offForeground = client.onForeground(() => void reread(queryClient, keys));
    const offFrame = client.onFrame(({ topic, body }) => {
      if (topic) return;
      if (body.case === "feed") {
        const { event } = body.value;
        applyFeedEvent(queryClient, i18n.language, body.value);
        if (event.case === "opened") wereOpened(event.value.things);
        // A stream shows while it is on air, and that is for the friends' streams to say.
        if (event.case === "happened" && event.value.ja?.activity?.kind === "live.started")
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

  // A stream that ended is no longer among the friends' streams, and who left a room not among
  // those in one; nor does anything say to a map what friends listen to.
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      void reread(queryClient, PULLED_KEYS);
    }, ASK_EVERY_MS);
    return () => clearInterval(timer);
  }, [queryClient]);

  const together = callHappenings(call, viewerId);
  const inRoom = roomHappenings(inRooms.data ?? [], venue);
  const answered =
    [newest, streams, stories, planned, events].every((query) => query.isFetched) &&
    // Of other ground than before, what was there stays until it is read.
    (here.data !== undefined || here.isLoadingError);
  const standing = { viewerId, streams: streams.data ?? [], reels: stories.data ?? [] };
  return {
    happenings: answered
      ? withNewest(
          merged(
            together,
            inRoom,
            musicHappenings(listening.data ?? []),
            listedHappenings(newest.data ?? [], standing),
            listedHappenings(here.data ?? [], standing),
            planHappenings(planned.data?.pages[0]?.plans ?? [], accountTimeZone()),
            eventHappenings(events.data?.pages[0]?.items ?? []),
          ),
          newestCopy,
        )
      : undefined,
    rooms: openRooms(call, inRooms.data ?? [], venue),
  };
}
