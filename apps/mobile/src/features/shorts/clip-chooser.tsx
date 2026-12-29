import { FlashList } from "@shopify/flash-list";
import type { live } from "@tokuly/api";
import { canMakeShort, clock } from "@tokuly/core/shorts";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { Text, useWindowDimensions, View } from "react-native";
import { Heading } from "#/components/block";
import { LoadMore, loadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { Row } from "#/components/row";
import { Sheet } from "#/components/sheet";
import { Nothing } from "#/features/create/nothing";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useClips } from "#/features/live/clips";
import { pictureUrl } from "#/lib/picture";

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
        <View className="px-5 pb-2">
          <Heading>{t("create.clips.title")}</Heading>
        </View>
        {notRead(query) ? (
          <NotRead query={query} namespace="shorts" compact />
        ) : (
          <FlashList
            data={clips}
            keyExtractor={(clip) => clip.id}
            onEndReached={() => loadMore(query)}
            ListEmptyComponent={query.hasNextPage ? null : <Nothing of="clipsForShorts" />}
            // A page may hold only clips that are not ready: the button reads on where nothing scrolls.
            ListFooterComponent={<LoadMore button={clips.length === 0} query={query} />}
            renderItem={({ item }) => (
              <Row
                testID={`clip-choice-${item.shortId}`}
                leading={
                  <View className="size-12 overflow-hidden rounded-xl border-2 border-ink bg-surface-3">
                    <Image
                      source={pictureUrl(item.thumbnail ?? item.playback?.poster, 48)}
                      contentFit="cover"
                      style={{ flex: 1 }}
                    />
                  </View>
                }
                title={
                  <Text numberOfLines={1} className="text-base font-bold text-ink">
                    {emojiText(item.title, 16)}
                  </Text>
                }
                note={emojiText(`${clock(item.durationSeconds)} · ${item.sourceTitle}`, 14)}
                onPress={() => onPick(item)}
              />
            )}
          />
        )}
      </View>
    </Sheet>
  );
}
