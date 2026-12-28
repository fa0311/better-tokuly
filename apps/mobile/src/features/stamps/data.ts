import {
  type InfiniteData,
  type QueryClient,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { stamp } from "@tokuly/api";
import { nextCursor } from "@tokuly/core/query";
import {
  markUninstalled,
  patchPack,
  patchStamp,
  refreshHoldings,
  type ShelfFilter,
  stampKeys,
  stampQueries,
} from "@tokuly/core/stamps";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";

/**
 * Stamps in the query cache. The keys, query options and cache edits are
 * `@tokuly/core/stamps`; this file wires them to the phone's API client.
 * Every client is `api()` when called: whoever is signed in now.
 */
export const storeClient = () => api().service(stamp.StampStoreService);
export const libraryClient = () => api().service(stamp.StampLibraryService);

/** Strings of this area (`@tokuly/i18n`). */
export const NS = "stamps";

/** Store pages are this long. */
const SHELF_PAGE = 24;

/** The picker's library: installed packs, recents, favourites, personal stamps. Read again whenever it opens. */
export function useLibrary(enabled = true) {
  return useQuery({ ...stampQueries.library(libraryClient), enabled, refetchOnMount: "always" });
}

export function usePack(packId: string) {
  return useQuery({ ...stampQueries.pack(storeClient, packId), enabled: packId !== "" });
}

/** One stamp and its pack (a draft's stamp, a received stamp). */
export function useStamp(stampId: string) {
  return useQuery({ ...stampQueries.stamp(storeClient, stampId), enabled: stampId !== "" });
}

export function useStoreHome() {
  return useQuery(stampQueries.storeHome(storeClient));
}

/** The most used tags of the store. */
export function useStoreTags(enabled: boolean) {
  return useQuery({ ...stampQueries.tags(storeClient), enabled });
}

export function useShelf(filter: ShelfFilter) {
  return useInfiniteQuery(stampQueries.shelf(storeClient, filter, SHELF_PAGE));
}

/** What one person sells in the store, the person on every page (`creator`). */
export function useCreatorPacks(userId: string) {
  return useInfiniteQuery({
    queryKey: stampKeys.creator(userId),
    queryFn: ({ pageParam }: { pageParam: string }) =>
      storeClient().listCreatorPacks({ userId, page: { limit: SHELF_PAGE, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: userId !== "",
  });
}

/** The first few packs of a pack's maker, for the shelf under it. */
export function useCreatorPreview(userId: string) {
  return useQuery({
    queryKey: [...stampKeys.creator(userId), "preview"],
    queryFn: () => storeClient().listCreatorPacks({ userId, page: { limit: 7 } }),
    enabled: userId !== "",
  });
}

/** The stamps the person marked as favourites, newest first. */
export function useFavorites(enabled = true) {
  return useInfiniteQuery({ ...stampQueries.favorites(libraryClient), enabled });
}

/**
 * Marks a stamp as a favourite or takes the mark off, as the account signed in now: the mark
 * changes at once and rolls back on a refusal (as on the web). `true` when it went through for
 * the person still here.
 */
export async function setFavorite(
  queryClient: QueryClient,
  stampId: string,
  favorited: boolean,
): Promise<boolean> {
  const account = currentAccount();
  if (!account) return false;
  const client = account.api.service(stamp.StampLibraryService);
  patchStamp(queryClient, stampId, { favorited });
  try {
    if (favorited) await client.favoriteStamp({ stampId });
    else await client.unfavoriteStamp({ stampId });
  } catch (error) {
    if (!isActive(account)) return false;
    patchStamp(queryClient, stampId, { favorited: !favorited });
    throw error;
  } finally {
    if (isActive(account)) {
      void queryClient.invalidateQueries({ queryKey: stampKeys.favorites });
      void queryClient.invalidateQueries({ queryKey: stampKeys.libraryHome });
    }
  }
  return isActive(account);
}

export function useInstalled() {
  return useInfiniteQuery(stampQueries.installed(libraryClient));
}

/** The person's own stamps, all of them. */
export function usePersonal(enabled = true) {
  return useQuery({ ...stampQueries.personal(libraryClient), enabled });
}

/** What the person has or may send that matches a word or an emoji; nothing is asked for none. */
export function useLibrarySearch(query: string) {
  return useQuery({ ...stampQueries.librarySearch(libraryClient, query), enabled: query !== "" });
}

export function useRecents(order: stamp.RecentOrder) {
  return useQuery(stampQueries.recents(libraryClient, order));
}

export function usePurchased() {
  return useInfiniteQuery(stampQueries.purchased(libraryClient));
}

export function useUsageLog() {
  return useInfiniteQuery(stampQueries.usageLog(libraryClient));
}

/**
 * Adds a free (or already bought) pack to the library, or takes it out, as
 * the account signed in now. Its answer belongs to that account: once
 * another one took over, nothing of it reaches the cache and no error is
 * shown (README, "Accounts"). `true` when it went through for the person
 * still here.
 */
export async function setInstalled(
  queryClient: QueryClient,
  packId: string,
  installed: boolean,
): Promise<boolean> {
  const account = currentAccount();
  if (!account) return false;
  const client = account.api.service(stamp.StampLibraryService);
  try {
    if (installed) {
      const { pack } = await client.installPack({ packId });
      if (!isActive(account)) return false;
      if (pack) patchPack(queryClient, pack.id, () => pack);
    } else {
      await client.uninstallPack({ packId });
      if (!isActive(account)) return false;
      markUninstalled(queryClient, packId);
    }
  } catch (error) {
    if (isActive(account)) throw error;
    return false;
  }
  void refreshHoldings(queryClient);
  return true;
}

/**
 * Buys a paid pack with coins already held, as the account signed in now, at `shownPrice`, the one the person
 * saw (`PRICE_CHANGED` otherwise). The bought pack goes into the cache and the holdings are read
 * again; `true` when it went through for the person still here.
 */
export async function purchasePack(
  queryClient: QueryClient,
  packId: string,
  shownPrice: number,
): Promise<boolean> {
  const account = currentAccount();
  if (!account) return false;
  try {
    const { pack: bought } = await account.api
      .service(stamp.StampLibraryService)
      .purchasePack({ packId, expectedPrice: shownPrice });
    if (!isActive(account)) return false;
    if (bought) patchPack(queryClient, bought.id, () => bought);
  } catch (error) {
    if (isActive(account)) throw error;
    return false;
  }
  void refreshHoldings(queryClient);
  return true;
}

/**
 * Puts the picker's packs in this order, as the account signed in now: shown at once (everything
 * loaded moves into the first page, as on the web); a refusal reads the list again.
 */
export async function reorderInstalled(
  queryClient: QueryClient,
  packs: stamp.PackSummary[],
): Promise<boolean> {
  const account = currentAccount();
  if (!account) return false;
  queryClient.setQueryData<InfiniteData<stamp.ListInstalledPacksResponse>>(
    stampKeys.installed,
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((page, index) => ({ ...page, packs: index === 0 ? packs : [] })),
      },
  );
  try {
    await account.api
      .service(stamp.StampLibraryService)
      .reorderInstalledPacks({ packIds: packs.map((pack) => pack.id) });
  } catch (error) {
    if (!isActive(account)) return false;
    void queryClient.invalidateQueries({ queryKey: stampKeys.installed });
    throw error;
  } finally {
    if (isActive(account)) void queryClient.invalidateQueries({ queryKey: stampKeys.libraryHome });
  }
  return isActive(account);
}
