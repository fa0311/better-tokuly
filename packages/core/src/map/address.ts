/**
 * What a link to the map is about: `/map?sos=<id>` (an emergency),
 * `?gathering=<id>`, `?place=<id>`, `?friend=<user id>`, `?meet=<user id>` (picked, to meet
 * halfway: `../meet`), `?reel=<user id>` (what they did lately, played), `?group=<conversation id>` (the friends in a group chat),
 * `?room=<id>` (the friends in a room of spaces or a group's call),
 * `?post=<kind>:<id>` (something posted, where it happened), `?plan=<id>` (a plan, at its place), `?drop=<id>` (a drop), or
 * `?at=<lat>,<lng>` (a point; `&name=` is what a search called it). Both apps read the address here, so a link means the same in each.
 * The plain `/map` is about nothing.
 *
 * Apart from `./subject`, which asks the server for it: reading an address is part
 * of the route, so what stands here is loaded by every page of the web.
 */
export interface MapSubject {
  kind: (typeof KINDS)[number];
  /** The ID, or the post or the point as the address writes it. */
  id: string;
  /** What the point is called, where the address says so. */
  name?: string;
}

/** The kinds in the order they are looked for: an emergency before everything else. */
const KINDS = [
  "sos",
  "gathering",
  "place",
  "friend",
  "meet",
  "reel",
  "group",
  "room",
  "post",
  "plan",
  "drop",
  "at",
] as const;

/** What the query of an address no longer says once its subject was taken from it. */
export const NO_SUBJECT: Readonly<Record<MapSubject["kind"] | "name", undefined>> = {
  sos: undefined,
  gathering: undefined,
  place: undefined,
  friend: undefined,
  meet: undefined,
  reel: undefined,
  group: undefined,
  room: undefined,
  post: undefined,
  plan: undefined,
  drop: undefined,
  at: undefined,
  name: undefined,
};

/** The map playing this day of the account's calendar (`YYYY-MM-DD`). */
export const replayPath = (date: string): string => `/map?panel=replay&day=${date}`;

/** The day an address of the replay names, as it is written there (`dayToPlay` says whether it is one). */
export const replayDayOf = ({ day }: Readonly<Record<string, unknown>>): string | undefined =>
  typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : undefined;

/**
 * Whose あしあと the map shows as its layer: one's own (`me`), one's own and the friends' (`all`), or
 * one person's (their user ID).
 */
export type FootprintsOf = string;

/** The map with あしあと on. */
export const footprintsPath = (of: FootprintsOf = "me"): string =>
  `/map?footprints=${encodeURIComponent(of)}`;

/** Whose あしあと an address of the map has on; `?panel=turf` is how everyone's was asked for before. */
export function footprintsOf({
  footprints,
  panel,
}: Readonly<Record<string, unknown>>): FootprintsOf | undefined {
  if (typeof footprints === "string" && /^[\w-]+$/.test(footprints)) return footprints;
  return panel === "turf" ? "all" : undefined;
}

/** The map at whoever sent this SOS, as its push opens it. */
export const sosPath = (sosId: string): string => `/map?sos=${encodeURIComponent(sosId)}`;

/** The map at a drop. */
export const dropPath = (dropId: string): string => `/map?drop=${encodeURIComponent(dropId)}`;

/** The map at the place of a plan, which says no place itself: whoever opens the link is asked for. */
export const planOnMapPath = (planId: string): string => `/map?plan=${encodeURIComponent(planId)}`;

/** The map at the friends who are in this room of spaces or this group's call (`TogetherPlace.id`). */
export const roomOnMapPath = (id: string): string => `/map?room=${encodeURIComponent(id)}`;

/** The map playing what this person did lately. */
export const reelPath = (userId: string): string => `/map?reel=${encodeURIComponent(userId)}`;

/** As long as the name of a place in a note or a chat may be. */
const POINT_NAME_MAX = 100;

