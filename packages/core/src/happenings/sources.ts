import {
  chat,
  type feed,
  live,
  type moments,
  type notes,
  type spaces,
  toMillis,
} from "@tokuly/api";
import * as v from "valibot";
import { kindEmoji } from "../feed/activity";
import { imageUrl } from "../media/image";
import { storyCover } from "../stories/cache";
import { BUBBLE_POINTS } from "./layout";
import type { Happening, HappeningKind } from "./model";

/**
 * Each feature's answers as happenings. Every one reads something the server
 * already gives this viewer under its own audience rule; nothing here decides
 * who may know what, and nothing guesses a position: without one from the
 * server a thing is drawn at the person's pin.
 */

/** The entries of the friends' activity, those a burst was collapsed into one card included. */
export function activityEntries(cards: readonly feed.ActivityCard[]): feed.Activity[] {
  return cards.flatMap((card) => (card.activity ? [card.activity, ...card.more] : card.more));
}

/** What a kind of entry is on the layer; kinds missing here are not news on a map. */
const ENTRY_KINDS: Record<string, HappeningKind> = {
  "note.posted": "post",
  "short.published": "post",
  "video.published": "post",
  "quest.level_up": "other",
  "quest.badge": "other",
  "school.studied": "other",
  "geo.new_region": "other",
  "stamp.pack.published": "other",
};

/** Notes, shorts, videos and steps of friends, from the activity they share with friends. */
export function activityHappenings(entries: readonly feed.Activity[]): Happening[] {
  return entries.flatMap((entry) => {
    const kind = ENTRY_KINDS[entry.kind];
    return kind && entry.actor ? [fromEntry(entry, kind)] : [];
  });
}

/** Everything friends did at a place in the last days: the map stories, now part of the layer. */
export function mapStoryHappenings(reels: readonly feed.MapStoryReel[]): Happening[] {
  return reels.flatMap((reel) =>
    reel.items.flatMap(({ activity }) =>
      activity?.actor && activity.location
        ? [fromEntry(activity, ENTRY_KINDS[activity.kind] ?? "other")]
        : [],
    ),
  );
}

function fromEntry(entry: feed.Activity, kind: HappeningKind): Happening {
  return {
    id: `activity:${entry.id}`,
    kind,
    user: entry.actor,
    at: entry.location ? { lat: entry.location.lat, lng: entry.location.lng } : "pin",
    startedAt: toMillis(entry.occurredAt),
    // A check-in's page is this very map: it has none of its own.
    path: entry.path === "/map" ? "" : entry.path,
    emoji: kindEmoji(entry.kind),
    picture: entry.imageUrl || undefined,
    title: saidIn(entry) ?? entry.summary,
  };
}

const Said = v.pipe(
  v.string(),
  v.parseJson(),
  v.object({
    text: v.pipe(v.string(), v.trim(), v.minLength(1)),
    content_warning: v.literal(false),
  }),
);

/** The words of a note, which its entry carries; one behind a content warning keeps them to its page. */
function saidIn(entry: feed.Activity): string | undefined {
  const said = v.safeParse(Said, entry.dataJson);
  return entry.kind === "note.posted" && said.success ? said.output.text : undefined;
}

/**
 * Friends who broadcast. A stream names its channel, not its owner; that a
 * friend is behind it is said by their activity entry, which only friends
 * get: without one the stream has nobody to be drawn at.
 */
export function liveHappenings(
  streams: readonly live.StreamSummary[],
  entries: readonly feed.Activity[],
): Happening[] {
  const owners = new Map(
    entries
      .filter((entry) => entry.kind === "live.started" && entry.subject && entry.actor)
      .map((entry) => [entry.subject?.id, entry]),
  );
  return streams.flatMap((stream) => {
    const entry = owners.get(stream.id);
    if (!entry || stream.status !== live.StreamStatus.LIVE) return [];
    return [
      {
        id: `live:${stream.id}`,
        kind: "live",
        user: entry.actor,
        at: "pin",
        startedAt: toMillis(stream.startedAt) || toMillis(entry.occurredAt),
        path: entry.path,
        emoji: "🔴",
        picture: imageUrl(stream.thumbnail, BUBBLE_POINTS),
        title: stream.title,
      },
    ];
  });
}

