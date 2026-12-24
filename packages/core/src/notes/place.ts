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

/** What a note is started from: a place or a point somebody named, or a bare spot, named in the composer. */
export type PlaceStart = Omit<NotePlace, "name" | "filledIn"> & { name?: string };

/** A bare spot is the app's guess at what the note is about (the middle of the map). */
export const startedAt = (start: PlaceStart | undefined): NotePlace | undefined =>
  start && { ...start, name: start.name ?? "", filledIn: !start.name };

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
