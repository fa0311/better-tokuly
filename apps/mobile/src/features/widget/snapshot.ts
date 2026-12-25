import { type geo, type social, toMillis } from "@tokuly/api";
import {
  friendsAtAGlance,
  type Glance,
  isBlurred,
  type PlaceWords,
  pinState,
  placeWords,
} from "@tokuly/core/map";
import { nameAsGiven } from "#/components/identity";
import { pictureUrl } from "#/lib/picture";

/** The most friends a widget shows, however large it is made. */
export const MOST = 4;
/** How large a face is drawn, in points, and how much larger where a widget has room to spare. */
export const FACE = 40;
export const GROWS = 1.5;

/** A friend as the widget draws them: what the map says of them, in the parts its words are made of. */
export interface ShownFriend {
  id: string;
  name: string;
  place: PlaceWords;
  /** An area, not a spot (`isBlurred`). */
  blurred: boolean;
  /** Stopped sharing: the last spot stands. */
  paused: boolean;
  /** When they were there (ms). */
  at: number;
  /** The file of their picture (`widgetFace`); none for a friend without one. */
  face?: string;
}

/**
 * What the widget shows, as the device keeps it: of one account, the one in use, until that leaves
 * (`./lifecycle.ts`). Nothing in it is worked out here: who is on the map, where and how closely is
 * what the server tells this account, and the map's own rules (`@tokuly/core/map`) word it.
 */
export interface Snapshot {
  /** Raised when the shape changes: another is as good as none. */
  version: 1;
  sessionId: string;
  /** The account shares its own position from here; otherwise nobody is shown. */
  sharing: boolean;
  friends: ShownFriend[];
}

export interface MapData {
  friends: readonly social.Friend[];
  locations: Readonly<Record<string, geo.FriendLocation>>;
  own: { lat: number; lng: number } | null;
  ghost: geo.GetGhostSettingsResponse | undefined;
}

/** The snapshot of `sessionId`, and where the faces in it come from (file name → address). */
export function snapshotOf(
  sessionId: string,
  map: MapData,
  before: Snapshot | null,
  now: number,
): { snapshot: Snapshot; faces: Map<string, string> } {
  const faces = new Map<string, string>();
  const shown = ({ friend, location }: Glance): ShownFriend => {
    const url = pictureUrl(friend.user?.avatar, FACE * GROWS);
    const face = url && `${location.userId}-${fingerprint(url)}`;
    if (url && face) faces.set(face, url);
    return {
      id: location.userId,
      name: friend.nickname || nameAsGiven({ user: friend.user }),
      place: placeWords(location),
      blurred: isBlurred(location),
      paused: pinState(location, now) === "paused",
      at: toMillis(location.recordedAt),
      ...(face && { face }),
    };
  };
  const glances = friendsAtAGlance(
    { ...map, before: before?.friends.map(({ id }) => id) },
    MOST,
    now,
  );
  return {
    snapshot: { version: 1, sessionId, sharing: true, friends: glances.map(shown) },
    faces,
  };
}

/** Nobody is shown to an account that does not share from here. */
export const notSharing = (sessionId: string): Snapshot => ({
  version: 1,
  sessionId,
  sharing: false,
  friends: [],
});

export function parseSnapshot(text: string | null): Snapshot | null {
  if (!text) return null;
  try {
    const kept = JSON.parse(text) as Snapshot;
    return kept.version === 1 ? kept : null;
  } catch {
    return null;
  }
}

/** Tells a new picture from the one a friend had: a file name takes no address. */
function fingerprint(url: string): string {
  let hash = 0;
  for (let i = 0; i < url.length; i++) hash = (hash * 31 + url.charCodeAt(i)) >>> 0;
  return hash.toString(36);
}
