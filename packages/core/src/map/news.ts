import type { QueryClient } from "@tanstack/query-core";
import { type common, geo, type social } from "@tokuly/api";
import type { Words } from "../answers";
import { alertPlace, alertsChanged, PLACE_LABEL_KEYS } from "./alerts";
import type { MapEffect } from "./effects";
import { gatheringEnded, gatheringTold } from "./gatherings";
import { mapKeys } from "./keys";
import { sosTold } from "./sos";
import { tripGone, tripTold } from "./trips";

/** What an app's words need: `t` over the `map` strings, and what a person is called. */
export interface MapWords {
  t(key: string, options?: Record<string, unknown>): string;
  nameOf(user: common.UserSummary | undefined): string;
}

/** A line said over whatever is open. */
export interface MapNews extends Words {
  /** What the map shows of it. */
  effect?: MapEffect;
}

/** Where a trip is going, in words. */
export const tripDestinationName = (trip: geo.Trip, { t }: MapWords): string =>
  trip.destination?.name || t("trips.destination");

/** The place an alert watches, in words. */
export function alertPlaceName(alert: geo.PlaceAlert, { t }: MapWords): string {
  const place = alertPlace(alert);
  return "key" in place ? t(place.key) : place.name;
}

/** The notifications that come with what `geoEventTold` says: whoever says that, says them. */
export const SAID_AS_NEWS = [
  "geo.trip_arrived",
  "geo.place_alert",
  "geo.sos",
  "geo.sos_resolved",
] as const;

/**
 * A pushed `GeoEvent`: brings what the map has read in line with it, and gives
 * what it is worth saying, if anything. Pins are each app's store.
 */
export function geoEventTold(
  queryClient: QueryClient,
  { event, goneReadNumber }: geo.GeoEvent,
  viewerId: string | undefined,
  words: MapWords,
): MapNews | undefined {
  const { t, nameOf } = words;
  switch (event.case) {
    case "gatheringUpdated":
      gatheringTold(queryClient, event.value);
      return;
    case "gatheringEndedId":
      gatheringEnded(queryClient, event.value, goneReadNumber);
      return;
    case "tripUpdated": {
      const trip = event.value;
      tripTold(queryClient, trip);
      if (trip.status !== geo.TripStatus.ARRIVED) return;
      return {
        tone: "done",
        text:
          trip.user?.id === viewerId
            ? t("trips.arrivedMine", { place: tripDestinationName(trip, words) })
            : t("trips.arrivedFriend", { name: nameOf(trip.user) }),
        effect: { kind: "celebrate", at: trip.destination?.resolved },
      };
    }
    case "tripGone":
      tripGone(queryClient, event.value);
      return;
    case "placeAlertUpdated":
      alertsChanged(queryClient);
      return;
    case "placeAlertFired": {
      alertsChanged(queryClient);
      const { alert } = event.value;
      if (!alert) return;
      const left = alert.trigger === geo.AlertTrigger.LEAVE;
      return {
        tone: "told",
        icon: "📍",
        text: t(left ? "safety.firedLeft" : "safety.firedArrived", {
          name: nameOf(alert.subject),
          place: alertPlaceName(alert, words),
        }),
      };
    }
    case "sosUpdated": {
      const sos = event.value;
      if (!sosTold(queryClient, sos, viewerId) || sos.user?.id === viewerId) return;
      const name = nameOf(sos.user);
      return sos.resolvedAt
        ? { tone: "told", icon: "💚", text: t("sos.friendResolved", { name }) }
        : { tone: "failed", staysMs: 15_000, text: t("sos.friendTriggered", { name }) };
    }
    case "visit": {
      const { userId, placeLabel, placeName, arrived } = event.value;
      const friend = queryClient
        .getQueryData<social.Friend[]>(mapKeys.friends)
        ?.find(({ user }) => user?.id === userId);
      const name = friend && (friend.nickname || nameOf(friend.user));
      const place = placeLabel ? t(`place.${PLACE_LABEL_KEYS[placeLabel] ?? "custom"}`) : placeName;
      if (!name || !place) return;
      return {
        tone: "told",
        icon: arrived ? "🏁" : "👋",
        text: t(arrived ? "visit.arrived" : "visit.left", { name, place }),
      };
    }
    default:
      return;
  }
}
