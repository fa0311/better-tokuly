import type { shorts } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { type FeedContext, searchOfContext } from "@tokuly/core/shorts";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pin } from "lucide-react-native";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { FlashList } from "#/components/list";
import { SCRIM_FADE, Scrim } from "#/components/scrim";
import { tilesAcross, useLayout } from "#/lib/layout";
import { pictureUrl } from "#/lib/picture";
import { INK_ON_BRIGHT } from "#/lib/theme";

/** How many shorts stand in a row of every grid of them, and how wide each is: three on a phone. */
export function useShortTiles() {
  const { width } = useLayout();
  const columns = tilesAcross(width, { phone: 3, tile: 160 });
  return { columns, size: (width - 4) / columns };
}

/** One tile: the cover, the caption, the views, and the mark of a pinned one. */
export function ShortTile({ short, onPress }: { short: shorts.Short; onPress(): void }) {
  const { t, i18n } = useTranslation("shorts");
  const { size } = useShortTiles();
  const cover = pictureUrl(short.cover, size);
  return (
    <Pressable
      testID={`short-tile-${short.shortId || short.id}`}
      accessibilityRole="button"
      accessibilityLabel={t("tile.label", {
        count: Number(short.viewCount),
        caption: short.caption,
        views: compactCount(Number(short.viewCount), i18n.language),
      })}
      onPress={onPress}
      style={{ width: size, height: size * (16 / 9), padding: 1 }}
    >
      <View className="flex-1 overflow-hidden bg-surface-3">
        {cover ? <Image source={cover} style={{ flex: 1 }} contentFit="cover" /> : null}
        <View
          className="absolute inset-x-0 bottom-0 px-1.5 pb-1"
          style={{ paddingTop: SCRIM_FADE }}
        >
          <Scrim from="bottom" />
          {short.caption ? (
            <Text numberOfLines={2} className="text-xs leading-4 font-bold text-white">
              {short.caption}
            </Text>
          ) : null}
          <Text className="text-xs font-black text-white">
            ▶ {compactCount(Number(short.viewCount), i18n.language)}
          </Text>
        </View>
        {short.pinned && (
          <View
            testID="short-tile-pinned"
            className="absolute top-1.5 left-1.5 flex-row items-center gap-1 rounded-full bg-sun px-2 py-0.5"
          >
            <Pin size={12} color={INK_ON_BRIGHT} />
            <Text className="text-[11px] font-black" style={{ color: INK_ON_BRIGHT }}>
              {t("tile.pinned")}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

/** Opens a short in the swipe feed of the list it was tapped in, in that list's order. */
export function watch(context: FeedContext, short: shorts.Short, sort?: number): void {
  router.push({
    pathname: "/shorts/watch",
    params: {
      ...searchOfContext(context),
      ...(sort ? { sort: String(sort) } : {}),
      start: short.shortId || short.id,
    },
  });
}

/** A grid of shorts with a header above it, paged as it scrolls. */
export function ShortGrid({
  shorts: items,
  header,
  empty,
  onEnd,
  onPress,
}: {
  shorts: shorts.Short[];
  header?: ReactElement;
  empty?: ReactElement;
  onEnd?: () => void;
  onPress(short: shorts.Short): void;
}) {
  const { columns } = useShortTiles();
  return (
    <FlashList
      data={items}
      numColumns={columns}
      keyExtractor={(short) => short.id}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      onEndReached={onEnd}
      renderItem={({ item }) => <ShortTile short={item} onPress={() => onPress(item)} />}
    />
  );
}
