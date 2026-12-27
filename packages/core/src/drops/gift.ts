import { geo } from "@tokuly/api";
import { mapKeys } from "../map/keys";
import { type ClientSource, journal } from "../query";

type Drops = ClientSource<typeof geo.DropService>;

/** What a gift of coins in a drop may be on this server; it changes with the server's settings only. */
export const dropGiftTermsQuery = (client: Drops) => ({
  queryKey: mapKeys.dropGiftTerms,
  queryFn: ({ signal }: { signal: AbortSignal }) => client().getDropGiftTerms({}, { signal }),
  persister: journal,
});

/**
 * The amounts the form offers, of those the server takes; none where it has no gifts in drops. The
 * smallest is the least the server takes (`MIN_GIFT_COINS` of `geo`).
 */
const AMOUNTS = [50, 100, 300, 500, 1000];

export function giftAmounts({
  minCoins,
  maxCoins,
}: Pick<geo.GetDropGiftTermsResponse, "minCoins" | "maxCoins">): number[] {
  const most = Number(maxCoins);
  if (most <= 0) return [];
  const offered = AMOUNTS.filter((coins) => coins >= Number(minCoins) && coins <= most);
  return offered.length > 0 ? offered : [most];
}

/** Who finds a gift, as the form offers it and its author reads it. */
export const giftFor = (shares: number) =>
  shares === 1
    ? ({ key: "map:drops.gift.first" } as const)
    : ({ key: "map:drops.gift.shared", count: shares } as const);

export type GiftLine =
  | { key: "map:drops.gift.there" | "map:drops.gift.found" | "map:drops.gift.late" }
  | { key: "map:drops.gift.yours"; coins: bigint };

/** What a drop says of its gift to who did not leave it; nothing without one. */
export function giftLine({ gift, openedAt }: geo.Drop): GiftLine | undefined {
  if (!gift) return undefined;
  if (gift.foundCoins > 0n) return { key: "map:drops.gift.yours", coins: gift.foundCoins };
  if (gift.state !== geo.DropGiftState.FOUND)
    return openedAt ? undefined : { key: "map:drops.gift.there" };
  return { key: openedAt ? "map:drops.gift.late" : "map:drops.gift.found" };
}
