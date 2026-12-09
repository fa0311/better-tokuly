import { useInfiniteQuery } from "@tanstack/react-query";
import { isNotFound } from "@tokuly/api";
import { stampKeys } from "@tokuly/core/stamps";
import { ChevronRight } from "lucide-react";
import { UserHandle, UserLink, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { storeClient } from "./api";
import { PackCard, PackGridSkeleton } from "./parts";

/** Every published pack of one creator. */
export function CreatorScreen({ userId }: { userId: string }) {
  const { t } = useTranslation("stamps");
  const packs = useInfiniteQuery({
    queryKey: stampKeys.creator(userId),
    queryFn: ({ pageParam }) =>
      storeClient().listCreatorPacks({ userId, page: { limit: 24, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const creator = packs.data?.pages[0]?.creator;
  const items = packs.data?.pages.flatMap((page) => page.packs) ?? [];

  return (
    <Page title={t("creator.title")} back="/stamps" wide>
      {packs.isPending ? (
        <>
          <Skeleton className="mb-5 h-24" />
          <PackGridSkeleton />
        </>
      ) : !creator ? (
        packs.error && !isNotFound(packs.error) ? (
          <LoadFailed error={packs.error} retry={() => void packs.refetch()} namespace="stamps" />
        ) : (
          <EmptyState emoji="🧭" title={t("creator.notFound")} />
        )
      ) : (
        <>
          <UserLink
            user={creator}
            className="pressable sticker mb-5 flex items-center gap-4 rounded-card bg-surface p-4"
          >
            <Avatar user={creator} size="lg" outlined />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xl font-black">
                <UserName user={creator} link={false} />
              </span>
              <UserHandle user={creator} className="block font-bold text-ink-soft" />
              <span className="mt-0.5 block text-sm font-bold text-brand">
                {t("creator.profile")}
              </span>
            </span>
            <ChevronRight className="size-6 shrink-0 text-ink-faint" />
          </UserLink>
          {items.length === 0 ? (
            <EmptyState emoji="🎨" title={t("creator.empty")} />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {items.map((pack) => (
                  <PackCard key={pack.id} pack={pack} />
                ))}
              </div>
              <LoadMore query={packs} />
            </>
          )}
        </>
      )}
    </Page>
  );
}
