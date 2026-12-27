import type { QueryClient } from "@tanstack/query-core";
import { geo, type MessageInitShape } from "@tokuly/api";
import { dropHappening } from "../happenings/listing";
import type { MapPoint } from "../map/address";
import { mapKeys } from "../map/keys";
import { type ClientSource, reread } from "../query";

type Drops = ClientSource<typeof geo.DropService>;

/** Whom a drop can be for, as the form offers it. */
export const WHOM = [
  { value: "friends", label: "map:drops.whom.friends" },
  { value: "close", label: "map:drops.whom.close" },
  { value: "circle", label: "map:drops.whom.circle" },
  { value: "people", label: "map:drops.whom.people" },
] as const;
export type Whom = (typeof WHOM)[number]["value"];

const AUDIENCES: Record<Whom, geo.DropAudience> = {
  friends: geo.DropAudience.FRIENDS,
  close: geo.DropAudience.CLOSE_FRIENDS,
  circle: geo.DropAudience.CIRCLE,
  people: geo.DropAudience.PEOPLE,
};

/** The words for whom a drop of the viewer's own is. */
export const whomLabel = (drop: geo.Drop) =>
  WHOM.find(({ value }) => AUDIENCES[value] === drop.audience)?.label ?? WHOM[0].label;

/** Where a drop is left: a place of the map, or a point. */
export type DropSpot = MapPoint & { placeId?: string };

export interface DropDraft {
  text: string;
  pictureAssetIds: readonly string[];
  stampId?: string;
  whom: Whom;
  circleId: string;
  peopleIds: readonly string[];
}

/** Whether there is something in it, and somebody it is for. */
export const mayLeave = ({
  text,
  pictureAssetIds,
  stampId,
  whom,
  circleId,
  peopleIds,
}: DropDraft): boolean =>
  (text.trim() !== "" || pictureAssetIds.length > 0 || Boolean(stampId)) &&
  (whom !== "circle" || circleId !== "") &&
  (whom !== "people" || peopleIds.length > 0);

export const dropRequest = (
  { lat, lng, placeId }: DropSpot,
  { text, pictureAssetIds, stampId = "", whom, circleId, peopleIds }: DropDraft,
): MessageInitShape<typeof geo.CreateDropRequestSchema> => ({
  where: placeId ? { case: "placeId", value: placeId } : { case: "position", value: { lat, lng } },
  text: text.trim(),
  pictureAssetIds: [...pictureAssetIds],
  stampId,
  audience: AUDIENCES[whom],
  circleId: whom === "circle" ? circleId : "",
  peopleIds: whom === "people" ? [...peopleIds] : [],
});

/** Leaves a drop, and has it on the viewer's own map. */
export async function leaveDrop(
  queryClient: QueryClient,
  client: Drops,
  spot: DropSpot,
  draft: DropDraft,
): Promise<geo.Drop | undefined> {
  const { drop } = await client().createDrop(dropRequest(spot, draft));
  if (drop) queryClient.setQueryData(mapKeys.drop(drop.id), drop);
  void reread(queryClient, [mapKeys.happenings]);
  return drop;
}

/** Deletes one of the viewer's own, for everybody. */
export async function takeBackDrop(
  queryClient: QueryClient,
  client: Drops,
  drop: geo.Drop,
): Promise<void> {
  await client().deleteDrop({ dropId: drop.id });
  dropHappening(queryClient, drop.where?.id ?? "");
}
