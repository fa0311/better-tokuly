import { useInfiniteQuery } from "@tanstack/react-query";
import { video } from "@tokuly/api";
import { channelVideosQuery } from "@tokuly/core/video";
import { FilterChip } from "#/components/ui/choice-chips";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { channelClient } from "../api";
import { VideoCard, VideoCardSkeleton, VideoGrid } from "../video-card";

const { ChannelVideoSort, VideoOrigin, TrafficSource } = video;

const SORTS = [
  { value: ChannelVideoSort.NEWEST, key: "channel.sort.newest" },
  { value: ChannelVideoSort.POPULAR, key: "channel.sort.popular" },
  { value: ChannelVideoSort.OLDEST, key: "channel.sort.oldest" },
] as const;
const ORIGINS = [
  { value: VideoOrigin.UNSPECIFIED, key: "channel.origin.all" },
  { value: VideoOrigin.UPLOAD, key: "channel.origin.uploads" },
  { value: VideoOrigin.LIVE_ARCHIVE, key: "channel.origin.liveArchives" },
] as const;

/** The channel's videos tab: everything the viewer may see listed, sorted and filtered. */
export function ChannelVideos({ channel }: { channel: video.Channel }) {
  const { t } = useTranslation("video");
  const handle = channel.summary?.handle ?? "";
  const [sort, setSort] = useVisitState<video.ChannelVideoSort>(
    `channel videos ${handle} sort`,
    ChannelVideoSort.NEWEST,
  );
  const [origin, setOrigin] = useVisitState<video.VideoOrigin>(
    `channel videos ${handle} origin`,
    VideoOrigin.UNSPECIFIED,
  );
  const query = useInfiniteQuery(channelVideosQuery(channelClient, handle, handle, sort, origin));

  const videos = query.data?.pages.flatMap((page) => page.videos) ?? [];

  return (
    <div>
      <div className="scrollbar-none -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
        {SORTS.map((option) => (
          <FilterChip
            key={option.value}
            active={sort === option.value}
            onClick={() => setSort(option.value)}
          >
            {t(option.key)}
          </FilterChip>
        ))}
        <span className="mx-1 w-0.5 shrink-0 self-stretch rounded-full bg-line" aria-hidden />
        {ORIGINS.map((option) => (
          <FilterChip
            key={option.value}
            active={origin === option.value}
            onClick={() => setOrigin(option.value)}
          >
            {t(option.key)}
          </FilterChip>
        ))}
      </div>
      {notRead(query) ? (
        <NotRead
          query={query}
          namespace="video"
          loading={
            <VideoGrid>
              {Array.from({ length: 6 }, (_, index) => (
                <VideoCardSkeleton key={index} />
              ))}
            </VideoGrid>
          }
        />
      ) : videos.length === 0 ? (
        <EmptyState emoji="🌱" title={t("channel.noVideos")} />
      ) : (
        <>
          <VideoGrid>
            {videos.map((summary) => (
              <VideoCard
                key={summary.id}
                video={summary}
                source={TrafficSource.CHANNEL}
                hideChannel
              />
            ))}
          </VideoGrid>
          <LoadMore query={query} />
        </>
      )}
    </div>
  );
}
