/**
 * What the map can show instead of, or besides, who is where now: a day played on it, friends being
 * picked to meet halfway, everyone's turf, and the calm map. One bar names the one that shows, in
 * one place, and leaves it.
 */
export type MapState = "replay" | "meet" | "calm" | "turf";

/** What the bar calls each, and the label of its ✕: keys of `map:`. */
export const MAP_STATES = {
  replay: { name: "replay.title", leave: "replay.close" },
  meet: { name: "meet.open", leave: "meet.close" },
  calm: { name: "happenings.calm", leave: "calm.end" },
  turf: { name: "turf.title", leave: "turf.hide" },
} as const satisfies Record<MapState, { name: string; leave: string }>;

/**
 * The one that shows. Several can be on: a replay and picking friends take the map over for as long
 * as they last, and a calm map has no turf. What is under it is there again once it is left.
 */
export function mapState(on: Record<MapStateSwitch, boolean>): MapState | null {
  if (on.replaying) return "replay";
  if (on.meeting) return "meet";
  if (on.calm) return "calm";
  return on.turf ? "turf" : null;
}
type MapStateSwitch = "replaying" | "meeting" | "calm" | "turf";
