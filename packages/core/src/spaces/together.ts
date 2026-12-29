import { type common, spaces, type Timestamp } from "@tokuly/api";
import type { TogetherKindId } from "./kinds";

/** A friend, and the room or hangout they are in. */
export interface FriendInRoom {
  user: common.UserSummary | undefined;
  place: spaces.TogetherPlace;
  since: Timestamp | undefined;
}

/**
 * The friends in a room or hangout, out of every place somebody is in
 * (`ListTogether`): what a profile and the map say of one friend.
 */
export function friendsInRooms(places: readonly spaces.TogetherPlace[]): FriendInRoom[] {
  return places
    .filter(({ kind }) => kind === spaces.TogetherKind.ROOM || kind === spaces.TogetherKind.HANGOUT)
    .flatMap((place) =>
      place.people
        .filter(({ friend }) => friend)
        .map(({ user, since }) => ({ user, since, place })),
    );
}

/** The places without `userId`, and without those nobody else is known in. */
export function placesWithout(
  places: readonly spaces.TogetherPlace[],
  userId: string,
): spaces.TogetherPlace[] {
  return places.flatMap((place) => {
    const people = place.people.filter(({ user }) => user?.id !== userId);
    if (people.length === place.people.length) return [place];
    return people.length > 0 ? [{ ...place, people }] : [];
  });
}

/** Each kind's messages and the emoji it stands under, in the order of `TOGETHER_IDS`. */
export const TOGETHER_KINDS: readonly {
  id: TogetherKindId;
  kind: spaces.TogetherKind;
  emoji: string;
}[] = [
  { id: "room", kind: spaces.TogetherKind.ROOM, emoji: "🎙️" },
  { id: "hangout", kind: spaces.TogetherKind.HANGOUT, emoji: "🛋️" },
  { id: "study", kind: spaces.TogetherKind.STUDY, emoji: "📚" },
  { id: "party", kind: spaces.TogetherKind.PARTY, emoji: "🍿" },
  { id: "call", kind: spaces.TogetherKind.CALL, emoji: "📞" },
];

/** How often a screen that shows them asks again: not every kind says when somebody comes or goes. */
export const TOGETHER_EVERY_MS = 30_000;

/** A place with the kind it is of. A kind of a newer server is left out: nothing here can draw it. */
export interface TogetherEntry {
  place: spaces.TogetherPlace;
  kind: TogetherKindId;
  /** Its own emoji, or that of its kind. */
  emoji: string;
  /** Who is inside beside the viewer. Nobody in what they started or were asked into, for now. */
  people: common.UserSummary[];
  /** How many are inside beside the first of `people` and the viewer. */
  more: number;
}

export function togetherEntries(places: readonly spaces.TogetherPlace[]): TogetherEntry[] {
  return places.flatMap((place) => {
    const of = TOGETHER_KINDS.find(({ kind }) => kind === place.kind);
    const people = place.people.flatMap(({ user }) => user ?? []);
    if (!of) return [];
    const more = Math.max(0, place.count - (people.length > 0 ? 1 : 0) - (place.joined ? 1 : 0));
    return [{ place, kind: of.id, emoji: place.emoji || of.emoji, people, more }];
  });
}

/** Who is inside, in the words of a card: the first by name, how many, only the viewer, or nobody. */
export function insideWords({ place, people, more }: TogetherEntry) {
  if (people.length > 0) {
    return { key: more > 0 ? "together.insideMore" : "together.inside", count: more } as const;
  }
  if (more > 0) return { key: "together.insideCount", count: place.count } as const;
  return { key: place.joined ? "together.onlyYou" : "together.empty", count: 0 } as const;
}

/**
 * What was started from a group and runs now: its watch parties and study rooms, out of every place
 * the list has. Its voice room and its call are places of it too, and shown by themselves.
 */
export const startedFrom = (
  places: readonly spaces.TogetherPlace[],
  groupId: string,
): TogetherEntry[] =>
  togetherEntries(places.filter((place) => place.groupId === groupId)).filter(
    ({ kind }) => kind === "party" || kind === "study",
  );

/** One kind that has places now, for its chip: how many, and everybody in them, once each. */
export interface TogetherChip {
  id: TogetherKindId;
  emoji: string;
  count: number;
  people: common.UserSummary[];
}

export function togetherChips(entries: readonly TogetherEntry[]): TogetherChip[] {
  return TOGETHER_KINDS.flatMap(({ id, emoji }) => {
    const of = entries.filter(({ kind }) => kind === id);
    const people = new Map(of.flatMap((entry) => entry.people.map((user) => [user.id, user])));
    return of.length > 0 ? [{ id, emoji, count: of.length, people: [...people.values()] }] : [];
  });
}

/** The chips of what goes on with others now, over the conversations: places somebody else is in. */
export const nowChips = (places: readonly spaces.TogetherPlace[]): TogetherChip[] =>
  togetherChips(togetherEntries(places).filter(({ people }) => people.length > 0));
