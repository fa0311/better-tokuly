import { geo, toMillis } from "@tokuly/api";

/**
 * Friends' live locations as an app holds them: the latest location per user
 * ID (as the server lets the viewer see it), who has the app open, and what
 * orders them against a snapshot that answers late. The edits below are what
 * the realtime connection's events do to them.
 *
 * The server numbers every push that changes who is on the viewer's map, or
 * how they are seen — a removal, the pin of someone who just became visible,
 * a pin under another ghost rule — and a snapshot and a pin say how many of
 * them they were read after (`removalSequence`, `locationReadSequence`).
 */
export interface LiveLocations {
  friends: Record<string, geo.FriendLocation>;
  online: Record<string, boolean>;
  /**
   * Who a numbered removal took off the map: the highest number, and the last
   * snapshot asked for before the removal arrived (see `asked`).
   */
  removed: Record<string, Mark>;
  /**
   * Whose pin was pushed, marked the same way (0: the pin had no number, as a friend's first
   * position has none). A snapshot on its way then may have been read before it.
   */
  appeared: Record<string, Mark>;
  /**
   * The last numbered push about each person, marked the same way: a pin read before it, on its
   * way for longer, was overtaken by it.
   */
  changed: Record<string, Mark>;
  /**
   * Who was pushed coming online or going offline, and the last snapshot asked
   * for before that: a snapshot asked for earlier was read before it and does
   * not undo it.
   */
  presence: Record<string, PresenceMark>;
  /**
   * Whose pin is what the device kept from the last run (`withKeptPins`), not yet heard of in
   * this one: a push or the first snapshot replaces it, whatever its time says.
   */
  kept: Record<string, true>;
  /** Snapshots asked for so far; each answer is applied with its ticket. */
  asked: number;
  /** The ticket of the snapshot applied last: older answers are dropped. */
  applied: number;
}

/**
 * A numbered push held against snapshots that may answer late. A snapshot
 * asked for after the push arrived was read after it, so it already says
 * what the push did, and the mark goes when that snapshot is applied.
 */
export interface Mark {
  sequence: bigint;
  after: number;
}

/** A pushed online state held against snapshots that may answer late, as a {@link Mark} is. */
export interface PresenceMark {
  online: boolean;
  after: number;
}

export const NO_LOCATIONS: LiveLocations = {
  friends: {},
  online: {},
  removed: {},
  appeared: {},
  changed: {},
  presence: {},
  kept: {},
  asked: 0,
  applied: 0,
};

/** A snapshot is asked for: its ticket is the new `asked`. */
export function askedForSnapshot(live: LiveLocations): LiveLocations {
  return { ...live, asked: live.asked + 1 };
}

/**
 * A snapshot of every visible friend, asked for with `ticket`: who is not in
 * it leaves the map. The answer can arrive after newer pushes, and after the
 * answer to a snapshot asked for later, which is newer and stands. Otherwise
 * a pin already held stays when it is newer than the snapshot's, or shows them
 * as they are seen since the snapshot was read; someone
 * removed after the snapshot was read does not come back; and someone who
 * appeared after it was read stays, as does someone whose pin came without a
 * number while it was on its way: if they left again before it was read, the
 * push of their removal takes them off. Marks from before the snapshot was asked
 * for are in it, so they are dropped, even when the server's count started
 * over since.
 */
export function withSnapshot(
  live: LiveLocations,
  snapshot: Pick<geo.ListFriendLocationsResponse, "locations" | "removalSequence">,
  ticket: number,
): LiveLocations {
  if (ticket < live.applied) return live;
  const listed = new Set(snapshot.locations.map((location) => location.userId));
  const since = snapshot.removalSequence;
  const removed = pending(live.removed, ticket);
  const appeared = pending(live.appeared, ticket);
  const presence = pending(live.presence, ticket);
  const unsaid = pending(live.changed, ticket);
  const after = (marks: Record<string, Mark>, userId: string) =>
    (marks[userId]?.sequence ?? 0n) > since;
  const shown = (userId: string) => appeared[userId]?.sequence === 0n || after(appeared, userId);
  // Pushed while this snapshot was on its way: newer than what it says.
  const pushed = (userId: string) => presence[userId]?.online;
  const held = (location: geo.FriendLocation) => ({
    location,
    online: pushed(location.userId) ?? live.online[location.userId] ?? location.online,
  });
  const kept = [
    ...snapshot.locations
      .filter((location) => !after(removed, location.userId))
      .map((location) => {
        // A pin the device kept is older than any snapshot, whatever its precision was.
        const pin = live.kept[location.userId] ? undefined : live.friends[location.userId];
        return pin && (after(unsaid, location.userId) || supersedes(pin, location))
          ? held(pin)
          : { location, online: pushed(location.userId) ?? location.online };
      }),
    ...Object.values(live.friends)
      .filter((pin) => !listed.has(pin.userId) && shown(pin.userId))
      .map(held),
  ];
  return {
    friends: Object.fromEntries(kept.map(({ location }) => [location.userId, location])),
    online: Object.fromEntries(
      kept.filter(({ online }) => online).map(({ location }) => [location.userId, true]),
    ),
    removed,
    appeared,
    // Pins read before a change may still be on their way. A snapshot asked for after the change
    // and counting less says that the server's count started over: the number orders nothing now.
    changed: Object.fromEntries(
      Object.entries(live.changed).filter(
        ([userId, mark]) => unsaid[userId] !== undefined || mark.sequence <= since,
      ),
    ),
    presence,
    kept: {},
    asked: live.asked,
    applied: ticket,
  };
}

