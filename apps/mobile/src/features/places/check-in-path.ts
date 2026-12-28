import { type MapPoint, pointOf, wherePoint } from "@tokuly/core/map";

/** A point that is not a place of the directory, under the name it is shown by. */
export interface NamedPoint extends MapPoint {
  name: string;
}

/** The check-in at a point of the map. */
export const checkInPath = ({ name, ...point }: NamedPoint): string =>
  `/places/check-in?at=${encodeURIComponent(wherePoint(point))}&name=${encodeURIComponent(name)}`;

/** The point in the query of that address; nothing for a check-in where the phone is. */
export function checkInPoint({ at, name }: { at?: string; name?: string }): NamedPoint | undefined {
  const point = pointOf(at ?? "");
  return point ? { ...point, name: name ?? "" } : undefined;
}
