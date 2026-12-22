import { useQueryClient } from "@tanstack/react-query";
import { emojiKeys, findEmoji } from "@tokuly/core/emoji";
import { router } from "expo-router";
import { X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EmptyState, Row, Section, Spinner } from "#/components/page";
import { Sortable } from "#/components/sortable";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { webScreenHref } from "#/features/web/handoff";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { useCatalog } from "./catalog";
import { NS, saveDeck, useDeck } from "./data";
import { EmojiImage } from "./emoji-image";
import { EmojiPanel } from "./picker";

const openEmoji = (name: string) => router.push({ pathname: "/emoji/[name]", params: { name } });

/**
 * 絵文字: every custom emoji of the server to look through and search, and
 * the person's deck (what pickers and reactions offer first). Making and
 * sending in new ones is on the web screens.
 */
export function BrowseScreen() {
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
      if (await saveDeck(queryClient, kept)) toast(t("deck.unpinned"));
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
      {deck.isPending ? (
        <Spinner />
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
          testID="emoji-submit-web"
          label={tm("emoji.submit")}
          hint={tm("emoji.onWeb")}
          onPress={() => router.push(webScreenHref("/emoji/new-emoji"))}
        />
        <Row
          testID="emoji-submissions-web"
          label={tm("emoji.submissions")}
          hint={tm("emoji.onWeb")}
          onPress={() => router.push(webScreenHref("/emoji/submissions"))}
        />
      </Section>
    </ScrollView>
  );
}
