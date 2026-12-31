import type { CatalogEmoji } from "@tokuly/core/emoji";
import { router } from "expo-router";
import { type ReactElement, useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { FlatList } from "#/components/scroll-view";
import { tilesAcross, useLayout } from "#/lib/layout";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { EmojiImage } from "./emoji-image";

export const openEmoji = (name: string) =>
  router.push({ pathname: "/emoji/[name]", params: { name } });

const TILES = { phone: 5, tile: 80 };

/** Emoji under a heading; a single section without a `title` is a plain list. */
export interface EmojiSection {
  key: string;
  title?: string;
  emojis: CatalogEmoji[];
}

type Line = { key: string; title: string; count: number } | { key: string; emojis: CatalogEmoji[] };

/** Emoji of the catalogue as large tiles that open their page, drawn a screen at a time. */
export function EmojiTiles({
  sections,
  refresh,
  onEnd,
  header,
  empty,
  footer,
  testID,
}: {
  sections: EmojiSection[];
  refresh(): Promise<unknown>;
  onEnd?(): void;
  header?: ReactElement;
  empty: ReactElement;
  footer?: ReactElement;
  testID?: string;
}) {
  const { width } = useLayout();
  const inside = width - 24;
  const columns = tilesAcross(inside, TILES);
  const cell = Math.floor(inside / columns);
  const lines = useMemo(
    () =>
      sections.flatMap(({ key, title, emojis }): Line[] => [
        ...(title === undefined ? [] : [{ key, title, count: emojis.length }]),
        ...Array.from({ length: Math.ceil(emojis.length / columns) }, (_, row) => ({
          key: `${key}:${row}`,
          emojis: emojis.slice(row * columns, (row + 1) * columns),
        })),
      ]),
    [sections, columns],
  );
  return (
    <FlatList
      testID={testID}
      contentContainerClassName="px-3 pb-12"
      data={lines}
      keyExtractor={(line) => line.key}
      renderItem={({ item: line }) =>
        "title" in line ? (
          <View className="flex-row items-baseline gap-2 px-1 pt-3 pb-1">
            <Heading level={3} inLine="shrinks">
              {line.title}
            </Heading>
            <Text className="text-xs font-bold text-ink-faint">{line.count}</Text>
          </View>
        ) : (
          <View className="flex-row" style={{ height: cell }}>
            {line.emojis.map((entry) => (
              <Pressable
                key={entry.id}
                testID={`emoji-${entry.name}`}
                accessibilityRole="button"
                accessibilityLabel={`:${entry.name}:`}
                onPress={() => openEmoji(entry.name)}
                style={{ width: cell, height: cell }}
                className="items-center justify-center rounded-xl active:bg-surface-2"
              >
                <EmojiImage entry={entry} size={cell - 20} />
              </Pressable>
            ))}
          </View>
        )
      }
      refreshControl={<PullRefreshControl refresh={refresh} />}
      onEndReached={onEnd}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ListFooterComponent={footer}
    />
  );
}
