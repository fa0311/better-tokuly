import { mapFlights } from "@tokuly/core/happenings";
import { useEffect } from "react";
import { realtime } from "#/lib/realtime";
import { useMe } from "#/stores/session";
import { emitEffect } from "../effects";
import { useHappenings } from "../happenings-store";

/** Gifts, bumps of friends and steps onto new ground (`mapFlights`): the effects layer plays them. */
export function Flights() {
  const viewerId = useMe()?.user?.id ?? "";
  useEffect(() => {
    const flights = mapFlights({
      viewerId,
      people: () => useHappenings.getState().layer.people,
      emit: emitEffect,
    });
    const off = realtime().onFrame(flights.hear);
    return () => {
      off();
      flights.stop();
    };
  }, [viewerId]);
  return null;
}
