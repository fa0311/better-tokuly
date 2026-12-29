import type { QueryClient } from "@tanstack/query-core";
import type { chat, feed, live, notes, plans, social } from "@tokuly/api";
import { friendKeys } from "../friends/keys";
import type { Newest } from "../identity/held";
import { liveKeys } from "../live/keys";
import { reread, rereadOnWelcome, type TopicFrame, type WelcomingConnection } from "../query";
import { spacesKeys } from "../spaces/keys";
import type { FriendInRoom } from "../spaces/together";
import { storyKeys } from "../stories/keys";
import { applyFeedEvent, dropSubject, HAPPENING_KEYS, type Listing } from "./listing";
import type { Happening } from "./model";
import {
  callHappenings,
  listedHappenings,
  merged,
  musicHappenings,
  openRooms,
  planHappenings,
  roomHappenings,
  type Standing,
  type Venue,
  withNewest,
} from "./sources";

/** How the friends' streams and stories stood when they were last read, for what is asked outside a screen. */
export const standingHeld = (queryClient: QueryClient, viewerId: string): Standing => ({
  viewerId,
  streams: queryClient.getQueryData<live.StreamSummary[]>(liveKeys.friends) ?? [],
  reels: queryClient.getQueryData<notes.StoryReel[]>(storyKeys.tray) ?? [],
});

// ── What each feature knows ──

/** What every feature last read; left out until it has. */
export interface MapReads extends Standing {
  /** What happened lately, wherever, and what did on the ground on screen. */
  newest?: Listing;
  here?: Listing;
  /** The call the viewer is in, the room, and the friends in one. */
  call: chat.Call | undefined;
  venue: Venue | null;
  inRooms?: readonly FriendInRoom[];
  listening?: readonly social.FriendPlaying[];
  /** The first page is enough: the soonest come first, and only the next days are on the map. */
  planned?: readonly plans.Plan[];
  /** The account's time zone, which the plans are written in. */
  zone: string;
}

/** Everything the features know that belongs on the map, everybody in it as they are now. */
export const happeningsOf = (reads: MapReads, newestCopy: Newest): Happening[] =>
  withNewest(
    merged(
      callHappenings(reads.call, reads.viewerId),
      roomHappenings(reads.inRooms ?? [], reads.venue),
      musicHappenings(reads.listening ?? []),
      listedHappenings(reads.newest ?? [], reads),
      listedHappenings(reads.here ?? [], reads),
      planHappenings(reads.planned ?? [], reads.zone),
    ),
    newestCopy,
  );

/** The rooms that are open, of these reads. */
export const roomsOf = ({ call, inRooms = [], venue }: MapReads): ReadonlySet<string> =>
  openRooms(call, inRooms, venue);

/**
 * Whether every feature has answered once (or failed to), so that the layer does not fill one feature at a time. Of
 * other ground than before, what was there stays until it is read.
 */
export const allAnswered = (
  features: readonly { isFetched: boolean }[],
  here: { data: unknown; isLoadingError: boolean },
): boolean =>
  features.every(({ isFetched }) => isFetched) && (here.data !== undefined || here.isLoadingError);

// ── Keeping it current ──

/** What nobody announces: a stream ended, a friend left the room or plays a song. */
const PULLED_KEYS = [liveKeys.friends, spacesKeys.together, friendKeys.playing];
/** They are read again this often while the map is on screen. */
const PULL_EVERY_MS = 60_000;

/** Reads again what nobody announces, while `watched` says that somebody looks, until the returned function is called. */
export function pullHappenings(
  queryClient: QueryClient,
  watched: () => boolean = () => true,
): () => void {
  const timer = setInterval(() => {
    if (watched()) void reread(queryClient, PULLED_KEYS);
  }, PULL_EVERY_MS);
  return () => clearInterval(timer);
}

/** What this needs of an app's realtime client. */
export interface HappeningsConnection extends WelcomingConnection {
  onFrame(listener: (frame: TopicFrame) => void): () => void;
  onForeground(listener: () => void): () => void;
  start(): void;
}

/**
 * Keeps what the map shows as it is pushed, and reads it again after a gap, until the returned function is called.
 * `opened`: the viewer opened these, on whichever device.
 */
export function hearHappenings(
  queryClient: QueryClient,
  connection: HappeningsConnection,
  { language, opened }: { language(): string; opened(things: readonly string[]): void },
): () => void {
  const keys = [...HAPPENING_KEYS, liveKeys.friends];
  const offWelcome = rereadOnWelcome(queryClient, connection, keys);
  const offForeground = connection.onForeground(() => void reread(queryClient, keys));
  const offFrame = connection.onFrame(({ topic, body }) => {
    if (topic) return;
    if (body.case === "feed") {
      const told = body.value as feed.FeedEvent;
      const { event } = told;
      applyFeedEvent(queryClient, language(), told);
      if (event.case === "opened") opened(event.value.things);
      // A stream shows while it is on air, and that is for the friends' streams to say.
      if (event.case === "happened" && event.value.ja?.activity?.kind === "live.started")
        void reread(queryClient, [liveKeys.friends]);
    } else if (body.case === "notes") {
      const { event } = body.value as notes.NotesEvent;
      if (event.case === "storyDeleted") dropSubject(queryClient, event.value.storyId);
    }
  });
  connection.start();
  return () => {
    offWelcome();
    offForeground();
    offFrame();
  };
}
