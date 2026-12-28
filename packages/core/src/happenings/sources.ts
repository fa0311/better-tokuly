import {
  chat,
  common,
  type community,
  create,
  feed,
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
import { postKindOf } from "../engagement/subjects";
import { kindEmoji } from "../feed/activity";
import type { Newest } from "../identity/held";
import { imageUrl } from "../media/image";
import { addDays, combine } from "../plans/dates";
import { storyCover } from "../stories/cache";
import type { VoiceRoom } from "../voice";
import { BUBBLE_POINTS } from "./layout";
import type { Listing } from "./listing";
import {
  type DropSeen,
  type Flight,
  type Happening,
  type HappeningKind,
  STORY_LASTS_MS,
  type Way,
} from "./model";

const { WhereSource } = common;

/**
 * Each feature's answers as happenings. Every one reads something the server
 * already gives this viewer under its own audience rule; nothing here decides
 * who may know what, and nothing guesses a position.
 */

/** What a kind of entry is on the layer; any other is news. */
const ENTRY_KINDS: Record<string, HappeningKind> = {
  "note.posted": "post",
  "note.replied": "post",
  "short.published": "post",
  "video.published": "post",
  "ask.answered": "post",
  "moment.posted": "post",
  "vlog.posted": "post",
  "story.posted": "story",
  "live.started": "live",
  "drop.sealed": "drop",
  "drop.opened": "drop",
  "drop.found": "drop",
};

const DROP_STATES: Readonly<Record<string, DropSeen["state"]>> = {
  "drop.sealed": "sealed",
  "drop.opened": "opened",
  "drop.found": "found",
};

/** A trip that is over, with its way and what was posted on it. */
const RECAP = "geo.trip";

/** Entries of the viewer's own log whose plan or event already stands there as a flag. */
const FLAGGED = new Set(["plans.created", "plans.attended", "community.event_attended"]);

/** What says how a story and a stream stand right now; that they are on the map says the server's list. */
export interface Standing {
  viewerId: string;
  /** The friends' streams. */
  streams: readonly live.StreamSummary[];
  /** The stories in the tray. */
  reels: readonly notes.StoryReel[];
}

/**
 * Everything the server's list has, as the map draws it: at the spot it gives.
 * Two kinds are more than where they began. A stream is with the person who
 * broadcasts it for as long as it is on air, and is nothing on a friend's map
 * once it is over. A story is news until it was watched, then a post among
 * others.
 */
export function listedHappenings(listing: Listing, standing: Standing): Happening[] {
  const streams = new Map(
    standing.streams
      .filter((stream) => stream.status === live.StreamStatus.LIVE)
      .map((stream) => [stream.id, stream]),
  );
  const stories = new Map(
    standing.reels.flatMap((reel) => reel.stories.map((story) => [story.id, story] as const)),
  );
  return listing.flatMap(({ activity, along }) => {
    const thing = entryHappening(activity);
    if (!activity || !thing) return [];
    const way = wayOf(activity, along, standing);
    if (way) return [{ ...thing, way }];
    if (thing.drop) return [{ ...thing, ...dropOf(activity, thing.drop, standing.viewerId) }];
    const subjectId = activity.subject?.id ?? "";
    const mine = thing.user?.id === standing.viewerId;
    if (thing.kind === "live") {
      const stream = streams.get(subjectId);
      if (!stream) return mine ? [{ ...thing, kind: "other", called: activity.kindLabel }] : [];
      return [
        {
          ...thing,
          at: "pin",
          picture: imageUrl(stream.thumbnail, BUBBLE_POINTS),
          title: stream.title,
        },
      ];
    }
    if (thing.kind === "story") {
      const story = stories.get(subjectId);
      const news = !mine && story && !story.viewed;
      return [
        {
          ...thing,
          kind: news ? "story" : "post",
          endedAt: thing.startedAt + STORY_LASTS_MS,
          picture: (story && imageUrl(storyCover(story), BUBBLE_POINTS)) || thing.picture,
          title: story?.title || thing.title,
        },
      ];
    }
    return [thing];
  });
}

const DropData = v.pipe(v.string(), v.parseJson(), v.object({ ends_at: v.string() }));

/**
 * What a drop says besides its place: when it ends and, of a found one, who found it. That two found
 * it is news of its own, whether or not the drop was looked at before.
 */
function dropOf(
  { id, dataJson, withUsers }: feed.Activity,
  drop: DropSeen,
  viewerId: string,
): Partial<Happening> {
  const data = v.safeParse(DropData, dataJson);
  const endedAt = data.success ? Date.parse(data.output.ends_at) : Number.NaN;
  return {
    ...(Number.isNaN(endedAt) ? {} : { endedAt }),
    ...(drop.state === "found" && { id: `activity:${id}:found` }),
    drop: { ...drop, foundBy: withUsers.filter((user) => user.id !== viewerId) },
  };
}

/** The way of a trip's recap with what was posted on it; none for anything else. */
function wayOf(
  { kind, where }: feed.Activity,
  along: readonly feed.Activity[],
  standing: Standing,
): Way | undefined {
  const { route } = where ?? {};
  if (kind !== RECAP || !route || route.points.length < 2) return undefined;
  return {
    points: route.points.map(({ lat, lng }) => ({ lat, lng })),
    startedAt: route.startedAt && toMillis(route.startedAt),
    endedAt: route.endedAt && toMillis(route.endedAt),
    along: listedHappenings(
      along.map((activity) => create(feed.HappeningSchema, { activity })),
      standing,
    ),
  };
}

/** One entry of the server's list as it is, whatever became of the thing since; none for one with no place. */
export function entryHappening(entry: feed.Activity | undefined): Happening | null {
  if (!entry) return null;
  const { actor, where } = entry;
  if (!actor || !where?.point || FLAGGED.has(entry.kind)) return null;
  // A trip's recap is news where it led.
  const spot = (entry.kind === RECAP && where.route?.points.at(-1)) || where.point;
  const kind = ENTRY_KINDS[entry.kind];
  const dropState = DROP_STATES[entry.kind];
  return {
    id: `activity:${entry.id}`,
    kind: kind ?? "other",
    called: kind ? undefined : entry.kindLabel || undefined,
    user: actor,
    at: { lat: spot.lat, lng: spot.lng },
    where: whereOf(where),
    startedAt: toMillis(entry.occurredAt),
    // A check-in's page is this very map: it has none of its own.
    path: entry.path === "/map" ? "" : entry.path,
    subjectId: entry.subject?.id,
    drop: dropState && { id: entry.subject?.id ?? "", state: dropState, foundBy: [] },
    post: postOfSubject(entry.subject),
    emoji: kindEmoji(entry.kind),
    picture: entry.imageUrl || undefined,
    title: saidIn(entry) ?? entry.summary,
  };
}

function postOfSubject(subject: common.SubjectRef | undefined): Happening["post"] {
  const kind = postKindOf(subject?.type);
  return kind && subject?.id ? { kind, id: subject.id } : undefined;
}

const whereOf = ({ id, source, placeId }: common.Where): Happening["where"] => ({
  id,
  placeId: placeId || undefined,
  is: source === WhereSource.NAMED_PLACE ? "place" : "person",
});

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
  return entry.kind.startsWith("note.") && said.success ? said.output.text : undefined;
}

