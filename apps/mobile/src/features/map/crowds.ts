import type { geo } from "@tokuly/api";
import { fanOut, pinStacks } from "@tokuly/core/map";

/** Friends whose pins would cover each other at the current zoom, drawn as one stack. */
export interface Crowd {
  /** The members' IDs, sorted: the same crowd keeps its key while the map moves. */
  key: string;
  lng: number;
  lat: number;
  members: geo.FriendLocation[];
  /** The zoom at which the stack parts; `Infinity` for friends in the very same place. */
  partsAt: number;
}

/**
 * The pins that overlap at `zoom`, grouped (`pinStacks`, the web's stacks);
 * each stack sits in the middle of its members. `apart` (the friend whose
 * card is open, whoever has an SOS running) is never stacked.
 */
export function crowdsAt(
  pins: geo.FriendLocation[],
  zoom: number,
  apart: ReadonlySet<string> = new Set(),
): Crowd[] {
  const byId = new Map(
    pins.flatMap((location) =>
      location.position && !apart.has(location.userId)
        ? [[location.userId, location] as const]
        : [],
    ),
  );
  const stacks = pinStacks(
    [...byId.values()].map((location) => ({
      id: location.userId,
      lng: location.position?.lng ?? 0,
      lat: location.position?.lat ?? 0,
    })),
    zoom,
  );
  return stacks.map((stack) => ({
    key: stack.ids.join(","),
    lng: stack.lng,
    lat: stack.lat,
    members: stack.ids.flatMap((id) => byId.get(id) ?? []),
    partsAt: stack.partsAt,
  }));
}

/**
 * The gatherings as crowds of their own: their members stand together at any zoom, in the middle of
 * them. Whoever has an SOS running (`apart`) keeps a pin of their own.
 */
export function gatheringCrowds(
  gatherings: readonly geo.Gathering[],
  pins: geo.FriendLocation[],
  apart: ReadonlySet<string> = new Set(),
): (Crowd & { gathering: geo.Gathering })[] {
  return gatherings.flatMap((gathering) => {
    const { id, center, members } = gathering;
    if (!center) return [];
    const ids = new Set(members.map(({ user }) => user?.id));
    return [
      {
        key: `gathering:${id}`,
        gathering,
        lng: center.lng,
        lat: center.lat,
        members: pins.filter(({ userId }) => ids.has(userId) && !apart.has(userId)),
        partsAt: Number.POSITIVE_INFINITY,
      },
    ];
  });
}

/** One of a stack that is fanned out, for the map: all of them stand on the stack's spot, each beside it. */
export interface FannedPin {
  location: geo.FriendLocation;
  spot: { lng: number; lat: number };
  offset: [number, number];
  rank: number;
}

/** The members of a stack that is fanned out around it (`fanOut`, as on the web). */
export const fannedPins = ({ lng, lat, members }: Crowd): FannedPin[] =>
  fanOut(members).map(({ member, offset, rank }) => ({
    location: member,
    spot: { lng, lat },
    offset,
    rank,
  }));

/** `[west, south, east, north]` around these pins, for the camera. */
export function boundsOf(pins: readonly geo.FriendLocation[]): [number, number, number, number] {
  return boundsOfPoints(pins.flatMap(({ position }) => (position ? [position] : [])));
}

/** `[west, south, east, north]` around these points. */
export function boundsOfPoints(
  points: readonly { lng: number; lat: number }[],
): [number, number, number, number] {
  const lngs = points.map(({ lng }) => lng);
  const lats = points.map(({ lat }) => lat);
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
}
