import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { type ClipsOf, liveQueries } from "@tokuly/core/live";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Loader, Scissors, TriangleAlert } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Held } from "#/components/held";
import { useNameOf } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { NotRead, notRead, Skeleton } from "#/components/page";
import { FlatList } from "#/components/scroll-view";
import { Nothing } from "#/features/create/nothing";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";
import { clipClient } from "./data";

const { ClipStatus } = live;

/** One clip; `null` when it does not exist or its source is not the viewer's to see. */
export const useClip = (clipId: string) => useQuery(liveQueries.clip(clipClient, clipId));

/** The clips of something, newest first. */
export const useClips = (of: ClipsOf, id: string) =>
  useInfiniteQuery(liveQueries.clips(clipClient, of, id));

/** A clip as a card that leads to its page: its picture and length, whether it is ready, its maker. */
function ClipCard({ clip }: { clip: live.Clip }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const emojiText = useEmojiText();
  const picture = pictureUrl(clip.thumbnail, 240);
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
  if (query.isLoading) return <Held />;
  if (clips.length === 0) return null;
  return (
    <View testID="clip-strip" className="gap-2">
      <View className="px-1">
        <Heading level={4}>{t("clip.listTitle")}</Heading>
      </View>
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
  const query = useClips("creator", userId);
  const clips = query.data?.pages.flatMap((page) => page.clips) ?? [];
  if (notRead(query))
    return (
      <NotRead
        query={query}
        namespace="live"
        testID="my-clips-error"
        compact
        loading={<Skeleton className="h-28 w-full" />}
      />
    );
  if (clips.length === 0) return <Nothing of="ownClips" />;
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
