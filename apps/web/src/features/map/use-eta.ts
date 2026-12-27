import type { geo } from "@tokuly/api";
import { tripArrival } from "@tokuly/core/map";
import { formatterLocale } from "@tokuly/i18n/language";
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
      clock: new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
        hour: "2-digit",
        minute: "2-digit",
      }).format(arrival.at),
    };
  };
}
