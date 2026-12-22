import { type live, toMillis } from "@tokuly/api";
import { tierByLevel } from "@tokuly/core/live";
import { router, Stack } from "expo-router";
import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SelectField } from "#/components/form-rows";
import { UserByline } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useMyChannels } from "#/features/video/studio/data";
import { tierColors } from "./chat-line";
import { useCoins, useGiftTiers, useReceivedGifts, useSentGifts } from "./data";
import { formatMoment } from "./parts";

const TABS = ["sent", "received"] as const;

/** `/live/gifts`: the gifts the person sent and the ones their channels received. */
export function GiftHistoryScreen() {
  const { t } = useTranslation("live");
  const [tab, setTab] = useState<(typeof TABS)[number]>("sent");
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="gift-history">
      <Stack.Screen options={{ headerRight: () => <Balance /> }} />
      <View className="flex-row px-4 pt-3 pb-2">
        <Tabs
          testID="gift-history-tab"
          items={TABS.map((value) => ({ value, label: t(`giftHistory.${value}`) }))}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages values={TABS} value={tab} onChange={setTab}>
        {(page) => (page === "sent" ? <SentGifts /> : <ReceivedGifts />)}
      </TabPages>
    </SafeAreaView>
  );
}

/** The coins at hand; a tap opens the wallet. */
function Balance() {
  const { t, i18n } = useTranslation("live");
  const coins = useCoins().data;
  if (coins === undefined) return null;
  const amount = coins.toLocaleString(i18n.language);
  return (
    <Pressable
      testID="gift-history-balance"
      accessibilityRole="link"
      accessibilityLabel={t("gift.coinsLabel", { coins: amount })}
      onPress={() => router.push("/wallet")}
      className="min-h-9 justify-center rounded-full bg-surface-2 px-3"
    >
      <Text className="text-sm font-black text-ink">🪙 {amount}</Text>
    </Pressable>
  );
}

function SentGifts() {
  const { t } = useTranslation("live");
  return (
    <GiftList
      testID="gifts-sent"
      query={useSentGifts()}
      empty={
        <EmptyState
          emoji="🎁"
          title={t("giftHistory.emptySentTitle")}
          body={t("giftHistory.emptySentBody")}
        />
      }
    />
  );
}

/** What one of the person's channels received, with what it adds up to. */
function ReceivedGifts() {
  const { t, i18n } = useTranslation("live");
  const mine = useMyChannels();
  const channels = mine.data?.channels.flatMap((channel) => channel.summary ?? []) ?? [];
  const [chosen, setChosen] = useState("");
  const channelId = chosen || channels[0]?.id || "";
  const query = useReceivedGifts(channelId);
  const first = query.data?.pages[0];
  if (mine.isPending) return <Spinner />;
  if (mine.isLoadingError)
    return <LoadFailed error={mine.error} namespace="live" retry={() => void mine.refetch()} />;
  if (channels.length === 0)
    return (
      <EmptyState
        emoji="📺"
        title={t("giftHistory.noChannelTitle")}
        body={t("giftHistory.noChannelBody")}
      />
    );
  return (
    <GiftList
      testID="gifts-received"
      received
      query={query}
      header={
        <>
          {channels.length > 1 && (
            <SelectField
              testID="gifts-channel"
              label={t("giftHistory.channel")}
              value={channelId}
              onChange={setChosen}
              options={channels.map((channel) => ({ value: channel.id, label: channel.name }))}
            />
          )}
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

function GiftList({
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
    <FlatList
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
