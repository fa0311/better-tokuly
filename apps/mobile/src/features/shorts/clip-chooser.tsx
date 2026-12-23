import { FlashList } from "@shopify/flash-list";
import type { live } from "@tokuly/api";
import { canMakeShort, clock, imageUrl } from "@tokuly/core/shorts";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useClips } from "#/features/live/clips";
import { mediaUrl } from "#/lib/config";

/** How much of the window's height the sheet takes. */
const SHEET_HEIGHT = 0.6;

/** The clips a person cut from streams and videos, to make a short of one. */
export function ClipChooser({
  userId,
  onPick,
  onClose,
}: {
  userId: string;
  onPick(clip: live.Clip): void;
  onClose(): void;
}) {
  const { t } = useTranslation("shorts");
  const { height } = useWindowDimensions();
  const emojiText = useEmojiText();
  const query = useClips("creator", userId);
  const clips = query.data?.pages.flatMap((page) => page.clips).filter(canMakeShort) ?? [];
  return (
    <Sheet visible onClose={onClose} testID="clip-chooser">
      <View className="-mx-2" style={{ height: height * SHEET_HEIGHT }}>
        <Text accessibilityRole="header" className="px-5 pb-2 text-lg font-black text-ink">
          {t("create.clips.title")}
        </Text>
        {query.isPending ? (
          <Spinner />
        ) : query.isLoadingError ? (
          <LoadFailed
            compact
            error={query.error}
            namespace="shorts"
            retry={() => void query.refetch()}
          />
        ) : (
          <FlashList
            data={clips}
            keyExtractor={(clip) => clip.id}
            onEndReached={() => loadMore(query)}
            ListEmptyComponent={
              query.hasNextPage ? null : (
                <EmptyState
                  emoji="✂️"
                  title={t("create.clips.empty")}
                  body={t("create.clips.emptyBody")}
                />
              )
            }
            // A page may hold only clips that are not ready: the button reads on where nothing scrolls.
            ListFooterComponent={<LoadMore button={clips.length === 0} query={query} />}
            renderItem={({ item }) => (
              <Pressable
                testID={`clip-choice-${item.shortId}`}
                accessibilityRole="button"
                onPress={() => onPick(item)}
                className="min-h-14 flex-row items-center gap-3 px-5 py-2 active:bg-surface-2"
              >
                <View className="size-12 overflow-hidden rounded-xl border-2 border-ink bg-surface-3">
                  <Image
                    source={mediaUrl(imageUrl(item.thumbnail ?? item.playback?.poster, 48))}
                    contentFit="cover"
                    style={{ flex: 1 }}
                  />
                </View>
                <View className="min-w-0 flex-1">
                  <Text numberOfLines={1} className="text-base font-bold text-ink">
                    {emojiText(item.title, 16)}
                  </Text>
                  <Text numberOfLines={1} className="text-sm text-ink-soft">
                    {emojiText(`${clock(item.durationSeconds)} · ${item.sourceTitle}`, 14)}
                  </Text>
                </View>
              </Pressable>
            )}
          />
        )}
      </View>
    </Sheet>
  );
}
