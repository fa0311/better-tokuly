import { pointOf, wherePoint } from "@tokuly/core/map";
import type { PlaceStart } from "@tokuly/core/notes";

/** What the composer is opened for: a new note, a reply, a quote, a draft to go on with, text to start from, a channel to post into, or a place. */
export interface ComposeParams {
  replyTo?: string;
  quote?: string;
  draft?: string;
  /** Text to start from (a hashtag page offers its `#tag`). */
  text?: string;
  /** The channel the note is posted into (its page offers that). */
  channel?: string;
  /** The place it is about, tagged already (`placeParams`): its ID in the directory, what it is called (named there when it is not said), where it is. */
  place?: string;
  placeName?: string;
  at?: string;
}

/** A place as the composer's address carries it. */
export const placeParams = ({ placeId, name, lat, lng }: PlaceStart) => ({
  place: placeId,
  placeName: name,
  at: wherePoint({ lat, lng }),
});

/** The place the address names; none without where it is. */
export function placeOfParams({ place, placeName, at }: ComposeParams): PlaceStart | undefined {
  const point = pointOf(at ?? "");
  return point ? { placeId: place, name: placeName, ...point } : undefined;
}

/** The composer's route (a modal) for `params`. */
export function composeHref(params: ComposeParams = {}): `/notes/compose${string}` {
  const query = Object.entries(params)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`)
    .join("&");
  return `/notes/compose${query ? `?${query}` : ""}`;
}
