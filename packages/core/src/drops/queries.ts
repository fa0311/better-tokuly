import { type geo, toMillis } from "@tokuly/api";
import { formatterLocale } from "@tokuly/i18n/language";
import { mapKeys } from "../map/keys";
import { type ClientSource, journal } from "../query";

type Drops = ClientSource<typeof geo.DropService>;

/** How many of those who opened a drop are asked for at a time. */
const PAGE_SIZE = 50;

/** One drop as its reader has it now: sealed, opened or their own. Refused once it is gone. */
export const dropQuery = (client: Drops, dropId: string) => ({
  queryKey: mapKeys.drop(dropId),
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<geo.Drop | null> =>
    (await client().getDrop({ dropId }, { signal })).drop ?? null,
  persister: journal,
});

/** The day it ends by itself: 「1月26日」. */
export const dropEndsOn = (language: string, { endsAt }: Pick<geo.Drop, "endsAt">): string =>
  new Intl.DateTimeFormat(formatterLocale(language, Intl.DateTimeFormat), {
    month: "long",
    day: "numeric",
  }).format(new Date(toMillis(endsAt)));

/** Who found a drop together, as a line of its own: the two of them, or the one beside the viewer. */
export function foundWords(
  names: readonly string[],
): { key: "map:drops.foundBoth" | "map:drops.foundWith"; one: string; other?: string } | undefined {
  const [one, other] = names;
  if (one === undefined) return undefined;
  return other === undefined
    ? { key: "map:drops.foundWith", one }
    : { key: "map:drops.foundBoth", one, other };
}

/** One page of who opened a drop, as it is cached. */
export interface OpeningPage {
  openings: geo.DropOpening[];
  nextCursor: string;
}

/** Who opened it, the newest first: of everybody for its author, of their friends for who opened it. */
export const dropOpeningsQuery = (client: Drops, dropId: string) => ({
  queryKey: mapKeys.dropOpenings(dropId),
  queryFn: async ({ pageParam }: { pageParam: string }): Promise<OpeningPage> => {
    const { openings, page } = await client().listDropOpenings({
      dropId,
      page: { limit: PAGE_SIZE, cursor: pageParam },
    });
    return { openings, nextCursor: page?.nextCursor ?? "" };
  },
  initialPageParam: "",
  getNextPageParam: (page: OpeningPage) => page.nextCursor || undefined,
});
