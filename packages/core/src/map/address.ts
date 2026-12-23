/**
 * What a link to the map is about: `/map?sos=<id>` (an emergency),
 * `?gathering=<id>`, `?place=<id>`, `?friend=<user id>`, or `?at=<lat>,<lng>`
 * (a point). Both apps read the address here, so a link means the same in each.
 * The plain `/map` is about nothing.
 *
 * Apart from `./subject`, which asks the server for it: reading an address is part
 * of the route, so what stands here is loaded by every page of the web.
 */
export interface MapSubject {
  kind: (typeof KINDS)[number];
  /** The ID, or the point as the address writes it. */
  id: string;
}

/** The kinds in the order they are looked for: an emergency before everything else. */
const KINDS = ["sos", "gathering", "place", "friend", "at"] as const;

/** What the query of an address no longer says once its subject was taken from it. */
export const NO_SUBJECT: Readonly<Record<MapSubject["kind"], undefined>> = {
  sos: undefined,
  gathering: undefined,
  place: undefined,
  friend: undefined,
  at: undefined,
};

/** The subject in the query of a map address, or `null` for the plain map. */
export function mapSubject(query: Readonly<Record<string, unknown>>): MapSubject | null {
  for (const kind of KINDS) {
    const id = query[kind];
    if (typeof id !== "string" || !id) continue;
    if (kind !== "at" || pointOf(id)) return { kind, id };
  }
  return null;
}

/** `35.68,139.76` as a point on the map; anything else is none. */
export function pointOf(at: string): MapPoint | null {
  const [, lat, lng] = /^(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/.exec(at) ?? [];
  if (!lat || !lng) return null;
  const point = { lat: Number(lat), lng: Number(lng) };
  return Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180 ? point : null;
}

export interface MapPoint {
  lat: number;
  lng: number;
}
