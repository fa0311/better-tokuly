import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { stamp } from "@tokuly/api";
import { nextCursor } from "@tokuly/core/query";
import { PACK_FILTERS, type PackFilter, stampKeys } from "@tokuly/core/stamps";
import { api } from "#/lib/api";

const studioClient = () => api().service(stamp.StampStudioService);

/** How the person is doing as a creator, and the limits of their packs. */
export function useCreatorProfile() {
  return useQuery({
    queryKey: stampKeys.creatorProfile,
    queryFn: async () => (await studioClient().getCreatorProfile({})).profile ?? null,
  });
}

/** The person's packs in every state, or Tokuly's own (`official`, for administrators). */
export function useMyPacks(filter: PackFilter, official: boolean) {
  return useInfiniteQuery({
    queryKey: [...stampKeys.myPacks(official), filter],
    queryFn: ({ pageParam }: { pageParam: string }) =>
      studioClient().listMyPacks({
        status: PACK_FILTERS[filter],
        official,
        page: { limit: 30, cursor: pageParam },
      }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
}

/** A pack's numbers over the last `days`; another period keeps the last numbers until it is read. */
export function usePackStats(packId: string, days: number) {
  return useQuery({
    queryKey: stampKeys.packStats(packId, days),
    queryFn: () => studioClient().getPackStats({ packId, days }),
    placeholderData: (previous) => previous,
  });
}
