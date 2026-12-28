import { partOfTown } from "../map/here";

/** The place a note is being tagged with. */
export interface NotePlace {
  name: string;
  lat: number;
  lng: number;
  /** The place of the directory it is, if it is one. */
  placeId?: string;
  /** Filled in by the app (the map it was started from), not chosen by its author. */
  filledIn?: boolean;
}

/**
 * The place as the note carries it. `open`: people its author did not choose will see it
 * (`isOpenAudience`, a channel). A spot the app filled in then says only which part of the town.
 */
export function placeTag(place: NotePlace | undefined, open: boolean) {
  if (!place) return undefined;
  const at = { lat: place.lat, lng: place.lng };
  return {
    name: place.name,
    location: open && place.filledIn && !place.placeId ? partOfTown(at) : at,
    placeId: place.placeId ?? "",
  };
}
