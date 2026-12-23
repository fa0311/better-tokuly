import {
  chat,
  type common,
  type community,
  type feed,
  live,
  type moments,
  type notes,
  plans,
  type social,
  type spaces,
  toMillis,
  wallet,
} from "@tokuly/api";
import * as v from "valibot";
import { kindEmoji } from "../feed/activity";
import { imageUrl } from "../media/image";
import { addDays, combine } from "../plans/dates";
import { storyCover } from "../stories/cache";
import { BUBBLE_POINTS } from "./layout";
import type { Flight, Happening, HappeningKind } from "./model";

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
      activity?.actor && activity.where?.point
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
    at: entry.where?.point ? { lat: entry.where.point.lat, lng: entry.where.point.lng } : "pin",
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
    moment.author && moment.where?.point && !moment.mine
      ? [
          {
            id: `moment:${moment.id}`,
            kind: "post",
            user: moment.author,
            at: { lat: moment.where.point.lat, lng: moment.where.point.lng },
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

const HOUR = 3_600_000;
/** A plan without an end is taken to last this long. */
const PLAN_LASTS_MS = 3 * HOUR;

/** The viewer's plans at a place on the map: a flag there, theirs and not a person's doing. */
export function planHappenings(list: readonly plans.Plan[], zone: string): Happening[] {
  return list.flatMap((plan) => {
    const location = plan.place?.location;
    const when = planned(plan.time, zone);
    if (!location || !when || plan.over || plan.status === plans.PlanStatus.CANCELLED) return [];
    return [
      {
        id: `plan:${plan.id}`,
        kind: "plan" as const,
        at: { lat: location.lat, lng: location.lng },
        ...when,
        path: `/plans/${plan.id}`,
        emoji: plan.emoji || "📅",
        title: plan.title,
      },
    ];
  });
}

function planned(
  time: plans.PlanTime | undefined,
  zone: string,
): Pick<Happening, "startedAt" | "endedAt" | "allDay"> | null {
  if (time?.start.case === "startAt") {
    const startedAt = toMillis(time.start.value);
    const endedAt =
      time.end.case === "endAt" ? toMillis(time.end.value) : startedAt + PLAN_LASTS_MS;
    return { startedAt, endedAt };
  }
  if (time?.start.case !== "startDate") return null;
  // A day is that day where the plan was written.
  const where = time.timeZone || zone;
  const last = time.end.case === "endDate" ? time.end.value : time.start.value;
  const start = combine(time.start.value, "00:00", where);
  const end = combine(addDays(last, 1), "00:00", where);
  return start && end ? { startedAt: start.getTime(), endedAt: end.getTime(), allDay: true } : null;
}

/** The community events the viewer answered to, where they take place. */
export function eventHappenings(list: readonly community.CalendarEvent[]): Happening[] {
  return list.flatMap((event) => {
    const location = event.place?.location;
    if (!location || !event.startsAt || event.cancelled) return [];
    const startedAt = toMillis(event.startsAt);
    return [
      {
        id: `event:${event.id}`,
        kind: "plan" as const,
        at: { lat: location.lat, lng: location.lng },
        startedAt,
        endedAt: event.endsAt ? toMillis(event.endsAt) : startedAt + PLAN_LASTS_MS,
        path: event.path,
        emoji: "🎪",
        picture: imageUrl(event.cover, BUBBLE_POINTS),
        title: event.title,
      },
    ];
  });
}

/** The gift behind a movement of the viewer's coins, sent or received; hidden and refunded ones fly nowhere. */
export function giftFlight(
  entry: wallet.LedgerEntry | undefined,
  viewerId: string,
  heardAt: number,
): (Flight & { with: common.UserSummary }) | null {
  const other = entry?.counterpart;
  if (!entry || !other || entry.counterpartHidden || entry.refunded) return null;
  if (entry.kind !== wallet.EntryKind.TRANSFER || entry.reason !== "live.gift") return null;
  const sent = entry.coinsDelta < 0n;
  const [from, to] = sent ? [viewerId, other.id] : [other.id, viewerId];
  return {
    id: `gift:${entry.id}`,
    kind: "gift",
    from,
    to,
    by: [from],
    at: toMillis(entry.createdAt),
    heardAt,
    with: other,
  };
}

/** Two of the viewer's friends bumped: the doing of both. */
export function bumpFlight(
  bump: social.Bump,
  heardAt: number,
): (Flight & { people: readonly common.UserSummary[] }) | null {
  const [one, other] = bump.participants;
  if (!one || !other) return null;
  return {
    id: `bump:${bump.id}`,
    kind: "bump",
    from: one.id,
    to: other.id,
    by: [one.id, other.id],
    at: toMillis(bump.createdAt),
    heardAt,
    people: [one, other],
  };
}

/** One list from many sources: the same thing told twice (an entry in two answers) counts once. */
export function merged(...lists: readonly (readonly Happening[])[]): Happening[] {
  const all = new Map<string, Happening>();
  for (const list of lists)
    for (const thing of list) if (!all.has(thing.id)) all.set(thing.id, thing);
  return [...all.values()];
}
