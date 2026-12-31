import { useQueryClient } from "@tanstack/react-query";
import { emoji } from "@tokuly/api";
import { DECK_MAX, type EmojiChoice, emojiKeys } from "@tokuly/core/emoji";
import { EMOJI_ANSWERS } from "@tokuly/core/emoji/answers";
import { router } from "expo-router";
import { Plus, RotateCcw, Trash2, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { FillsDown, Held } from "#/components/held";
import { EmptyState, NotRead, notRead, Row, Section, Spinner } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { Sortable } from "#/components/sortable";
import { toast } from "#/components/toast";
import { useWrite } from "#/features/session/use-write";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useCatalog } from "./catalog";
import { NS, saveDeck, useDeck, useRecentEmoji } from "./data";
import { EmojiImage } from "./emoji-image";
import { choicesOf, EmojiPicker } from "./picker";
import { openEmoji } from "./tiles";

function Glyph({ choice, size }: { choice: EmojiChoice; size: number }) {
  return choice.kind === "custom" ? (
    <EmojiImage entry={choice.custom} size={size} />
  ) : (
    <Text style={{ fontSize: Math.round(size * 0.9) }}>{choice.emoji}</Text>
  );
}

/**
 * マイデッキ, as the web's page: the emoji offered first in every picker, added from the picker,
 * dragged into order and taken off; below, the ones used last, a tap away from being pinned, and
 * the way to sending in new ones.
 */
