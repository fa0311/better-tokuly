import type { geo } from "@tokuly/api";
import type { TFunction } from "i18next";
import { type FoundPlace, type LatLng, mayNamePlace, nearbyPlaces, placeEmoji } from "../places";
import type { HereSpot } from ".";

/** A place the form offers. */
export interface PlaceChoice {
  key: string;
  label: string;
  spot: HereSpot;
}

/** The key of the place that was looked for. */
export const FOUND = "found";

/**
 * Where it can be, in the order offered: the place looked for, the spot the form was opened at, where the device is
 * under the name of its area, and the places around it. Until somebody chooses, the first one holds: none of them
 * waits for a search. `t` of the `places` strings.
 */
export function placeChoices(
  t: TFunction<"places">,
  known: {
    found?: FoundPlace;
    given?: HereSpot;
    /** Where the device is; without it nothing is offered around it. */
    position?: LatLng;
    areaName?: string;
    around?: readonly geo.PlaceSearchResult[];
    viewerId?: string;
  },
): PlaceChoice[] {
  const { found, given, position, areaName, around = [], viewerId } = known;
  const choices: PlaceChoice[] = [];
  if (found)
    choices.push({
      key: FOUND,
      label: `${found.emoji} ${found.name}`,
      spot: {
        placeId: found.placeId || undefined,
        name: found.name,
        ...found.location,
        named: found.named,
      },
    });
  if (given)
    choices.push({ key: "given", label: `📍 ${given.name ?? t("here.point")}`, spot: given });
  if (!position) return choices;
  choices.push({
    key: "here",
    label: `📍 ${areaName ? t("checkIn.hereNamed", { name: areaName }) : t("checkIn.here")}`,
    spot: position,
  });
  for (const place of nearbyPlaces(around, position))
    if (place.id !== found?.placeId)
      choices.push({
        key: place.id,
        label: `${placeEmoji(place)} ${place.name}`,
        spot: {
          placeId: place.id,
          name: place.name,
          lat: place.center?.lat ?? 0,
          lng: place.center?.lng ?? 0,
          named: mayNamePlace(place, viewerId),
        },
      });
  return choices;
}
