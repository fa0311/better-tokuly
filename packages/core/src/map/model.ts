import { geo, toMillis } from "@tokuly/api";
import circle from "@turf/circle";
import { distanceMeters } from "../format";
import { polylinePoints } from "../format/polyline";
import { PIN } from "./pin";

/** Positions older than this are shown as stale (dimmed, with their age). */
export const STALE_AFTER_MS = 10 * 60_000;
/**
 * A blurred pin's time is rounded down to ten-minute steps and only sent when
 * the step changes, so it needs a longer leash before it counts as stale.
 */
export const BLURRED_STALE_AFTER_MS = 30 * 60_000;
/** Faster than this counts as moving. */
export const MOVING_SPEED_MPS = 0.8;
/** Buzz only works this close together (the server's default radius). */
export const BUZZ_RADIUS_M = 200;
/**
 * A bump needs two shakes this close together: the server's 30 m plus up to
 * 30 m of combined GPS error. The button and its explanation both go by it.
 */
export const BUMP_RADIUS_M = 60;

/**
 * How fresh a pin is. A frozen pin is never told apart from a phone that
 * stopped reporting: it simply goes stale.
 */
export type PinState = "live" | "stale" | "paused";

/**
 * Whether the pin is a stand-in for an area, not a position. That stays true
 * however old the pin is: a blurred pin is always drawn as an area.
 */
export function isBlurred(location: geo.FriendLocation): boolean {
  return location.precision === geo.GhostMode.BLURRED;
}

export function pinState(location: geo.FriendLocation, now: number): PinState {
  if (location.sharingPaused) return "paused";
  const age = now - toMillis(location.recordedAt);
  return age > (isBlurred(location) ? BLURRED_STALE_AFTER_MS : STALE_AFTER_MS) ? "stale" : "live";
}

export function isMoving(location: geo.FriendLocation, now: number): boolean {
  return (
    !isBlurred(location) &&
    pinState(location, now) === "live" &&
    location.speedMps >= MOVING_SPEED_MPS
  );
}

/** How long someone has been on the spot, when that is worth showing (five minutes or more). */
export function stayMillis(location: geo.FriendLocation, now: number): number | null {
  const since = toMillis(location.stationarySince);
  if (!since || isMoving(location, now)) return null;
  const stay = now - since;
  return stay >= 5 * 60_000 ? stay : null;
}

/** The rule a friend is under right now: their override if it is still running, else the default. */
export function ghostRuleFor(
  settings: geo.GetGhostSettingsResponse | undefined,
  userId: string,
  now: number,
): geo.GhostMode {
  const running = (setting: geo.GhostSetting | undefined) => {
    if (!setting || setting.mode === geo.GhostMode.UNSPECIFIED) return undefined;
    const until = toMillis(setting.until);
    return until && until <= now ? undefined : setting.mode;
  };
  return (
    running(settings?.overrides[userId]) ?? running(settings?.everyone) ?? geo.GhostMode.PRECISE
  );
}

/**
 * The strictest thing the settings do to anyone, for the indicator on the map. What an account starts
 * with (`everyoneByDefault`: friends see nothing until sharing is turned on) is no ghost mode anybody
 * put on: that sharing is off is said by its own notice.
 */
export function ghostSummary(
  settings: geo.GetGhostSettingsResponse | undefined,
  now: number,
): {
  mode: geo.GhostMode;
  scope: "everyone" | "some";
  hiddenCount: number;
  until: number | null;
} | null {
  if (!settings) return null;
  const everyone = ghostRuleFor(
    { ...settings, overrides: {} } as geo.GetGhostSettingsResponse,
    "",
    now,
  );
  if (everyone !== geo.GhostMode.PRECISE && !settings.everyoneByDefault) {
    return {
      mode: everyone,
      scope: "everyone",
      hiddenCount: 0,
      until: toMillis(settings.everyone?.until) || null,
    };
  }
  const hidden = Object.entries(settings.overrides).filter(
    ([userId]) => ghostRuleFor(settings, userId, now) !== geo.GhostMode.PRECISE,
  );
  if (hidden.length === 0) return null;
  const frozen = hidden.some(([, setting]) => setting.mode === geo.GhostMode.FROZEN);
  const untils = hidden.map(([, setting]) => toMillis(setting.until));
  return {
    mode: frozen ? geo.GhostMode.FROZEN : geo.GhostMode.BLURRED,
    scope: "some",
    hiddenCount: hidden.length,
    // A shared end time is worth showing; mixed ones are not.
    until: untils.every((until) => until && until === untils[0]) ? (untils[0] ?? null) : null,
  };
}

