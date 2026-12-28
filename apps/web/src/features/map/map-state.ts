import { type MapState, mapState } from "@tokuly/core/map";
import { useFootprintsOf } from "./footprints-layer";
import { useHappenings } from "./happenings-store";
import { useMeeting } from "./meet-store";
import { useReplaying } from "./replay-store";

/** What the map shows besides who is where now: the one its bar names. */
export function useMapState(): MapState | null {
  return mapState({
    replaying: useReplaying(),
    meeting: useMeeting(),
    footprints: useFootprintsOf() !== undefined,
    calm: useHappenings((state) => state.calm),
  });
}
