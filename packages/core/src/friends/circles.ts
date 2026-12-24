import { social } from "@tokuly/api";
import type { ClientSource } from "../query";
import { circleKeys } from "./keys";

/** The viewer's custom circles, an audience to post to (close friends has a choice of its own). */
export const customCirclesQuery = (client: ClientSource<typeof social.CircleService>) => ({
  queryKey: circleKeys.custom,
  queryFn: async ({ signal }: { signal: AbortSignal }) =>
    (await client().listCircles({}, { signal })).circles.filter(
      (circle) => circle.kind === social.CircleKind.CUSTOM,
    ),
  staleTime: 60_000,
});

/**
 * What a field that picks a circle does with the chosen `value` given the viewer's
 * circles (`undefined` while they load): the circle to pick by itself (only
 * for an empty choice), what the field shows, and whether the chosen
 * circle is gone. A circle that is gone is never swapped for another one behind the person's back.
 */
export function circleChoice(
  value: string,
  circleIds: string[] | undefined,
): { autoPick?: string; selected: string; missing: boolean } {
  if (!circleIds) return { selected: value, missing: false };
  const known = circleIds.includes(value);
  return {
    autoPick: value === "" ? circleIds[0] : undefined,
    selected: known ? value : "",
    missing: value !== "" && !known,
  };
}
