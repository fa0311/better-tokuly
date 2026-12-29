import { formatNumber } from "@tokuly/core/format";
import { router, Stack } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SelectField } from "#/components/form-rows";
import { useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead, Section } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useMyChannels } from "#/features/video/studio/data";
import { useCoins, useSentGifts } from "./data";
import { GiftList, ReceivedGifts } from "./gift-list";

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
        {(page) => (page === "sent" ? <SentGifts /> : <ReceivedTab />)}
      </TabPages>
    </SafeAreaView>
  );
}

/** The coins at hand; a tap opens the wallet. */
function Balance() {
  const { t, i18n } = useTranslation("live");
  const coins = useCoins().data;
  if (coins === undefined) return null;
  const amount = formatNumber(i18n.language, coins);
  return (
    <Pressable
      testID="gift-history-balance"
      accessibilityRole="link"
      accessibilityLabel={t("gift.coinsLabel", { count: Number(coins), coins: amount })}
      onPress={() => router.push("/wallet")}
      className="min-h-9 justify-center rounded-full bg-surface-2 px-3"
    >
      <Text className="text-sm font-black text-ink">🪙 {amount}</Text>
    </Pressable>
  );
}

function SentGifts() {
  return <GiftList testID="gifts-sent" query={useSentGifts()} empty={<Nothing of="giftsSent" />} />;
}

/** What one of the person's channels received, with what it adds up to. */
function ReceivedTab() {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const mine = useMyChannels();
  const channels = mine.data?.channels.flatMap((channel) => channel.summary ?? []) ?? [];
  const [chosen, setChosen] = useState("");
  const channelId = chosen || channels[0]?.id || "";
  if (notRead(mine)) return <NotRead query={mine} namespace="live" />;
  if (channels.length === 0)
    return (
      <EmptyState
        emoji="📺"
        title={t("giftHistory.noChannelTitle")}
        body={t("giftHistory.noChannelBody")}
      />
    );
  return (
    <ReceivedGifts
      channelId={channelId}
      header={
        channels.length > 1 && (
          <View className="px-4 pb-2">
            <Section>
              <SelectField
                testID="gifts-channel"
                label={t("giftHistory.channel")}
                value={channelId}
                onChange={setChosen}
                options={channels.map((channel) => ({
                  value: channel.id,
                  label: nameOf({ channel }),
                }))}
              />
            </Section>
          </View>
        )
      }
    />
  );
}
