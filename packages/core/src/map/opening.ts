import * as v from "valibot";
import { DEFAULT_CENTER } from "../places/model";
import { parseJson } from "../stored";

/** As close as the map goes to somebody or something: their streets. */
export const STREETS_ZOOM = 15;
/** A whole city, while nobody knows yet where the person is. */
const CITY_ZOOM = 11;

const KeptViewSchema = v.object({
  center: v.tuple([v.number(), v.number()]),
  zoom: v.number(),
});
/** Where the map was left: the middle of the screen, as `[lng, lat]`, and how close. */
export type KeptView = v.InferOutput<typeof KeptViewSchema>;

export interface OpeningView extends KeptView {
  /**
   * The map was left here. Otherwise this only stands in: the map goes to the person as soon as their
   * first position is known, unless they moved it or something else was opened on it before.
   */
  remembered: boolean;
}

/**
 * Where the live map opens, for both apps: where it was left. `read` gives what the client wrote
 * down (`keptView`), which goes with the account: where somebody last looked is often where they
 * live. A device that does not let it be read has nothing kept.
 */
export function openingView(read: () => string | null): OpeningView {
  let kept: string | null = null;
  try {
    kept = read();
  } catch {}
  const view = parseJson(KeptViewSchema, kept);
  if (view) return { ...view, remembered: true };
  const { lat, lng } = DEFAULT_CENTER;
  return { center: [lng, lat], zoom: CITY_ZOOM, remembered: false };
}

export const keptView = ({ center, zoom }: KeptView): string => JSON.stringify({ center, zoom });
