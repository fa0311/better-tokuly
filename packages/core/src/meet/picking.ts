import type { geo, social } from "@tokuly/api";
import { byDistance, distanceTo, type MapPoint } from "../map";

/** Between fewer than two friends and oneself there is a way there already (「向かう」). */
export const MEET_LEAST = 2;
/** As many as one looks for a place for at a glance; a plan takes far more, once it is made. */
export const MEET_MOST = 8;

export type Pins = Readonly<Record<string, geo.FriendLocation>>;

/** The friends who can be picked: those with a pin on the viewer's map, whatever kind of pin. */
export function pickable(
  pins: Pins,
  friends: Readonly<Record<string, social.Friend>>,
  own: MapPoint | null,
): string[] {
  return Object.values(pins)
    .filter(({ position, userId }) => position && friends[userId]?.user)
    .map((pin) => ({ id: pin.userId, distance: distanceTo(own, pin) }))
    .sort(byDistance)
    .map(({ id }) => id);
}

/** Picks a friend, or everybody of a stack; those who are all picked already are let go again. */
export function toggled(picked: readonly string[], ids: readonly string[]): readonly string[] {
  if (ids.every((id) => picked.includes(id))) return picked.filter((id) => !ids.includes(id));
  return [...new Set([...picked, ...ids])].slice(0, MEET_MOST);
}

/** Those of `picked` who still have a pin: only they count. */
export const stillThere = (picked: readonly string[], pins: Pins): readonly string[] =>
  picked.filter((id) => pins[id]?.position);

/** What the bar says of who is picked. `ready` and `full` can look for a place. */
export type MeetNote = "nobody" | "pick" | "one" | "ready" | "full";

/** `null` while who is on the map is not `known` yet: nobody is told that there are too few. */
export function meetNote(
  shown: readonly string[],
  picked: readonly string[],
  known = true,
): MeetNote | null {
  if (picked.length >= MEET_MOST) return "full";
  if (picked.length >= MEET_LEAST) return "ready";
  if (shown.length < MEET_LEAST) return known ? "nobody" : null;
  return picked.length === 1 ? "one" : "pick";
}

/** Who is picked once the map becomes "pick who": whoever was before, and `userId` with them. */
export function pickedWith(
  picked: readonly string[] | null,
  pins: Pins,
  userId?: string,
): readonly string[] {
  const now = stillThere(picked ?? [], pins);
  return userId && !now.includes(userId) ? toggled(now, [userId]) : now;
}
