import type { QueryClient } from "@tanstack/query-core";
import { geo, type MessageInitShape } from "@tokuly/api";
import { dropHappening } from "../happenings/listing";
import type { MapPoint } from "../map/address";
import { mapKeys } from "../map/keys";
import { type ClientSource, reread } from "../query";
import { walletKeys } from "../wallet/keys";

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
  /** Coins put in it, 0 for none, and among how many of the first they are split. */
  giftCoins: number;
  giftShares: number;
}

/** One drop, under the one key the server knows it by, however often it is sent. */
export interface DropAttempt {
  key: string;
  spot: DropSpot;
  draft: DropDraft;
}

/**
 * The attempt the form sends: `last`, which the server has not answered with yet, again while the
 * same is asked for. If it was left after all, the server answers with that drop, and its gift is not
 * paid twice. Anything else in it is another drop.
 */
export function dropAttempt(
  last: DropAttempt | undefined,
  spot: DropSpot,
  draft: DropDraft,
  newKey: () => string,
): DropAttempt {
  const said = (attempt: Omit<DropAttempt, "key">) =>
    JSON.stringify(Object.entries({ ...attempt.spot, ...attempt.draft }).sort());
  return last && said(last) === said({ spot, draft }) ? last : { key: newKey(), spot, draft };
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

export const dropRequest = ({
  key,
  spot: { lat, lng, placeId },
  draft: { text, pictureAssetIds, stampId = "", whom, circleId, peopleIds, giftCoins, giftShares },
}: DropAttempt): MessageInitShape<typeof geo.CreateDropRequestSchema> => ({
  where: placeId ? { case: "placeId", value: placeId } : { case: "position", value: { lat, lng } },
  text: text.trim(),
  pictureAssetIds: [...pictureAssetIds],
  stampId,
  audience: AUDIENCES[whom],
  circleId: whom === "circle" ? circleId : "",
  peopleIds: whom === "people" ? [...peopleIds] : [],
  gift: giftCoins > 0 ? { coins: BigInt(giftCoins), shares: giftShares } : undefined,
  idempotencyKey: key,
});

/** Leaves a drop, and has it on the viewer's own map. */
export async function leaveDrop(
  queryClient: QueryClient,
  client: Drops,
  attempt: DropAttempt,
): Promise<geo.Drop | undefined> {
  const { drop } = await client().createDrop(dropRequest(attempt));
  if (drop) queryClient.setQueryData(mapKeys.drop(drop.id), drop);
  void reread(queryClient, [
    mapKeys.happenings,
    ...(attempt.draft.giftCoins > 0 ? [walletKeys.balance] : []),
  ]);
  return drop;
}

/** Deletes one of the viewer's own, for everybody; what nobody found of its gift is theirs again. */
export async function takeBackDrop(
  queryClient: QueryClient,
  client: Drops,
  drop: geo.Drop,
): Promise<void> {
  await client().deleteDrop({ dropId: drop.id });
  dropHappening(queryClient, drop.where?.id ?? "");
  if (drop.gift) void reread(queryClient, [walletKeys.balance]);
}
