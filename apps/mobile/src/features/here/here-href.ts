import { HERE_KINDS, type HereKind, type HereSpot } from "@tokuly/core/here";
import { pointOf, wherePoint } from "@tokuly/core/map";

/** What the form for "I'm here" is opened for: the kind chosen first, and where, when that is known. */
export interface HereContext {
  kind: HereKind;
  spot?: HereSpot;
}

/** The same as its address carries it. */
export interface HereParams {
  kind?: string;
  /** Where it is, as the map's address writes a point; without it, where the phone is. */
  at?: string;
  place?: string;
  name?: string;
  /** Set for someone else's place for friends (`HereSpot.named`). */
  unnamed?: string;
}

/** The form's route (a modal). */
export function hereHref({ kind, spot }: HereContext): `/here${string}` {
  const params: HereParams = {
    kind,
    at: spot && wherePoint(spot),
    place: spot?.placeId,
    name: spot?.name,
    unnamed: spot?.named === false ? "1" : undefined,
  };
  const query = Object.entries(params)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");
  return `/here?${query}`;
}

export function hereOf({ kind, at, place, name, unnamed }: HereParams): HereContext {
  const point = pointOf(at ?? "");
  return {
    kind: HERE_KINDS.find((each) => each === kind) ?? "checkIn",
    spot: point
      ? { ...point, placeId: place || undefined, name: name || undefined, named: !unnamed }
      : undefined,
  };
}
