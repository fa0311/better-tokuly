import { isBlurred } from "@tokuly/core/map";
import { useLocations } from "#/stores/locations";
import { useMap } from "./map-view";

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
let aim: { lng: number; lat: number; zoom: number; at: number } | null = null;

/** Goes with every camera call that keeps to the aim, and so with the events of that move. */
export const AIMED = { aimed: true } as const;

/** A move of the map began: one that is not {@link AIMED} gives the aim up. */
export function onMoveStart(event: object): void {
  if (!("aimed" in event)) aim = null;
}

/**
 * Where to land with a new padding: during the flight always, later when it `covers` more of the map
 * than before. When less is covered (the sheet closed) the flight is over, and the map stays.
 */
export function takeAim(covers: boolean): { lng: number; lat: number; zoom: number } | null {
  const target = aim;
  if (target && performance.now() - target.at < 1500) return target;
  if (!covers) aim = null;
  return aim;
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
    if (reducedMotion()) map.jumpTo({ center: [lng, lat], zoom }, AIMED);
    else map.flyTo({ center: [lng, lat], zoom, speed: 1.6, curve: 1.4, essential: true }, AIMED);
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