/**
 * One moment where it was taken, read by itself; a locked one shows no picture. It is the same
 * thing as its entry in the server's list, which goes by the moment's ID.
 */
export function momentHappening(moment: moments.Moment): Happening | null {
  if (!moment.author || !moment.where?.point) return null;
  return {
    id: `activity:${moment.id}`,
    kind: "post",
    user: moment.author,
    at: { lat: moment.where.point.lat, lng: moment.where.point.lng },
    where: whereOf(moment.where),
    startedAt: toMillis(moment.postedAt),
    path: `/moments/${moment.id}`,
    subjectId: moment.id,
    post: { kind: "moment", id: moment.id },
    emoji: kindEmoji("moment"),
    picture: moment.locked ? undefined : imageUrl(moment.back, BUBBLE_POINTS),
    title: moment.caption,
  };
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

/** A room somebody is in, by its kind and id. */
export type Venue = Pick<VoiceRoom, "kind" | "id">;

const venueOf = ({ spaceId, hangoutId }: spaces.FriendInRoom): Venue =>
  spaceId ? { kind: "space", id: spaceId } : { kind: "hangout", id: hangoutId };

/** Friends inside a room or hangout the viewer is in (`inside`) or could enter: a tap leads there. */
export function roomHappenings(
  friends: readonly spaces.FriendInRoom[],
  inside: Venue | null,
): Happening[] {
  return friends.map((friend) => {
    const venue = venueOf(friend);
    return {
      id: `room:${venue.id}:${friend.user?.id}`,
      kind: inside?.kind === venue.kind && inside.id === venue.id ? "together" : "room",
      user: friend.user,
      at: "pin",
      startedAt: toMillis(friend.since),
      path: venue.kind === "space" ? `/spaces/${venue.id}` : `/spaces/hangouts/${venue.id}`,
      emoji: friend.emoji || "🎧",
      title: friend.title,
      room: `${venue.kind}:${venue.id}`,
    };
  });
}

/** What friends listen to: the song, on their profile. */
export function musicHappenings(friends: readonly social.FriendPlaying[]): Happening[] {
  return friends.flatMap(({ user, nowPlaying }) => {
    if (!user || !nowPlaying) return [];
    const { title, artist, artworkUrl, updatedAt, progressMs } = nowPlaying;
    return [
      {
        // One a person: with the next song it is still what they listen to.
        id: `music:${user.id}`,
        kind: "music" as const,
        user,
        at: "pin" as const,
        startedAt: toMillis(updatedAt) - progressMs,
        path: `/u/${user.handle}`,
        emoji: "🎵",
        picture: artworkUrl || undefined,
        title: [title, artist].filter(Boolean).join(" / "),
      },
    ];
  });
}

/** The calls and rooms the viewer is told of now (`LayerInput.rooms`). */
export function openRooms(
  call: chat.Call | undefined,
  friends: readonly spaces.FriendInRoom[],
  inside: Venue | null,
): ReadonlySet<string> {
  return new Set([
    ...(call ? [`call:${call.id}`] : []),
    ...[...friends.map(venueOf), ...(inside ? [inside] : [])].map(
      ({ kind, id }) => `${kind}:${id}`,
    ),
  ]);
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
        flag: { kind: "plan" as const, id: plan.id },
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
        flag: { kind: "event" as const, id: event.id },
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

/** One list from many: the same thing told twice (by what is new and by what is here) counts once. */
export function merged(...lists: readonly (readonly Happening[])[]): Happening[] {
  const all = new Map<string, Happening>();
  for (const list of lists)
    for (const thing of list) if (!all.has(thing.id)) all.set(thing.id, thing);
  return [...all.values()];
}

/** `happenings` with everybody as they are now, whatever copy each source holds (`useNewest` of the app). */
export const withNewest = (happenings: readonly Happening[], newest: Newest): Happening[] =>
  happenings.map((happening) => {
    const user = newest({ user: happening.user }).user as Happening["user"];
    return user === happening.user ? happening : { ...happening, user };
  });
