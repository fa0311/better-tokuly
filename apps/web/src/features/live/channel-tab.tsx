import { useInfiniteQuery } from "@tanstack/react-query";
import type { video } from "@tokuly/api";
import { channelStreamOrder, liveQueries } from "@tokuly/core/live";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState } from "#/components/ui/page";
import type { ChannelTab } from "#/features/video";
import { useTranslation } from "#/lib/use-translation";
import { streamClient } from "./api";
import { ClipStrip } from "./clips/clip-list";
import { StreamCard, StreamCardSkeleton, StreamGrid } from "./parts";

/** A channel's streams: on air and scheduled first, then the ones that are over; and the clips cut from it. */
function ChannelLive({ channel }: { channel: video.Channel }) {
  const { t } = useTranslation("live");
  const channelId = channel.summary?.id ?? "";
  const query = useInfiniteQuery(liveQueries.channelStreams(streamClient, channelId));
  const ordered = channelStreamOrder(query.data?.pages.flatMap((page) => page.streams) ?? []);
  return (
    <div data-testid="channel-live">
      {notRead(query) ? (
        <NotRead
          query={query}
          namespace="live"
          loading={
            <Held>
              <StreamGrid>
                <StreamCardSkeleton />
                <StreamCardSkeleton />
              </StreamGrid>
            </Held>
          }
        />
      ) : ordered.length === 0 ? (
        <EmptyState emoji="📡" title={t("channel.emptyTitle")} body={t("channel.emptyBody")} />
      ) : (
        <StreamGrid>
          {ordered.map((stream) => (
            <StreamCard key={stream.id} stream={stream} />
          ))}
        </StreamGrid>
      )}
      <LoadMore query={query} />
      <ClipStrip kind="channel" id={channelId} className="mt-8" />
    </div>
  );
}

export default {
  id: "live",
  order: 30,
  label: "live:channel.tab",
  Component: ChannelLive,
} satisfies ChannelTab;
