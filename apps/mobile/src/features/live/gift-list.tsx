import { FlashList } from "@shopify/flash-list";
import { type live, toMillis } from "@tokuly/api";
import { tierByLevel } from "@tokuly/core/live";
import { router } from "expo-router";
import type { ReactElement, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { UserByline } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { tierColors } from "./chat-line";
import { useGiftTiers, useReceivedGifts, type useSentGifts } from "./data";
import { formatMoment } from "./parts";

/**
 * The gifts one of the person's channels received (`streamId`: on that stream alone), under what
 * they add up to. Nothing here moves coins.
 */
export function ReceivedGifts({
  channelId,
  streamId,
  header,
}: {
  channelId: string;
  streamId?: string;
  /** Above the total: the choice of the channel. */
  header?: ReactNode;
}) {
  const { t, i18n } = useTranslation("live");
  const query = useReceivedGifts(channelId, streamId);
  const first = query.data?.pages[0];
  return (
    <GiftList
      testID="gifts-received"
      received
      query={query}
      header={
        <>
          {header}
          {first !== undefined && first.totalCoins > 0n && (
            <View
              testID="gifts-total"
              className="mx-4 my-3 flex-row flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-surface-2 px-4 py-3"
            >
              <Text className="text-sm font-bold text-ink-soft">{t("giftHistory.total")}</Text>
              <Text className="font-black text-ink">
                🪙 {first.totalCoins.toLocaleString(i18n.language)}
              </Text>
              <Text className="text-sm font-bold text-ink-soft">
                {t("giftHistory.totalNet", {
                  coins: first.totalNetCoins.toLocaleString(i18n.language),
                })}
              </Text>
            </View>
          )}
        </>
      }
      empty={
        <EmptyState
          emoji="🎁"
          title={t("giftHistory.emptyReceivedTitle")}
          body={t("giftHistory.emptyReceivedBody")}
        />
      }
    />
  );
}

/** A list of gifts, sent or received, newest first. */
export function GiftList({
  query,
  received = false,
  header,
  empty,
  testID,
}: {
  query: ReturnType<typeof useSentGifts> | ReturnType<typeof useReceivedGifts>;
  received?: boolean;
  header?: ReactElement;
  empty: ReactElement;
  testID: string;
}) {
  const tiers = useGiftTiers().data?.tiers ?? [];
  const gifts = query.data?.pages.flatMap((page): live.Gift[] => page.gifts) ?? [];
  return (
    <FlashList
      testID={testID}
      data={gifts}
      keyExtractor={(gift) => gift.id}
      onEndReached={() => loadMore(query)}
      ListHeaderComponent={header}
      ListEmptyComponent={
        query.isPending ? (
          <Spinner />
        ) : query.isLoadingError ? (
          <LoadFailed
            testID={`${testID}-error`}
            error={query.error}
            namespace="live"
            retry={() => void query.refetch()}
          />
        ) : (
          empty
        )
      }
      ListFooterComponent={<LoadMore query={query} />}
      renderItem={({ item }) => (
        <GiftRow
          gift={item}
          colors={tierColors(tierByLevel(tiers, item.tier))}
          received={received}
        />
      )}
    />
  );
}

/** One gift: from or to whom, its words, where and when, and the amount in its tier's colour. */
function GiftRow({
  gift,
  colors,
  received,
}: {
  gift: live.Gift;
  colors: ReturnType<typeof tierColors>;
  received: boolean;
}) {
  const { t, i18n } = useTranslation("live");
  const emojiText = useEmojiText();
  const { streamTitle } = gift;
  const moment = gift.createdAt && formatMoment(toMillis(gift.createdAt), i18n.language);
  const coins = gift.coins.toLocaleString(i18n.language);
  return (
    <View
      testID={`gift-${gift.id}`}
      className="flex-row items-start gap-3 border-b border-line px-4 py-3"
    >
      <View className="min-w-0 flex-1">
        <UserByline
          {...(received ? { user: gift.sender } : { channel: gift.channel })}
          showHandle={false}
        >
          {gift.message !== "" && (
            <Text className="text-sm leading-5 text-ink">{emojiText(gift.message, 16)}</Text>
          )}
          <Text
            numberOfLines={2}
            accessibilityRole={streamTitle ? "link" : undefined}
            onPress={streamTitle ? () => router.push(`/live/${gift.streamId}`) : undefined}
            className="text-xs font-bold text-ink-soft"
          >
            {streamTitle ? emojiText(streamTitle, 14) : t("giftHistory.streamGone")}
            {moment && ` · ${moment}`}
          </Text>
        </UserByline>
      </View>
      <View className="items-end gap-1">
        <View
          className="rounded-full border-2 border-ink px-2.5 py-0.5"
          style={{ backgroundColor: colors.background }}
          accessible
          accessibilityLabel={`${t("gift.coinsLabel", { coins })}, ${t("giftHistory.tier", { level: gift.tier })}`}
        >
          <Text className="text-sm font-black" style={{ color: colors.text }}>
            🪙 {coins}
          </Text>
        </View>
        {received && gift.netCoins > 0n && (
          <Text className="text-xs font-bold text-ink-soft">
            {t("giftHistory.net", { coins: gift.netCoins.toLocaleString(i18n.language) })}
          </Text>
        )}
      </View>
    </View>
  );
}