/**
 * Whether the two see each other precisely and live, as far as this client
 * can know: their pin is precise and fresh, and my rule for them is precise.
 * Distances, travel times, trips, bumps and buzzes only exist for such pairs.
 */
export function seeEachOther(
  location: geo.FriendLocation | undefined,
  myRule: geo.GhostMode,
  now: number,
): boolean {
  return (
    Boolean(location?.position) &&
    !isBlurred(location as geo.FriendLocation) &&
    pinState(location as geo.FriendLocation, now) === "live" &&
    myRule === geo.GhostMode.PRECISE
  );
}

/** So far from the middle the faces of a stack that is fanned out leave the stack itself to be seen. */
const FAN_PAIR = 44;
const FAN_RING = 58;

/**
 * Where member `index` of `count` sits when a stack of pins fans out: two
 * side by side, more on a ring starting at the top. A face is a square `PIN.points`
 * wide, and the ring is wide enough for each to stand beside or under the next.
 */
function fanOffset(index: number, count: number): [number, number] {
  if (count === 2) return [index === 0 ? -FAN_PAIR : FAN_PAIR, 0];
  const angleOf = (member: number) => (member / count) * 2 * Math.PI - Math.PI / 2;
  // How far apart neighbours are on a ring of radius 1, the way they are furthest apart.
  const gaps = Array.from({ length: count }, (_, member) =>
    Math.max(
      Math.abs(Math.cos(angleOf(member)) - Math.cos(angleOf(member + 1))),
      Math.abs(Math.sin(angleOf(member)) - Math.sin(angleOf(member + 1))),
    ),
  );
  const radius = Math.max(FAN_RING, Math.ceil(PIN.points / Math.min(...gaps)));
  const angle = angleOf(index);
  return [Math.round(Math.cos(angle) * radius), Math.round(Math.sin(angle) * radius)];
}

/** A member of a stack that is fanned out. */
export interface Fanned<Member> {
  member: Member;
  /** How far from the stack they stand, in points. */
  offset: [number, number];
  /** How many of the others stand behind them: who is lower is in front. */
  rank: number;
}

/** Where the members of a stack stand when it fans out. */
export function fanOut<Member>(members: readonly Member[]): Fanned<Member>[] {
  const offsets = members.map((_, index) => fanOffset(index, members.length));
  return members.map((member, index) => {
    const offset = fanOffset(index, members.length);
    return { member, offset, rank: offsets.filter(([, y]) => y < offset[1]).length };
  });
}

/** A circle around a point as a GeoJSON ring (for accuracy and "somewhere around here" areas). */
export function circleRing(
  center: { lat: number; lng: number },
  radiusMeters: number,
  steps = 48,
): [number, number][] {
  return circle([center.lng, center.lat], radiusMeters, { steps, units: "meters" }).geometry
    .coordinates[0] as [number, number][];
}

/** Decodes a Google encoded polyline (precision 5) into `[lng, lat]` pairs, GeoJSON's order. */
export function decodePolyline(encoded: string): [number, number][] {
  return polylinePoints(encoded).map(([lat, lng]) => [lng, lat]);
}

/** Order for the friend list: nearest first, people without a known distance last. */
export function byDistance<T extends { distance: number | null }>(a: T, b: T): number {
  if (a.distance === null || b.distance === null)
    return Number(a.distance === null) - Number(b.distance === null);
  return a.distance - b.distance;
}

/** Distance between me and a pin, only when it means something (a precise pin). */
export function distanceTo(
  own: { lat: number; lng: number } | null,
  location: geo.FriendLocation | undefined,
): number | null {
  if (!own || !location?.position || isBlurred(location)) return null;
  return distanceMeters(own, location.position);
}