/** The marks a snapshot asked for with `ticket` may not say yet. */
function pending<M extends { after: number }>(
  marks: Record<string, M>,
  ticket: number,
): Record<string, M> {
  return Object.fromEntries(Object.entries(marks).filter(([, mark]) => mark.after >= ticket));
}

/**
 * Whether a held pin is the newer one. A blurred pin's time is rounded down,
 * so times only compare at the same precision; across precisions the blurred
 * pin stands, until the next push says otherwise.
 */
function supersedes(held: geo.FriendLocation, snapshot: geo.FriendLocation): boolean {
  if (held.precision !== snapshot.precision) return held.precision === geo.GhostMode.BLURRED;
  return toMillis(held.recordedAt) > toMillis(snapshot.recordedAt);
}

/**
 * A friend's new location (which also says whether they are online); after a
 * removal of them, they are back on the map. `removalSequence` is set when the
 * pin follows a change of who is on the map or how. A pin that was overtaken
 * on its way changes nothing: one read (`readSequence`, 0 when the server does
 * not say) before the last change told about them, or an older position of the
 * same kind as the one held.
 */
export function withLocation(
  live: LiveLocations,
  location: geo.FriendLocation,
  removalSequence = 0n,
  readSequence = 0n,
): LiveLocations {
  const last = live.changed[location.userId]?.sequence ?? 0n;
  if (readSequence > 0n && readSequence < last) return live;
  const held = live.kept[location.userId] ? undefined : live.friends[location.userId];
  if (
    removalSequence === 0n &&
    held?.precision === location.precision &&
    toMillis(held.recordedAt) > toMillis(location.recordedAt)
  )
    return live;
  const { [location.userId]: _back, ...removed } = live.removed;
  const { [location.userId]: _fresh, ...kept } = live.kept;
  return {
    ...withPresence(live, location.userId, location.online),
    friends: { ...live.friends, [location.userId]: location },
    removed,
    kept,
    appeared: {
      ...live.appeared,
      [location.userId]: { sequence: removalSequence, after: live.asked },
    },
    changed: changedBy(live, location.userId, removalSequence),
  };
}

/** `changed` after a push about `userId` numbered `sequence` (0: it had no number). */
function changedBy(live: LiveLocations, userId: string, sequence: bigint): Record<string, Mark> {
  if (sequence <= (live.changed[userId]?.sequence ?? 0n)) return live.changed;
  return { ...live.changed, [userId]: { sequence, after: live.asked } };
}

/**
 * A friend came online or went offline (a `PresenceEvent`). A snapshot asked
 * for before it arrived, answering late, does not take it back.
 */
export function withPresence(live: LiveLocations, userId: string, online: boolean): LiveLocations {
  return {
    ...live,
    online: { ...live.online, [userId]: online },
    presence: { ...live.presence, [userId]: { online, after: live.asked } },
  };
}

/**
 * A friend who stopped sharing, or is no longer a friend, leaves the map.
 * `removalSequence` is the removal's number when the server pushed one; a
 * removal without it (0) cannot be ordered against a snapshot.
 */
export function withoutFriend(
  live: LiveLocations,
  userId: string,
  removalSequence = 0n,
): LiveLocations {
  const { [userId]: _removed, ...friends } = live.friends;
  const { [userId]: _gone, ...appeared } = live.appeared;
  const { [userId]: _kept, ...kept } = live.kept;
  const last = live.removed[userId]?.sequence ?? 0n;
  const sequence = removalSequence > last ? removalSequence : last;
  return {
    ...live,
    friends,
    kept,
    removed:
      removalSequence > 0n
        ? { ...live.removed, [userId]: { sequence, after: live.asked } }
        : live.removed,
    appeared,
    changed: changedBy(live, userId, removalSequence),
  };
}

/**
 * The pins the device kept from the last run, shown until this run hears of each friend: where
 * they were last seen, nobody online. Only friends not heard of yet get one, so it never
 * replaces what a push said. Called when the sync starts, before its first snapshot is asked
 * for: later, a kept pin could bring back someone a snapshot left out.
 */
export function withKeptPins(live: LiveLocations, pins: geo.FriendLocation[]): LiveLocations {
  const fresh = pins.filter((pin) => !live.friends[pin.userId] && !live.removed[pin.userId]);
  if (fresh.length === 0) return live;
  return {
    ...live,
    friends: {
      ...live.friends,
      ...Object.fromEntries(fresh.map((pin) => [pin.userId, { ...pin, online: false }])),
    },
    kept: { ...live.kept, ...Object.fromEntries(fresh.map((pin) => [pin.userId, true as const])) },
  };
}

/**
 * Everything forgotten (the account changed), and the answers to snapshots
 * asked for before are dropped when they arrive.
 */
export function cleared(live: LiveLocations): LiveLocations {
  return { ...NO_LOCATIONS, asked: live.asked + 1, applied: live.asked + 1 };
}
