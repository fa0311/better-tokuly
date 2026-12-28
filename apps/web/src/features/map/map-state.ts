import { type MapState, mapState } from "@tokuly/core/map";
import { useHappenings } from "./happenings-store";
import { useMeeting } from "./meet-store";
import { useReplaying } from "./replay-store";
import { useTurf } from "./turf-store";

/** What the map shows besides who is where now: the one its bar names. */
export function useMapState(): MapState | null {
  return mapState({
    replaying: useReplaying(),
    meeting: useMeeting(),
    calm: useHappenings((state) => state.calm),
    turf: useTurf((state) => state.on),
  });
}