export function Deck() {
  const { t } = useTranslation(NS);
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const catalog = useCatalog();
  const deck = useDeck();
  const recent = useRecentEmoji();
  const [adding, setAdding] = useState(false);
  const items = deck.data?.items ?? [];
  const codes = items.map((item) => item.emoji);
  const used = choicesOf(catalog, undefined, recent.data);

  // The deck takes its new order at once; a refusal reads it again.
  const save = async (next: string[]) => {
    const previous = deck.data;
    if (previous)
      queryClient.setQueryData(emojiKeys.deck, {
        ...previous,
        items: next.map((code) => items.find((item) => item.emoji === code) ?? { emoji: code }),
      });
    try {
      return await saveDeck(queryClient, next);
    } catch (error) {
      void queryClient.invalidateQueries({ queryKey: emojiKeys.deck });
      toast.error(errorMessage(error, { namespace: NS }));
      return false;
    }
  };
  const pin = async (code: string) => {
    if (!deck.data) return;
    if (codes.includes(code)) return void say(EMOJI_ANSWERS, "deck.already");
    if (codes.length >= DECK_MAX) return void say(EMOJI_ANSWERS, "errors:DECK_TOO_LONG");
    if (await save([...codes, code])) say(EMOJI_ANSWERS, "deck.pinned");
  };
  const remove = async (code: string) => {
    if (await save(codes.filter((item) => item !== code))) say(EMOJI_ANSWERS, "deck.unpinned");
  };
  const reset = useWrite({
    scope: "emoji-deck",
    namespace: NS,
    once: true,
    send: (account, _: null) => account.api.service(emoji.EmojiService).resetDeck({}),
    done: () => {
      say(EMOJI_ANSWERS, "deck.resetDone");
      void queryClient.invalidateQueries({ queryKey: emojiKeys.deck });
    },
  });
  const clear = useWrite({
    scope: "emoji-recent",
    namespace: NS,
    once: true,
    send: (account, _: null) => account.api.service(emoji.EmojiService).clearRecentEmoji({}),
    done: () => {
      queryClient.setQueryData(emojiKeys.recent, []);
      say(EMOJI_ANSWERS, "deck.recentCleared");
    },
  });

  return (
    <ScrollView contentContainerClassName="gap-4 px-4 pt-2 pb-12">
      <FillsDown>
        <View className="flex-row items-center gap-3">
          <Text className="min-w-0 flex-1 text-sm text-ink-soft">{t("deck.lead")}</Text>
          <Button
            testID="deck-add"
            size="sm"
            icon={<Plus size={16} color={colors["on-brand"]} />}
            disabled={!deck.data}
            onPress={() => setAdding(true)}
          >
            {t("deck.add")}
          </Button>
        </View>
        {notRead(deck) ? (
          <NotRead
            query={deck}
            compact
            loading={
              <Held>
                <Spinner />
              </Held>
            }
          />
        ) : items.length === 0 ? (
          <EmptyState emoji="📌" title={t("deck.empty")} body={t("deck.emptyBody")} />
        ) : (
          <Sortable
            testID="emoji-deck"
            items={items}
            getKey={(item) => item.emoji}
            columns={5}
            onReorder={(next) => void save(next.map((item) => item.emoji))}
          >
            {(item) => {
              const choice = choicesOf(catalog, undefined, [item])[0];
              return (
                <View className="aspect-square">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={item.emoji}
                    onPress={() => choice?.kind === "custom" && openEmoji(choice.name)}
                    className="flex-1 items-center justify-center rounded-2xl border-2 border-line bg-surface-2"
                  >
                    {choice ? (
                      <Glyph choice={choice} size={32} />
                    ) : (
                      <Text className="text-xs text-ink-faint">{item.emoji}</Text>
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
        {deck.data && (
          <View className="min-h-11 flex-row flex-wrap items-center justify-between gap-2">
            <Text testID="deck-count" className="text-xs font-bold text-ink-faint">
              {t("deck.count", { count: items.length, max: DECK_MAX })}
              {deck.data.isDefault && ` · ${t("deck.isDefault")}`}
            </Text>
            {!deck.data.isDefault && (
              <Button
                testID="deck-reset"
                variant="ghost"
                size="sm"
                icon={<RotateCcw size={16} color={colors.ink} />}
                loading={reset.isPending}
                onPress={() =>
                  void reset.ask(
                    {
                      title: t("deck.resetTitle"),
                      description: t("deck.resetBody"),
                      confirmLabel: t("deck.reset"),
                      danger: true,
                    },
                    null,
                  )
                }
              >
                {t("deck.reset")}
              </Button>
            )}
          </View>
        )}
        {items.length > 1 && <Text className="text-xs text-ink-faint">{t("deck.dragHint")}</Text>}

        <View className="gap-2">
          <View className="min-h-11 flex-row items-center justify-between gap-2">
            <Heading level={3} inLine="shrinks">
              {t("deck.recent")}
            </Heading>
            {used.length > 0 && (
              <Button
                testID="recent-clear"
                variant="ghost"
                size="sm"
                icon={<Trash2 size={16} color={colors.ink} />}
                loading={clear.isPending}
                onPress={() =>
                  void clear.ask(
                    {
                      title: t("deck.clearTitle"),
                      description: t("deck.clearBody"),
                      confirmLabel: t("deck.clearRecent"),
                      danger: true,
                    },
                    null,
                  )
                }
              >
                {t("deck.clearRecent")}
              </Button>
            )}
          </View>
          {notRead(recent) ? (
            <NotRead
              query={recent}
              compact
              loading={
                <Held>
                  <Spinner />
                </Held>
              }
            />
          ) : (
            <>
              {/* As high with the first one in it as with none: what is under it stays. */}
              <View className="min-h-16 flex-row flex-wrap content-center items-center rounded-card bg-surface p-2">
                {used.length === 0 && (
                  <Text className="flex-1 px-2 text-center text-sm text-ink-soft">
                    {t("deck.recentEmpty")}
                  </Text>
                )}
                {used.map((choice) => {
                  const pinned = codes.includes(choice.emoji);
                  return (
                    <Pressable
                      key={choice.emoji}
                      testID={`recent-${choice.emoji}`}
                      accessibilityRole="button"
                      accessibilityLabel={t("deck.pinThis", { emoji: choice.emoji })}
                      accessibilityState={{ disabled: pinned }}
                      disabled={pinned}
                      onPress={() => void pin(choice.emoji)}
                      className={`size-12 items-center justify-center rounded-xl active:bg-surface-2 ${
                        pinned ? "opacity-35" : ""
                      }`}
                    >
                      <Glyph choice={choice} size={28} />
                    </Pressable>
                  );
                })}
              </View>
              <Text className="min-h-4 text-xs text-ink-faint">
                {used.length > 0 && t("deck.recentHint")}
              </Text>
            </>
          )}
        </View>
        <Section>
          <Row
            testID="emoji-submit-new"
            title={tm("emoji.submit")}
            onPress={() => router.push("/emoji/new-emoji")}
          />
          <Row
            testID="emoji-submissions-mine"
            title={tm("emoji.submissions")}
            onPress={() => router.push("/emoji/submissions")}
          />
        </Section>
        <EmojiPicker
          visible={adding}
          title={t("deck.add")}
          onPick={(code) => void pin(code)}
          onClose={() => setAdding(false)}
        />
      </FillsDown>
    </ScrollView>
  );
}
