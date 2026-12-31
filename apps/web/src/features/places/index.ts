/**
 * What the places feature shares with other features (its logic is
 * `@tokuly/core/places`).
 *
 * Places:
 *
 *   <PlaceBubble place={place} />        // a place's emoji in its sticker bubble
 *   Finding a place: `PickPlaceDialog` and `PlaceFinder` of `#/features/places/find-place`
 *   <GazetteerCredit />                  // the credit line required next to area names from the server
 */

export { readDeviceMemory, writeDeviceMemory } from "#/lib/device-memory";
export {
  currentPosition,
  DEFAULT_CENTER,
  FRIENDS_KEY,
  type LatLng,
  loadFriends,
  localDate,
  locationClient,
  placeClient,
  placeKeys,
  toLatLng,
  useFavorPlace,
} from "./api";
export { GazetteerCredit } from "./credit";
export { useKnownPosition } from "./known-position";
export { PlaceBubble, PlaceRow } from "./place-row";
export { SuggestedPlace, useSuggestedName, useSuggestedPlaces } from "./suggested-place";
