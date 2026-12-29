import type { geo } from "@tokuly/api";
import { arrivalClock, tripArrival } from "@tokuly/core/map";
import { useTranslation } from "#/lib/use-translation";

/** "あと8分" and the clock time of arrival. */
export function useEta(): (trip: geo.Trip, now: number) => { left: string; clock: string } | null {
  const { t, i18n } = useTranslation("map");
  return (trip, now) => {
    const arrival = tripArrival(trip, now);
    if (!arrival) return null;
    const { key, ...options } = arrival.left;
    return {
      left: t(key, options),
      clock: arrivalClock(arrival.at, i18n.language),
    };
  };
}