/** The subject in the query of a map address, or `null` for the plain map. */
export function mapSubject(query: Readonly<Record<string, unknown>>): MapSubject | null {
  for (const kind of KINDS) {
    const id = query[kind];
    if (typeof id !== "string" || !id) continue;
    if (kind === "at") {
      if (!pointOf(id)) continue;
      const name = typeof query.name === "string" ? query.name.trim().slice(0, POINT_NAME_MAX) : "";
      return { kind, id, ...(name && { name }) };
    }
    if (kind !== "post" || postOf(id)) return { kind, id };
  }
  return null;
}

/** The kinds of post, as an address tells them apart; a `question` is one with its answer. */
export const POST_KINDS = [
  "note",
  "short",
  "video",
  "stream",
  "story",
  "moment",
  "vlog",
  "question",
] as const;
export type PostKind = (typeof POST_KINDS)[number];

export interface PostRef {
  kind: PostKind;
  id: string;
}

/** `note:<id>` as a post; anything else is none. */
export function postOf(post: string): PostRef | null {
  const [, name, id] = /^([a-z]+):([\w-]+)$/.exec(post) ?? [];
  const kind = POST_KINDS.find((known) => known === name);
  return kind && id ? { kind, id } : null;
}

/**
 * The map at the post, where the server puts it for whoever opens the link: the address says no
 * place, since who may know it is asked again each time.
 */
export const postOnMapPath = ({ kind, id }: PostRef): string =>
  `/map?post=${encodeURIComponent(`${kind}:${id}`)}`;

/** A coordinate as an address writes it. The web's router has made a number of it already. */
const degrees = (value: unknown): number =>
  typeof value === "string" && /^-?\d{1,3}(?:\.\d+)?(?:e-\d+)?$/.test(value)
    ? Number(value)
    : typeof value === "number"
      ? value
      : Number.NaN;

/**
 * The point two parts of an address name; `null` when either cannot be read or is not on the globe.
 * Every coordinate out of an address is read here: a map given `NaN` takes the app down.
 */
export function pointFrom(lat: unknown, lng: unknown): MapPoint | null {
  const point = { lat: degrees(lat), lng: degrees(lng) };
  // Written so that `NaN` is refused as well.
  return Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180 ? point : null;
}

/** `35.68,139.76` as a point on the map; anything else is none. */
export function pointOf(at: string): MapPoint | null {
  const [lat, lng, ...rest] = at.split(",");
  return rest.length === 0 ? pointFrom(lat, lng) : null;
}

/** A point as an address writes it: what {@link pointOf} reads. */
export const wherePoint = ({ lat, lng }: MapPoint): string => `${lat},${lng}`;

/** Where a thing is, as far as it says: a place of the map's directory, a point, or only a name. */
export interface Whereabouts {
  placeId?: string;
  location?: MapPoint;
}

/** The map at what a search found, under the name it was found by. */
export function foundPath({ placeId, location, name }: Whereabouts & { name: string }): string {
  const path = wherePath({ placeId, location }) ?? "/map";
  return placeId || !location ? path : `${path}&name=${encodeURIComponent(name)}`;
}

/**
 * What the map's address asks for to show it, for the line that names it: the place when it was
 * picked from the map's directory, else the point; `null` for a name nobody put on the map.
 */
export function whereQuery({
  placeId,
  location,
}: Whereabouts): { place: string } | { at: string } | null {
  if (placeId) return { place: placeId };
  return location ? { at: wherePoint(location) } : null;
}

/** {@link whereQuery} as a path. */
export function wherePath(where: Whereabouts): string | null {
  const [asked] = Object.entries(whereQuery(where) ?? {});
  return asked ? `/map?${asked[0]}=${encodeURIComponent(asked[1])}` : null;
}

/** A pressed point as an address writes it: to about a metre, on the one turn of the globe there is. */
export function pressedPoint(lng: number, lat: number): MapPoint {
  const metre = (degrees: number) => Number(degrees.toFixed(5));
  return { lat: metre(lat), lng: metre(((((lng + 180) % 360) + 360) % 360) - 180) };
}

export interface MapPoint {
  lat: number;
  lng: number;
}
