import { useQueryClient } from "@tanstack/react-query";
import { emoji as emojiApi, toDate } from "@tokuly/api";
import { DECK_MAX, shortcode, toCatalogEmoji } from "@tokuly/core/emoji";
import { EMOJI_ANSWERS } from "@tokuly/core/emoji/answers";
import { formatDate } from "@tokuly/core/format";
import { router } from "expo-router";
import { Copy } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { Gone, NotRead, notRead, Page } from "#/components/page";
import { toast } from "#/components/toast";
import { canCopy, copyAndSay } from "#/lib/clipboard";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { NS, saveDeck, useDeck, useEmojiDetail } from "./data";
import { EmojiImage } from "./emoji-image";
import { OwnerActions, ReviewNote, StateChip } from "./submission-parts";

const { EmojiState } = emojiApi;

/**
 * One custom emoji: its picture (a sensitive one blurred until tapped), its
 * code, aliases, category, who made it and its licence, and pinning it to
 * the deck or taking it off. Its author also sees where one that is not in
 * the catalogue stands, and changes it or takes it back.
 */
export function DetailScreen({ name }: { name: string }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const detail = useEmojiDetail(name);
  const [reveal, setReveal] = useState(false);
  const toCatalog = (
    <Button size="sm" onPress={() => router.replace("/emoji")}>
      {t("detail.toCatalog")}
    </Button>
  );
  if (notRead(detail)) return <NotRead query={detail} gone={toCatalog} />;
  const data = detail.data;
  const emoji = data?.emoji;
  if (!data || !emoji) return <Gone action={toCatalog} />;
  const entry = toCatalogEmoji(emoji);
  const code = shortcode(entry.name);
  const approved = data.state === EmojiState.APPROVED;
  const facts: [string, string][] = [
    [t("fields.aliasesShort"), entry.aliases.join("、") || t("detail.none")],
    [t("fields.category"), entry.category || t("browse.uncategorized")],
    [t("detail.author"), nameOf({ user: data.author }) || t("detail.noAuthor")],
    [t("fields.licenseShort"), data.license || t("detail.none")],
  ];
  if (emoji.addedAt)
    facts.push([
      t("detail.added"),
      formatDate(i18n.language, toDate(emoji.addedAt), "dateWords") ?? "",
    ]);
  return (
    <Page testID="emoji-detail">
      <View className="items-center gap-3 rounded-card bg-surface p-6">
        <Pressable
          accessibilityRole="button"
          disabled={!entry.sensitive}
          onPress={() => setReveal(!reveal)}
        >
          <EmojiImage entry={entry} size={128} reveal={reveal} />
        </Pressable>
        {entry.sensitive && (
          <Text className="text-xs text-ink-soft">
            {reveal ? t("detail.hideSensitive") : t("detail.showSensitive")}
          </Text>
        )}
        <Code code={code} />
        <View className="flex-row flex-wrap justify-center gap-1.5">
          {!approved && <StateChip state={data.state} />}
          {entry.animated && <Flag label={t("flags.animated")} />}
          {entry.sensitive && <Flag label={t("flags.sensitive")} />}
          {entry.localOnly && <Flag label={t("flags.localOnly")} />}
        </View>
        {!approved && data.reviewNote !== "" && <ReviewNote note={data.reviewNote} />}
        {approved && <PinButton code={code} />}
        {data.canEdit && (
          <OwnerActions
            detail={data}
            emojiId={entry.id}
            name={entry.name}
            onWithdrawn={() => router.dismissTo("/emoji/submissions")}
          />
        )}
      </View>
      <View className="overflow-hidden rounded-card bg-surface">
        {facts.map(([label, value]) => (
          <View key={label} className="flex-row gap-3 border-b border-line px-4 py-3">
            <Text className="w-28 text-sm font-bold text-ink-soft">{label}</Text>
            <Text selectable className="flex-1 text-sm text-ink">
              {value}
            </Text>
          </View>
        ))}
      </View>
    </Page>
  );
}

/** What is typed for the emoji; a press copies it. */
function Code({ code }: { code: string }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  if (!canCopy())
    return (
      <Text selectable className="text-xl font-black text-ink">
        {code}
      </Text>
    );
  return (
    <Pressable
      testID="emoji-copy"
      accessibilityRole="button"
      accessibilityLabel={t("detail.copy", { code })}
      onPress={() => void copyAndSay(code, "emoji:detail.copied", { values: { code } })}
      className="max-w-full flex-row items-center gap-2 rounded-full bg-surface-2 px-5 py-2.5 active:opacity-70"
    >
      <Text numberOfLines={1} className="shrink text-xl font-black text-ink">
        {code}
      </Text>
      <Copy size={20} color={colors["ink-soft"]} />
    </Pressable>
  );
}

function Flag({ label }: { label: string }) {
  return (
    <Text className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-black text-ink-soft">
      {label}
    </Text>
  );
}

/** Pins the emoji to the front of the deck, or takes it off. */
function PinButton({ code }: { code: string }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  // Unread is quiet: the button stays off, in its room: the deck as it is must be known before one is added.
  const deck = useDeck();
  const [busy, setBusy] = useState(false);
  const codes = deck.data?.items.map((item) => item.emoji) ?? [];
  const pinned = codes.includes(code);
  const change = async () => {
    if (!pinned && codes.length >= DECK_MAX) return say(EMOJI_ANSWERS, "errors:DECK_TOO_LONG");
    setBusy(true);
    try {
      const next = pinned ? codes.filter((item) => item !== code) : [code, ...codes];
      if (await saveDeck(queryClient, next))
        say(EMOJI_ANSWERS, pinned ? "deck.unpinned" : "deck.pinned");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    } finally {
      setBusy(false);
    }
  };
  return (
    // Which of the two it is comes with the deck.
    <View className={deck.isLoading ? "opacity-0" : ""}>
      <Button
        testID={pinned ? "emoji-unpin" : "emoji-pin"}
        variant={pinned ? "ghost" : "primary"}
        disabled={!deck.data}
        loading={busy}
        onPress={() => void change()}
        labels={[t("deck.unpin"), t("deck.pin")]}
      >
        {pinned ? t("deck.unpin") : t("deck.pin")}
      </Button>
    </View>
  );
}
