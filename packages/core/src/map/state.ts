/**
 * What the map can show instead of, or besides, who is where now: a day played on it, friends being
 * picked to meet halfway, where people have been, and the calm map. One bar names the one that
 * shows, in one place, and leaves it.
 */
export type MapState = "replay" | "meet" | "footprints" | "calm";

/** What the bar calls each, and the label of its ✕: keys of `map:`. */
export const MAP_STATES = {
  replay: { name: "replay.title", leave: "replay.close" },
  meet: { name: "meet.open", leave: "meet.close" },
  footprints: { name: "footprints.title", leave: "footprints.hide" },
  calm: { name: "happenings.calm", leave: "calm.end" },
} as const satisfies Record<MapState, { name: string; leave: string }>;

/**
 * The one that shows. Several can be on: a replay and picking friends take the map over for as long
 * as they last; the calm map is how the map is kept, so what somebody opens over it shows. What is
 * under it is there again once it is left.
 */
export function mapState(on: Record<MapStateSwitch, boolean>): MapState | null {
  if (on.replaying) return "replay";
  if (on.meeting) return "meet";
  if (on.footprints) return "footprints";
  return on.calm ? "calm" : null;
}
type MapStateSwitch = "replaying" | "meeting" | "footprints" | "calm";
