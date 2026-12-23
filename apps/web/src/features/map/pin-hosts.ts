import type { Map as MapLibreMap, Marker } from "maplibre-gl";

/**
 * Where the pins of people really are on each map, for what is drawn around
 * them by the engine (the happenings layer): the marker, which glides, and
 * the face inside it, whose place depends on what the pin says underneath.
 */
export interface MountedPin {
  id: string;
  /** Whose pin it is; several for a stack or a gathering. */
  memberIds: readonly string[];
  marker: Marker;
  /** The middle of the face from the marker's top left corner, and its width. */
  face: { x: number; y: number; size: number };
  /** The marker's own size and which point of it sits on the coordinate. */
  box: { width: number; height: number };
  anchor: "bottom" | "center";
}

const mounted = new WeakMap<MapLibreMap, Map<string, MountedPin>>();
const listeners = new WeakMap<MapLibreMap, Set<() => void>>();

export function pinsOn(map: MapLibreMap): ReadonlyMap<string, MountedPin> {
  return mounted.get(map) ?? new Map();
}

/** Called when a pin came, went, moved or changed its shape. */
export function onPinsChanged(map: MapLibreMap, listener: () => void): () => void {
  const all = listeners.get(map) ?? new Set();
  listeners.set(map, all.add(listener));
  return () => all.delete(listener);
}

export function pinsChanged(map: MapLibreMap): void {
  for (const listener of listeners.get(map) ?? []) listener();
}

/** The face inside a pin: the element marked `data-pin-face`, wherever the pin's layout puts it. */
function faceOf(element: HTMLElement): MountedPin["face"] {
  const face = element.querySelector<HTMLElement>("[data-pin-face]") ?? element;
  let x = face.offsetWidth / 2;
  let y = face.offsetHeight / 2;
  for (
    let node: HTMLElement | null = face;
    node && node !== element;
    node = node.offsetParent as HTMLElement | null
  ) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y, size: face.offsetWidth };
}

/** Announces a person's pin for as long as it is mounted. Measured only when its size changes. */
export function mountPin(
  map: MapLibreMap,
  element: HTMLElement,
  pin: Pick<MountedPin, "id" | "memberIds" | "marker" | "anchor">,
): () => void {
  const pins = mounted.get(map) ?? new Map<string, MountedPin>();
  mounted.set(map, pins);
  const measure = () => {
    pins.set(pin.id, {
      ...pin,
      face: faceOf(element),
      box: { width: element.offsetWidth, height: element.offsetHeight },
    });
    pinsChanged(map);
  };
  const observer = new ResizeObserver(measure);
  observer.observe(element);
  return () => {
    observer.disconnect();
    if (pins.get(pin.id)?.marker === pin.marker) pins.delete(pin.id);
    pinsChanged(map);
  };
}

/** The middle of a pin's face on the screen right now. */
export function facePoint(map: MapLibreMap, pin: MountedPin): { x: number; y: number } {
  const ground = map.project(pin.marker.getLngLat());
  const offset = pin.marker.getOffset();
  return {
    x: ground.x + offset.x - pin.box.width / 2 + pin.face.x,
    y:
      ground.y +
      offset.y -
      (pin.anchor === "bottom" ? pin.box.height : pin.box.height / 2) +
      pin.face.y,
  };
}
