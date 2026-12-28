import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { emojiKeys, emojiQueries, findEmoji, toCatalogEmoji } from "@tokuly/core/emoji";
import { EMOJI_ANSWERS } from "@tokuly/core/emoji/answers";
import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Row, Section } from "#/components/page";
import { PersonFilter } from "#/components/profile";
import { Sortable } from "#/components/sortable";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { tilesAcross, useLayout } from "#/lib/layout";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { emojiClient, useCatalog } from "./catalog";
import { NS, saveDeck, useDeck } from "./data";
import { EmojiImage } from "./emoji-image";
import { EmojiPanel } from "./picker";

const openEmoji = (name: string) => router.push({ pathname: "/emoji/[name]", params: { name } });

/**
 * 絵文字: every custom emoji of the server to look through and search, and
 * the person's deck (what pickers and reactions offer first), with the way to
 * sending in new ones. With `?author=<id>` (where the card of a profile
 * leads), the emoji that person made.
 */
export function BrowseScreen() {
  const { author } = useLocalSearchParams<{ author?: string }>();
  return author ? <AuthorEmoji userId={author} /> : <CatalogAndDeck />;
}

const MADE_TILES = { phone: 5, tile: 80 };

/** The emoji one person made, newest first, under who they are. */
function AuthorEmoji({ userId }: { userId: string }) {
  const { t } = useTranslation(NS);
  const made = useInfiniteQuery(emojiQueries.author(emojiClient, userId));
  const { width } = useLayout();
  const inside = width - 24;
  const columns = tilesAcross(inside, MADE_TILES);
  const cell = Math.floor(inside / columns);
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="emoji-browse">
      <PersonFilter
        userId={userId}
        title={(name) => t("browse.byAuthor", { name })}
        clearLabel={t("browse.clearAuthor")}
        onClear={() => router.setParams({ author: undefined })}
      />
      {notRead(made) ? (
        <NotRead query={made} />
      ) : (
        <FlatList
          key={columns}
          testID="emoji-made"
          numColumns={columns}
          contentContainerClassName="px-3 pb-12"
          data={made.data?.pages.flatMap((page) => page.emojis).map(toCatalogEmoji) ?? []}
          keyExtractor={(entry) => entry.id}
          renderItem={({ item: entry }) => (
            <Pressable
              testID={`emoji-${entry.name}`}
              accessibilityRole="button"
              accessibilityLabel={`:${entry.name}:`}
              onPress={() => openEmoji(entry.name)}
              style={{ width: cell, height: cell }}
              className="items-center justify-center rounded-xl active:bg-surface-2"
            >
              <EmojiImage entry={entry} size={cell - 20} />
            </Pressable>
          )}
          refreshControl={<PullRefreshControl refresh={() => made.refetch()} />}
          onEndReached={() => loadMore(made)}
          ListEmptyComponent={<EmptyState emoji="🎨" title={t("browse.authorEmpty")} />}
          ListFooterComponent={<LoadMore query={made} />}
        />
      )}
    </SafeAreaView>
  );
}

function CatalogAndDeck() {
  const { t } = useTranslation(NS);
  const [tab, setTab] = useState<"all" | "deck">("all");
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="emoji-browse">
      <View className="px-4 pt-3 pb-3">
        <Tabs
          testID="emoji-tab"
          value={tab}
          onChange={setTab}
          items={[
            { value: "all", label: t("browse.sort.all") },
            { value: "deck", label: t("deck.title") },
          ]}
        />
      </View>
      <TabPages values={["all", "deck"] as const} value={tab} onChange={setTab}>
        {(page) =>
          page === "all" ? (
            <EmojiPanel unicode={false} onPick={(choice) => openEmoji(choice.name)} />
          ) : (
            <Deck />
          )
        }
      </TabPages>
    </SafeAreaView>
  );
}

function Deck() {
  const { t } = useTranslation(NS);
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const catalog = useCatalog();
  const deck = useDeck();
  const items = deck.data?.items ?? [];
  const remove = async (code: string) => {
    try {
      const kept = items.map((item) => item.emoji).filter((item) => item !== code);
      if (await saveDeck(queryClient, kept)) say(EMOJI_ANSWERS, "deck.unpinned");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    }
  };
  // Held and dragged, the deck takes its new order at once; a refusal reads it again.
  const reorder = async (next: typeof items) => {
    const previous = deck.data;
    if (previous) queryClient.setQueryData(emojiKeys.deck, { ...previous, items: next });
    try {
      await saveDeck(
        queryClient,
        next.map((item) => item.emoji),
      );
    } catch (error) {
      void queryClient.invalidateQueries({ queryKey: emojiKeys.deck });
      toast.error(errorMessage(error, { namespace: NS }));
    }
  };
  return (
    <ScrollView contentContainerClassName="gap-4 px-4 pt-2 pb-12">
      <Text className="text-sm text-ink-soft">{t("deck.lead")}</Text>
      {notRead(deck) ? (
        <NotRead query={deck} compact />
      ) : items.length === 0 ? (
        <EmptyState emoji="📌" title={t("deck.empty")} body={tm("emoji.deckEmptyBody")} />
      ) : (
        <Sortable
          testID="emoji-deck"
          items={items}
          getKey={(item) => item.emoji}
          columns={5}
          onReorder={(next) => void reorder(next)}
        >
          {(item) => {
            const custom = item.emoji.startsWith(":") ? findEmoji(catalog, item.emoji) : undefined;
            return (
              <View className="aspect-square">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={item.emoji}
                  onPress={() => custom && openEmoji(custom.name)}
                  className="flex-1 items-center justify-center rounded-2xl border-2 border-line bg-surface-2"
                >
                  {custom ? (
                    <EmojiImage entry={custom} size={32} />
                  ) : (
                    <Text className="text-3xl">{item.emoji}</Text>
                  )}
                </Pressable>
                <Pressable
                  testID={`deck-remove-${item.emoji}`}
                  accessibilityRole="button"
                  accessibilityLabel={t("deck.remove", { emoji: item.emoji })}
                  onPress={() => void remove(item.emoji)}
                  hitSlop={6}
                  className="absolute -top-1 -right-1 size-6 items-center justify-center rounded-full border-2 border-ink bg-surface"
                >
                  <X size={12} strokeWidth={3} color={colors.ink} />
                </Pressable>
              </View>
            );
          }}
        </Sortable>
      )}
      {deck.data?.isDefault && (
        <Text className="text-xs text-ink-faint">{t("deck.isDefault")}</Text>
      )}
      <Section>
        <Row
          testID="emoji-submit-new"
          label={tm("emoji.submit")}
          onPress={() => router.push("/emoji/new-emoji")}
        />
        <Row
          testID="emoji-submissions-mine"
          label={tm("emoji.submissions")}
          onPress={() => router.push("/emoji/submissions")}
        />
      </Section>
    </ScrollView>
  );
}
