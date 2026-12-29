import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import { type ask, toDate } from "@tokuly/api";
import { shiftDate, zonedDate } from "../format";
import type { ClientSource } from "../query";
import { askKeys } from "./keys";
import { PAGE_SIZE } from "./queries";

type Compliments = ClientSource<typeof ask.ComplimentService>;

/**
 * Flames, the same on every app: the compliment polls the viewer was picked
 * in (never by whom), how many, the friends picked most, and hints about a
 * flame's sender bought with coins.
 */
export const flameQueries = {
  /** The flames the viewer got, newest first, in pages. */
  flames: (client: Compliments) => ({
    queryKey: askKeys.flames,
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listFlames({ page: { cursor: pageParam, limit: PAGE_SIZE } }),
    initialPageParam: "",
    getNextPageParam: (page: ask.ListFlamesResponse) =>
      page.page?.hasMore ? page.page.nextCursor : undefined,
  }),
  /** How many flames, this week, unseen, and the questions picked for most. */
  summary: (client: Compliments) => ({
    queryKey: askKeys.flameSummary,
    queryFn: async () => (await client().getFlameSummary({})).summary!,
    staleTime: 5 * 60_000,
  }),
  /** The friends with the most flames this week, the viewer among them. */
  top: (client: Compliments) => ({
    queryKey: askKeys.topFlames,
    queryFn: () => client().getTopFlames({}),
  }),
};

/** The first and the last day the ranking counts: the server's weeks turn in Japan (`week_start`). */
export function flameWeek(top: ask.GetTopFlamesResponse): { from: string; to: string } | undefined {
  const start = toDate(top.weekStart);
  if (!start) return undefined;
  const from = zonedDate(start.getTime(), "Asia/Tokyo");
  return { from, to: shiftDate(from, 6) };
}

/** Puts a flame the server just answered with (a hint was bought) in place of the loaded one. */
export function rememberFlame(queryClient: QueryClient, flame: ask.Flame): void {
  queryClient.setQueryData<InfiniteData<ask.ListFlamesResponse, string>>(askKeys.flames, (data) =>
    data
      ? {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            flames: page.flames.map((known) => (known.id === flame.id ? flame : known)),
          })),
        }
      : data,
  );
}

/**
 * The hint a flame sells next, as its confirmation shows it. The purchase names both, and the
 * server sells that one at that price or none: a confirmation keeps what it opened with, whatever the
 * list says since, until the server refuses its price (`PRICE_CHANGED`).
 */
export function hintOnOffer(flame: ask.Flame): { position: number; price: bigint } {
  return { position: flame.hints.length + 1, price: flame.nextHintPrice };
}

/** The flame as the list has it now; `undefined` when it is not in it. */
export function knownFlame(queryClient: QueryClient, id: string): ask.Flame | undefined {
  return queryClient
    .getQueryData<InfiniteData<ask.ListFlamesResponse, string>>(askKeys.flames)
    ?.pages.flatMap((page) => page.flames)
    .find((flame) => flame.id === id);
}

/** How many coins a hint costs more than the viewer has; 0 when they can buy it. */
export function hintShortfall(coins: bigint, price: bigint): bigint {
  return coins < price ? price - coins : 0n;
}
