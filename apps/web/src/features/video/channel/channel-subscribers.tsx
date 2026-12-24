import { useInfiniteQuery } from "@tanstack/react-query";
import { toDate, type video } from "@tokuly/api";
import { UserRow } from "#/components/identity";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { readFailed } from "#/lib/read-failed";
import { useTranslation } from "#/lib/use-translation";
import { channelClient, nextCursor, videoKeys } from "../api";

/** For the channel's owner: who subscribes, newest first. */
export function ChannelSubscribers({ channel }: { channel: video.Channel }) {
  const { t, i18n } = useTranslation("video");
  const channelId = channel.summary?.id ?? "";
  const query = useInfiniteQuery({
    queryKey: videoKeys.subscribers(channelId),
    queryFn: ({ pageParam }) =>
      channelClient().listSubscribers({ channelId, page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
  const subscribers = query.data?.pages.flatMap((page) => page.subscribers) ?? [];

  if (query.isPending) return <Skeleton className="h-40 rounded-card" />;
  if (readFailed(query))
    return <LoadFailed error={query.error} retry={() => void query.refetch()} namespace="video" />;
  if (subscribers.length === 0)
    return (
      <EmptyState
        emoji="🫶"
        title={t("channel.noSubscribers")}
        body={t("channel.noSubscribersBody")}
      />
    );
  return (
    <section className="mx-auto max-w-2xl">
      <p className="px-1 pb-2 text-sm font-bold text-ink-soft">{t("channel.subscribersLead")}</p>
      <div className="sticker rounded-card bg-surface p-2">
        {subscribers.map(
          (subscriber) =>
            subscriber.user && (
              <UserRow
                key={subscriber.user.id}
                user={subscriber.user}
                outlined
                className="rounded-2xl px-3 py-2.5"
              >
                <span className="shrink-0 text-xs font-bold text-ink-faint">
                  {toDate(subscriber.subscribedAt)?.toLocaleDateString(i18n.language)}
                </span>
              </UserRow>
            ),
        )}
        <LoadMore query={query} />
      </div>
    </section>
  );
}
