import type { geo } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { tripArrival } from "@tokuly/core/map";
import { useTranslation } from "react-i18next";
import { words } from "./data";

/** "あと8分", and that with the clock time of arrival; `null` before the server knows. */
export function useEta(): (trip: geo.Trip, now: number) => { left: string; line: string } | null {
  const { t, i18n } = useTranslation("map");
  return (trip, now) => {
    const arrival = tripArrival(trip, now);
    if (!arrival) return null;
    const { key, ...options } = arrival.left;
    const left = words.t(key, options);
    const clock = formatDate(i18n.language, arrival.at, "time");
    return { left, line: t("trips.eta", { left, clock }) };
  };
}
