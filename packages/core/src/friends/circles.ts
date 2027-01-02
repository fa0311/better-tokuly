import { social } from "@tokuly/api";
import type { ClientSource } from "../query";
import { TINT_CLASS, type Tint } from "../tokens/tints";
import { circleKeys } from "./keys";

/** The colours a circle can have, in the order the editor offers them; `key` names one in the strings. */
export const CIRCLE_COLORS = [
  { color: social.CircleColor.BRAND, key: "brand" },
  { color: social.CircleColor.LIME, key: "lime" },
  { color: social.CircleColor.SUN, key: "sun" },
  { color: social.CircleColor.SKY, key: "sky" },
  { color: social.CircleColor.PINK, key: "pink" },
  { color: social.CircleColor.MINT, key: "mint" },
  { color: social.CircleColor.CORAL, key: "coral" },
] as const satisfies { color: social.CircleColor; key: Tint | "brand" }[];

/** The background class of a circle's colour. */
export function circleBg(color: social.CircleColor): string {
  return TINT_CLASS[CIRCLE_COLORS.find((entry) => entry.color === color)?.key ?? "brand"];
}

/** The viewer's circles: 親しいともだち first, then their own lists in their order. */
export const circlesQuery = (client: ClientSource<typeof social.CircleService>) => ({
  queryKey: circleKeys.list,
  queryFn: async ({ signal }: { signal: AbortSignal }) =>
    (await client().listCircles({}, { signal })).circles,
});

const ownLists = (circles: social.Circle[]) =>
  circles.filter((circle) => circle.kind === social.CircleKind.CUSTOM);

/**
 * Those the viewer made, an audience to post to (close friends has a choice of its own): a look at
 * the same read, so that where one is offered and where one is picked never wait for each other.
 */
export const customCirclesQuery = (client: ClientSource<typeof social.CircleService>) => ({
  ...circlesQuery(client),
  select: ownLists,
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
