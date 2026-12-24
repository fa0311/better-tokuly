import type { geo } from "@tokuly/api";
import { PLACE_LABEL_KEYS } from "./alerts";
import { isBlurred } from "./model";

/** Where a pin says someone is: one of their own labels (home, work, school), or words as they came. */
export type PlaceWords = { label: "home" | "work" | "school" } | { text: string };

/**
 * What a friend's pin says about where they are. A blurred pin says the area and nothing closer,
 * whatever else came with it.
 */
export function placeWords(location: geo.FriendLocation): PlaceWords {
  if (isBlurred(location)) return { text: location.locality };
  const label = PLACE_LABEL_KEYS[location.placeLabel];
  if (label) return { label };
  if (location.placeName) return { text: `${location.placeEmoji} ${location.placeName}`.trim() };
  return { text: location.locality };
}

/** {@link placeWords} in the reader's language (`t` of the `map` strings); empty when nothing is known. */
export function placeText(place: PlaceWords, t: (key: string) => string): string {
  return "label" in place ? t(`place.${place.label}`) : place.text;
}
