import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { live, video } from "@tokuly/api";
import { rereadOnWelcome } from "@tokuly/core/query";
import { type ReactNode, useEffect } from "react";
import { Heading } from "#/components/ui/block";
import { FilterChip } from "#/components/ui/choice-chips";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState } from "#/components/ui/page";
import { SearchField } from "#/components/ui/search-field";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { WatchPage } from "#/features/watch/watch-page";
import { realtime } from "#/lib/realtime";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { liveKeys, nextCursor, streamClient, useFriendStreams } from "./api";
import { CATEGORIES } from "./labels";
import { StreamCard, StreamCardSkeleton, StreamGrid } from "./parts";

const { StreamStatus } = live;
const { VideoCategory } = video;

export type BrowseTab = "now" | "upcoming";

function Shelf({
  title,
  streams,
  testId,
}: {
  title: string;
  streams: live.StreamSummary[];
  testId: string;
}) {
  if (streams.length === 0) return null;
  return (
    <section className="mb-6" data-testid={testId}>
      <Heading className="mb-2">{title}</Heading>
      <div className="scrollbar-none -mx-4 flex gap-4 overflow-x-auto px-4 pb-1">
        {streams.map((stream) => (
          <StreamCard key={stream.id} stream={stream} className="w-64 shrink-0" />
        ))}
      </div>
    </section>
  );
}

function CategoryChips({
  value,
  onChange,
}: {
  value: video.VideoCategory;
  onChange(category: video.VideoCategory): void;
}) {
  const { t } = useTranslation("live");
  const chip = (category: video.VideoCategory, label: ReactNode) => (
    <FilterChip key={category} active={value === category} onClick={() => onChange(category)}>
      {label}
    </FilterChip>
  );
  return (
    <fieldset className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      <legend className="sr-only">{t("browse.categories")}</legend>
      {chip(VideoCategory.UNSPECIFIED, t("browse.allCategories"))}
      {CATEGORIES.map((category) =>
        chip(
          category.value,
          <>
            <span aria-hidden>{category.emoji}</span>
            {t(`category.${category.key}`)}
          </>,
        ),
      )}
    </fieldset>
  );
}

function StreamResults({
  query,
  empty,
}: {
  query: ReturnType<typeof useInfiniteQuery<{ streams: live.StreamSummary[] }>>;
  empty: ReactNode;
}) {
  const streams = query.data?.pages.flatMap((page) => page.streams) ?? [];
  if (notRead(query))
    return (
      <NotRead
        query={query}
        namespace="live"
        loading={
          <StreamGrid>
            {Array.from({ length: 6 }, (_, index) => (
              <StreamCardSkeleton key={index} />
            ))}
          </StreamGrid>
        }
      />
    );
  if (streams.length === 0) return empty;
  return (
    <>
      <StreamGrid>
        {streams.map((stream) => (
          <StreamCard key={stream.id} stream={stream} />
        ))}
      </StreamGrid>
      <LoadMore query={query} />
    </>
  );
}

function LiveNow() {
  const { t } = useTranslation("live");
  const [category, setCategory] = useVisitState<video.VideoCategory>(
    "live now category",
    VideoCategory.UNSPECIFIED,
  );
  const [gameText, setGameText] = useVisitState("live now game words", "");
  const [game, setGame] = useVisitState("live now game", "");
  const friends = useFriendStreams();
  const subscribed = useQuery({
    queryKey: liveKeys.subscribed,
    queryFn: async () =>
      (await streamClient().listSubscribedStreams({ page: { limit: 20 } })).streams,
    staleTime: 30_000,
  });
  const query = useInfiniteQuery({
    queryKey: liveKeys.liveNow(category, game),
    queryFn: ({ pageParam }) =>
      streamClient().listLiveStreams({ category, game, page: { cursor: pageParam, limit: 24 } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
  // A friend's stream is not repeated under the channels the viewer subscribes to.
  const friendIds = new Set(friends.data?.map((stream) => stream.id));
  return (
    <>
      <Shelf title={t("browse.friends")} streams={friends.data ?? []} testId="friend-streams" />
      <Shelf
        title={t("browse.subscribed")}
        streams={(subscribed.data ?? []).filter((stream) => !friendIds.has(stream.id))}
        testId="subscribed-streams"
      />
      <Heading className="mb-2">{t("browse.liveNow")}</Heading>
      <CategoryChips value={category} onChange={setCategory} />
      <SearchField
        className="mt-3 mb-4"
        value={gameText}
        onChange={(next) => {
          setGameText(next);
          if (next === "") setGame("");
        }}
        onSubmit={() => setGame(gameText.trim())}
        placeholder={t("browse.gamePlaceholder")}
        label={t("browse.gameLabel")}
      />
      <StreamResults
        query={query}
        empty={
          game ? (
            <EmptyState emoji="📡" title={t("browse.emptyGameTitle", { game })} />
          ) : (
            <Nothing of="liveNow" />
          )
        }
      />
    </>
  );
}

function Upcoming() {
  const { t } = useTranslation("live");
  const [category, setCategory] = useVisitState<video.VideoCategory>(
    "live upcoming category",
    VideoCategory.UNSPECIFIED,
  );
  const friends = useFriendStreams();
  const query = useInfiniteQuery({
    queryKey: liveKeys.upcoming(category),
    queryFn: ({ pageParam }) =>
      streamClient().listUpcomingStreams({ category, page: { cursor: pageParam, limit: 24 } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
  return (
    <>
      <Shelf
        title={t("browse.friendsUpcoming")}
        streams={(friends.data ?? []).filter((stream) => stream.status === StreamStatus.UPCOMING)}
        testId="friend-upcoming"
      />
      <CategoryChips value={category} onChange={setCategory} />
      <div className="mt-4">
        <StreamResults query={query} empty={<Nothing of="liveUpcoming" />} />
      </div>
    </>
  );
}

/** `/live`: what is on air — friends first — by genre and game, and what is scheduled. */
export function BrowseLiveScreen({
  tab,
  onTabChange,
}: {
  tab: BrowseTab;
  onTabChange(tab: BrowseTab): void;
}) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  // Lists are read again on every Welcome: streams start and end all the time.
  useEffect(() => rereadOnWelcome(queryClient, realtime(), [liveKeys.lists]), [queryClient]);
  return (
    <WatchPage>
      <Tabs
        className="mb-4"
        items={[
          { value: "now", label: t("browse.tabs.now") },
          { value: "upcoming", label: t("browse.tabs.upcoming") },
        ]}
        value={tab}
        onChange={onTabChange}
      />
      {tab === "now" ? <LiveNow /> : <Upcoming />}
    </WatchPage>
  );
}
