import { QUICK_COUNT, quickEmoji } from "@tokuly/core/emoji";
import { SmilePlus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useTheme } from "#/lib/theme";
import { useCatalog } from "./catalog";
import { NS, useDeck, useRecentEmoji } from "./data";
import { EmojiImage } from "./emoji-image";
import { choiceOf, type EmojiOffer, offers } from "./picker";

/**
 * The emoji a reaction row offers in one tap (`quickEmoji`), only what `offer` takes; `undefined`
 * until the deck is read and the offer is known.
 */
function useQuickEmoji(
  offer: EmojiOffer | undefined,
  selected: readonly string[],
): string[] | undefined {
  const catalog = useCatalog();
  const deck = useDeck();
  const recent = useRecentEmoji();
  if (!offer || deck.isPending || recent.isPending) return undefined;
  return quickEmoji({
    selected,
    deck: deck.data?.items,
    recent: recent.data,
    takes: (emoji) => {
      const choice = choiceOf(catalog, undefined, emoji);
      return choice !== undefined && offers(offer, choice);
    },
  });
}

/**
 * The row every place that reacts shows (a note, a message, a story, a
 * room): the viewer's own deck in one tap, the ones they gave lit, and
 * "more" for the whole picker (`EmojiPicker`, which the caller opens, since
 * the row usually sits in a sheet that closes first). `tone="dark"` is for
 * a row over a photo.
 */
export function QuickReactions({
  offer,
  selected = [],
  onPick,
  onMore,
  label,
  tone = "light",
  disabled = false,
}: {
  /** `undefined` while what it depends on is read: the row waits rather than offer what is refused. */
  offer: EmojiOffer | undefined;
  selected?: readonly string[];
  onPick(emoji: string): void;
  onMore(): void;
  /** How a button is read out, for an emoji. */
  label?(emoji: string): string;
  tone?: "light" | "dark";
  disabled?: boolean;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const catalog = useCatalog();
  const quick = useQuickEmoji(offer, selected);
  const dark = tone === "dark";
  const cell = (on: boolean) =>
    `size-12 items-center justify-center rounded-full ${
      dark ? (on ? "bg-white/40" : "bg-black/35") : on ? "bg-brand-soft" : "bg-surface-2"
    } ${disabled ? "opacity-50" : "active:opacity-70"}`;
  return (
    <View testID="quick-reactions" className="flex-row justify-around px-2 pb-2">
      {/* The row keeps its places until it knows what to offer. */}
      {!quick &&
        Array.from({ length: QUICK_COUNT }, (_, index) => (
          <View key={index} className={cell(false)} />
        ))}
      {quick?.map((emoji) => {
        const on = selected.includes(emoji);
        const custom = emoji.startsWith(":") ? choiceOf(catalog, undefined, emoji) : undefined;
        return (
          <Pressable
            key={emoji}
            testID={`react-${emoji}`}
            accessibilityRole="button"
            accessibilityLabel={label?.(emoji) ?? emoji}
            accessibilityState={{ selected: on, disabled }}
            disabled={disabled}
            onPress={() => onPick(emoji)}
            className={cell(on)}
          >
            {custom?.kind === "custom" ? (
              <EmojiImage entry={custom.custom} size={28} />
            ) : (
              <Text className="text-2xl">{emoji}</Text>
            )}
          </Pressable>
        );
      })}
      <Pressable
        testID="react-more"
        accessibilityRole="button"
        accessibilityLabel={t("picker.more")}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onMore}
        className={cell(false)}
      >
        <SmilePlus size={24} color={dark ? "white" : colors["ink-soft"]} />
      </Pressable>
    </View>
  );
}