/** Stories a friend posted that the viewer has not watched yet, and the IDs of those they have. */
export function storyHappenings(
  reels: readonly notes.StoryReel[],
  viewerId: string,
): { happenings: Happening[]; watched: string[] } {
  const stories = reels
    .filter((reel) => reel.user && reel.user.id !== viewerId)
    .flatMap((reel) => reel.stories.map((story) => ({ story, user: reel.user })));
  return {
    happenings: stories
      .filter(({ story }) => !story.viewed)
      .map(({ story, user }) => ({
        id: `story:${story.id}`,
        kind: "story",
        user,
        at: "pin",
        startedAt: toMillis(story.createdAt),
        path: `/stories/${story.id}`,
        emoji: "📸",
        picture: imageUrl(storyCover(story), BUBBLE_POINTS),
        title: story.title,
      })),
    watched: stories.filter(({ story }) => story.viewed).map(({ story }) => `story:${story.id}`),
  };
}

/** Friends' moments of today, where they were taken; a locked one shows no picture. */
export function momentHappenings(list: readonly moments.Moment[]): Happening[] {
  return list.flatMap((moment) =>
    moment.author && moment.location && !moment.mine
      ? [
          {
            id: `moment:${moment.id}`,
            kind: "post",
            user: moment.author,
            at: { lat: moment.location.lat, lng: moment.location.lng },
            startedAt: toMillis(moment.postedAt),
            path: `/moments/${moment.id}`,
            emoji: "⚡",
            picture: moment.locked ? undefined : imageUrl(moment.back, BUBBLE_POINTS),
            title: moment.caption,
          },
        ]
      : [],
  );
}

const JOINED = chat.CallParticipantState.JOINED;

/** Who is in the call the viewer is in. Only that call: nobody is told of others. */
export function callHappenings(call: chat.Call | undefined, viewerId: string): Happening[] {
  if (!call?.participants.some(({ user, state }) => user?.id === viewerId && state === JOINED))
    return [];
  return call.participants
    .filter(({ user, state }) => user && user.id !== viewerId && state === JOINED)
    .map(({ user, joinedAt }) => ({
      id: `call:${call.id}:${user?.id}`,
      kind: "together",
      user,
      at: "pin",
      startedAt: toMillis(joinedAt),
      path: `/chat/${call.conversationId}`,
      emoji: "🎧",
      title: "",
      room: `call:${call.id}`,
    }));
}
/** Friends inside the room or hangout the viewer is inside. */
export function roomHappenings(
  friends: readonly spaces.FriendInRoom[],
  venue: { kind: "space" | "hangout"; id: string } | null,
): Happening[] {
  if (!venue?.id) return [];
  return friends
    .filter((friend) => (venue.kind === "space" ? friend.spaceId : friend.hangoutId) === venue.id)
    .map((friend) => ({
      id: `room:${venue.id}:${friend.user?.id}`,
      kind: "together",
      user: friend.user,
      at: "pin",
      startedAt: toMillis(friend.since),
      path: venue.kind === "space" ? `/spaces/${venue.id}` : `/hangouts/${venue.id}`,
      emoji: friend.emoji || "🎧",
      title: friend.title,
      room: `${venue.kind}:${venue.id}`,
    }));
}

/** One list from many sources: the same thing told twice (an entry in two answers) counts once. */
export function merged(...lists: readonly (readonly Happening[])[]): Happening[] {
  const all = new Map<string, Happening>();
  for (const list of lists)
    for (const thing of list) if (!all.has(thing.id)) all.set(thing.id, thing);
  return [...all.values()];
}
