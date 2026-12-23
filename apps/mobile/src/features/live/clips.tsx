import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { errorReason, live } from "@tokuly/api";
import { liveKeys } from "@tokuly/core/live";
import { nextCursor } from "@tokuly/core/query";
import { imageUrl } from "@tokuly/core/shorts";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Loader, Scissors, TriangleAlert } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, Text, View } from "react-native";
import { nameOf } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Skeleton } from "#/components/page";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { mediaUrl } from "#/lib/config";
import { useTheme } from "#/lib/theme";
import { clipClient } from "./data";

const { ClipStatus } = live;
const PROCESSING_POLL_MS = 4000;

/** One clip; `null` when it does not exist or its source is not the viewer's to see. */
export function useClip(clipId: string) {
  return useQuery({
    queryKey: liveKeys.clip(clipId),
    queryFn: async () => {
      try {
        return (await clipClient().getClip({ clipId })).clip ?? null;
      } catch (error) {
        if (errorReason(error) === "CLIP_NOT_FOUND") return null;
        throw error;
      }
    },
    // A clip still being cut is asked for again until it is ready or failed. Its creator is told
    // by a push as well (`./background`); anyone else looking at it has only this.
    refetchInterval: (query) =>
      query.state.data?.status === ClipStatus.PROCESSING ? PROCESSING_POLL_MS : false,
    enabled: clipId !== "",
  });
}

/** Clips cut from a stream, from a channel's streams and videos, or cut by a person. */
export type ClipsOf = "stream" | "channel" | "creator";

const FILTERS = { stream: "streamId", channel: "channelId", creator: "creatorId" } as const;

/** The clips of something, newest first. */
export function useClips(of: ClipsOf, id: string) {
  return useInfiniteQuery({
    queryKey: liveKeys.clipList(of, id),
    queryFn: ({ pageParam }) =>
      clipClient().listClips({
        filter: { case: FILTERS[of], value: id },
        page: { cursor: pageParam, limit: 24 },
      }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: id !== "",
  });
}

/** A clip as a card that leads to its page: its picture and length, whether it is ready, its maker. */
function ClipCard({ clip }: { clip: live.Clip }) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const emojiText = useEmojiText();
  const picture = mediaUrl(imageUrl(clip.thumbnail, 240));
  const Mark =
    clip.status === ClipStatus.FAILED
      ? TriangleAlert
      : clip.status === ClipStatus.PROCESSING
        ? Loader
        : Scissors;
  return (
    <Pressable
      testID={`clip-card-${clip.shortId}`}
      accessibilityRole="button"
      accessibilityLabel={clip.title}
      onPress={() => router.push({ pathname: "/clip/[id]", params: { id: clip.shortId } })}
      className="gap-1.5 active:opacity-80"
    >
      <View className="aspect-video overflow-hidden rounded-2xl bg-surface-3">
        {picture ? (
          <Image source={picture} style={{ flex: 1 }} contentFit="cover" />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Mark size={24} color={colors["ink-faint"]} />
          </View>
        )}
        <Text className="absolute right-1.5 bottom-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-black text-white">
          {t("clip.seconds", { seconds: clip.durationSeconds.toFixed(1) })}
        </Text>
        {clip.status !== ClipStatus.READY && (
          <Text className="absolute top-1.5 left-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-black text-white">
            {t(clip.status === ClipStatus.FAILED ? "clip.failed" : "clip.processing")}
          </Text>
        )}
      </View>
      <Text numberOfLines={2} className="text-sm leading-snug font-black text-ink">
        {emojiText(clip.title, 14)}
      </Text>
      {clip.creator && (
        <Text numberOfLines={1} className="text-xs font-bold text-ink-faint">
          {t("clip.by", { name: nameOf({ user: clip.creator }) })}
        </Text>
      )}
    </Pressable>
  );
}

/** A row of the newest clips of something, shown only when there are any. */
export function ClipStrip({ of, id }: { of: ClipsOf; id: string }) {
  const { t } = useTranslation("live");
  const query = useClips(of, id);
  const clips = query.data?.pages.flatMap((page) => page.clips) ?? [];
  if (clips.length === 0) return null;
  return (
    <View testID="clip-strip" className="gap-2">
      <Text accessibilityRole="header" className="px-1 text-sm font-black text-ink-soft">
        {t("clip.listTitle")}
      </Text>
      <FlatList
        horizontal
        data={clips}
        keyExtractor={(clip) => clip.id}
        onEndReached={() => loadMore(query)}
        showsHorizontalScrollIndicator={false}
        className="-mx-4 grow-0"
        contentContainerClassName="gap-3 px-4"
        renderItem={({ item }) => (
          <View className="w-44">
            <ClipCard clip={item} />
          </View>
        )}
      />
    </View>
  );
}

/** The clips a person cut, two in a row, with the way to the older ones. */
export function MyClips({ userId }: { userId: string }) {
  const { t } = useTranslation("live");
  const query = useClips("creator", userId);
  const clips = query.data?.pages.flatMap((page) => page.clips) ?? [];
  if (query.isPending) return <Skeleton className="h-28 w-full" />;
  if (query.isLoadingError)
    return (
      <LoadFailed
        compact
        testID="my-clips-error"
        error={query.error}
        namespace="live"
        retry={() => void query.refetch()}
      />
    );
  if (clips.length === 0)
    return <EmptyState emoji="✂️" title={t("clip.emptyMineTitle")} body={t("clip.emptyMineBody")} />;
  return (
    <>
      <View testID="my-clips" className="-mx-1.5 flex-row flex-wrap gap-y-4">
        {clips.map((clip) => (
          <View key={clip.id} className="w-1/2 px-1.5">
            <ClipCard clip={clip} />
          </View>
        ))}
      </View>
      <LoadMore button query={query} />
    </>
  );
}
