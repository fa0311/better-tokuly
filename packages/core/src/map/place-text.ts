import type { common, geo } from "@tokuly/api";
import { localized } from "../quest/text";
import { PLACE_LABEL_KEYS } from "./alerts";
import { isBlurred } from "./model";

/** Where a pin says someone is: one of their own labels (home, work, school), a place's own name, or an area. */
export type PlaceWords =
  | { label: "home" | "work" | "school" }
  | { text: string }
  | { area: Pick<common.LocalizedText, "ja" | "en"> };

const area = ({ locality }: geo.FriendLocation): PlaceWords => ({
  area: { ja: locality?.ja ?? "", en: locality?.en ?? "" },
});

/**
 * What a friend's pin says about where they are. A blurred pin says the area and nothing closer,
 * whatever else came with it.
 */
export function placeWords(location: geo.FriendLocation): PlaceWords {
  if (isBlurred(location)) return area(location);
  const label = PLACE_LABEL_KEYS[location.placeLabel];
  if (label) return { label };
  if (location.placeName) return { text: `${location.placeEmoji} ${location.placeName}`.trim() };
  return area(location);
}

/** {@link placeWords} in the app's `language` (`t` of the `map` strings); empty when nothing is known. */
export function placeText(place: PlaceWords, t: (key: string) => string, language: string): string {
  if ("label" in place) return t(`place.${place.label}`);
  return "area" in place ? localized(place.area, language) : place.text;
}
