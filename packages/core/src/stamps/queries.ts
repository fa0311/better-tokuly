import { stamp } from "@tokuly/api";
import { type ClientSource, nextCursor } from "../query";
import { stampKeys } from "./keys";
import type { Price, Section } from "./shelves";

/** A shelf of the store and a price, as the server names them. */
export const SECTION_VALUE: Record<Section, stamp.StoreSection> = {
  popular: stamp.StoreSection.POPULAR,
  new: stamp.StoreSection.NEW,
  featured: stamp.StoreSection.FEATURED,
  official: stamp.StoreSection.OFFICIAL,
};
export const PRICE_VALUE: Record<Price, stamp.PriceFilter> = {
  all: stamp.PriceFilter.UNSPECIFIED,
  free: stamp.PriceFilter.FREE,
  paid: stamp.PriceFilter.PAID,
};

type Store = ClientSource<typeof stamp.StampStoreService>;
type Library = ClientSource<typeof stamp.StampLibraryService>;

/** What a store list shows: a shelf, narrowed by tag and price, or a search. */
export interface ShelfFilter {
  section: stamp.StoreSection;
  tag: string;
  price: stamp.PriceFilter;
  /** Set: search the store for it instead of listing the shelf. */
  query?: string;
}

/** Query options of the stamp domain. Each app adds `enabled` and its hooks around them. */
export const stampQueries = {
  /** The store's landing page: featured, popular and new packs, and the most used tags. */
  storeHome: (client: Store) => ({
    queryKey: stampKeys.storeHome,
    queryFn: () => client().getStoreHome({}),
  }),

  /** One shelf of the store, or a search, page by page. */
  shelf: (client: Store, filter: ShelfFilter, pageSize: number) => ({
    queryKey: filter.query
      ? stampKeys.storeSearch(filter.query, filter.price)
      : stampKeys.storeList(filter.section, filter.tag, filter.price),
    queryFn: async ({ pageParam }: { pageParam: string }) => {
      const page = { limit: pageSize, cursor: pageParam };
      const response = filter.query
        ? await client().searchPacks({ query: filter.query, price: filter.price, page })
        : await client().listStorePacks({
            section: filter.section,
            tag: filter.tag,
            price: filter.price,
            page,
          });
      return { packs: response.packs, next: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: (last: { next: string }) => last.next || undefined,
  }),

  /** The tags used by the most published packs. */
  tags: (client: Store) => ({
    queryKey: stampKeys.tags,
    queryFn: () => client().listPopularTags({ limit: 30 }),
    staleTime: 5 * 60_000,
  }),

  /** A pack with its stamps (UUID or short ID). */
  pack: (client: Store, packId: string) => ({
    queryKey: stampKeys.pack(packId),
    queryFn: async () => (await client().getPack({ packId })).pack!,
  }),

  /** One stamp and its pack: what a tap on a received stamp shows. */
  stamp: (client: Store, stampId: string) => ({
    queryKey: stampKeys.stamp(stampId),
    queryFn: () => client().getStamp({ stampId }),
  }),

  /** Everything a picker needs in one call: installed packs, recents, favourites, personal stamps. */
  library: (client: Library) => ({
    queryKey: stampKeys.libraryHome,
    queryFn: () => client().getLibrary({}),
  }),

  /**
   * The person's own stamps, all of them: putting them in order needs the whole list (the server
   * caps them at a few hundred).
   */
  personal: (client: Library) => ({
    queryKey: stampKeys.personal,
    queryFn: async () => {
      const stamps: stamp.Stamp[] = [];
      let cursor = "";
      do {
        const page = await client().listPersonalStamps({ page: { limit: 100, cursor } });
        stamps.push(...page.stamps);
        cursor = page.page?.nextCursor ?? "";
      } while (cursor);
      return stamps;
    },
  }),

  /** The installed packs in the user's order, page by page. */
  installed: (client: Library) => ({
    queryKey: stampKeys.installed,
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listInstalledPacks({ page: { limit: 100, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** Every installed pack: the tabs of a picker, when the library's first ones are not all. */
  allInstalled: (client: Library) => ({
    queryKey: [...stampKeys.installed, "all"],
    queryFn: async () => {
      const packs: stamp.PackSummary[] = [];
      let cursor = "";
      do {
        const page = await client().listInstalledPacks({ page: { limit: 200, cursor } });
        packs.push(...page.packs);
        cursor = page.page?.nextCursor ?? "";
      } while (cursor);
      return packs;
    },
  }),

  /** The stamps the person has or may send that match a word or an emoji. */
  librarySearch: (client: Library, query: string) => ({
    queryKey: stampKeys.librarySearch(query),
    queryFn: () => client().searchLibraryStamps({ query, limit: 60 }),
  }),

  /** The stamps marked as favourites, newest first. */
  favorites: (client: Library) => ({
    queryKey: stampKeys.favorites,
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listFavoriteStamps({ page: { limit: 60, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** The stamps sent before: the last ones first, or the ones sent most. */
  recents: (client: Library, order: stamp.RecentOrder) => ({
    queryKey: stampKeys.recents(order),
    queryFn: () => client().listRecentStamps({ order, limit: 64 }),
  }),

  /** The packs bought with coins, installed or not. */
  purchased: (client: Library) => ({
    queryKey: stampKeys.purchased,
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listPurchasedPacks({ page: { limit: 50, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** What was sent, when and where, newest first. */
  usageLog: (client: Library) => ({
    queryKey: stampKeys.usageLog,
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listUsageLog({ page: { limit: 50, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),
};
