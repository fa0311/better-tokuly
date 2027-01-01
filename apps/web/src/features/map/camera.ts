import { isBlurred } from "@tokuly/core/map";
import type { Map as MapLibreMap, PaddingOptions } from "maplibre-gl";
import { useLocations } from "#/stores/locations";
import { fitMapToPoints, useMap } from "./map-view";

function reducedMotion(): boolean {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.dopa === "0"
  );
}

/**
 * Where the camera was last sent. The sheet that opens with a flight changes the map's padding only
 * when it rests, which on a slow phone is long after the map got there; whoever applies the padding
 * lands the flight in what is still visible. Any move of the map to somewhere else ends it.
 */
let aim: (Aim & { at: number }) | null = null;

/** A point at a zoom, or several points to have in view. */
type Aim =
  | { lng: number; lat: number; zoom: number }
  | { points: { lng: number; lat: number }[]; maxZoom: number; animate: boolean };

/** Goes with every camera call that keeps to the aim, and so with the events of that move. */
export const AIMED = { aimed: true } as const;
/** The same of a move that only follows what covers the map: nobody looks elsewhere because of it. */
const ONLY_COVERED = { ...AIMED, onlyCovered: true } as const;

/** A move of the map began: one that is not {@link AIMED} gives the aim up. */
export function onMoveStart(event: object): void {
  if (!("aimed" in event)) aim = null;
}

/**
 * Where to land with a new padding: during the flight always, later when the sheets cover `more` of
 * the map than before. When they cover less (one closed) the flight is over, and the map stays; it
 * stays too when they cover as much as before and only what floats along the top has changed.
 */
export function takeAim(more: number): Aim | null {
  const target = aim;
  if (target && performance.now() - target.at < 1500) return target;
  if (more < 0) aim = null;
  return more > 0 ? aim : null;
}

/** What the sheets and what floats over a map leave of it: for several points, and for one pin to stand whole in. */
interface Room {
  padding: Required<PaddingOptions>;
  onPin: Required<PaddingOptions>;
}
const rooms = new WeakMap<MapLibreMap, Room>();

/** What stands of a pin above the spot it points at, and the least that is left below it. */
const PIN_ABOVE = 110;
const PIN_BELOW = 12;

/**
 * The room a map of `height` has with this padding. One pin is looked at in the middle of it, or lower where that
 * would put its face under what ends at `tabs`: however much a sheet takes, the pin stands between the two.
 */
export function roomOf(height: number, padding: Room["padding"], tabs: number): Room {
  const foot = height - padding.bottom;
  const middle = (padding.top + foot) / 2;
  const spot = Math.min(Math.max(middle, tabs + PIN_ABOVE), Math.max(middle, foot - PIN_BELOW));
  return { padding, onPin: { ...padding, top: 2 * spot - foot } };
}

/** From now on what flies the map lands in this room. */
export const setRoom = (map: MapLibreMap, room: Room): void => void rooms.set(map, room);

/** The same, and the map takes it at once: what is seen of it stays where it is. */
export function keepRoom(map: MapLibreMap, room: Room): void {
  setRoom(map, room);
  const { padding } = room;
  const { clientWidth, clientHeight } = map.getContainer();
  const center = map.unproject([
    (padding.left + clientWidth - padding.right) / 2,
    (padding.top + clientHeight - padding.bottom) / 2,
  ]);
  map.jumpTo({ padding, center }, ONLY_COVERED);
}

/**
 * Flies the map to a point. It zooms in to `minZoom` when farther out, and
 * out to `maxZoom` when closer in (to show a whole area), otherwise the zoom
 * stays as the person left it.
 */
export function useFlyTo(): (lng: number, lat: number, minZoom?: number, maxZoom?: number) => void {
  const map = useMap();
  return (lng, lat, minZoom = 15, maxZoom = 22) => {
    const zoom = Math.min(Math.max(map.getZoom(), minZoom), Math.max(minZoom, maxZoom));
    aim = { lng, lat, zoom, at: performance.now() };
    const room = rooms.get(map);
    const to = {
      center: [lng, lat] as [number, number],
      zoom,
      ...(room && { padding: room.onPin }),
    };
    if (reducedMotion()) map.jumpTo(to, AIMED);
    else map.flyTo({ ...to, speed: 1.6, curve: 1.4, essential: true }, AIMED);
  };
}

/** Flies to a friend's pin, if they have one. A blurred pin is shown with its whole area. */
export function useFlyToUser(): (userId: string) => void {
  const flyTo = useFlyTo();
  return (userId) => {
    const location = useLocations.getState().friends[userId];
    if (!location?.position) return;
    // A blurred pin stands for an area: show the whole of it, whatever accuracy the server names.
    if (isBlurred(location)) flyTo(location.position.lng, location.position.lat, 11, 12.5);
    else flyTo(location.position.lng, location.position.lat, 15);
  };
}

/** Moves the map so that all of these points are in view. */
export function useFlyToPoints(): (
  points: readonly { lng: number; lat: number }[],
  maxZoom?: number,
) => void {
  const map = useMap();
  return (points, maxZoom = 16) => {
    const target = {
      points: points.map(({ lng, lat }) => ({ lng, lat })),
      maxZoom,
      animate: !reducedMotion(),
    };
    aim = { ...target, at: performance.now() };
    const room = rooms.get(map);
    if (room) keepRoom(map, room);
    fitMapToPoints(map, target.points, target, AIMED);
  };
}

/** Moves the map so that every one of these friends who has a pin is in view. */
export function useFlyToUsers(): (userIds: readonly string[]) => void {
  const flyToPoints = useFlyToPoints();
  const flyToUser = useFlyToUser();
  return (userIds) => {
    const { friends } = useLocations.getState();
    const seen = userIds.flatMap((id) => (friends[id]?.position ? [friends[id]] : []));
    const [only] = seen;
    if (only && seen.length === 1) return flyToUser(only.userId);
    const points = seen.flatMap(({ position }) =>
      position ? [{ lng: position.lng, lat: position.lat }] : [],
    );
    // As for one friend: what stands for an area is not looked at more closely than that.
    flyToPoints(points, seen.some(isBlurred) ? 12.5 : 15);
  };
}
