import { Stack } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { SelectField } from "#/components/form-rows";
import { useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead, Section } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useMyChannels } from "#/features/video/studio/data";
import { coinsInHeader } from "#/features/wallet/balance-pill";
import { useSentGifts } from "./data";
import { GiftList, ReceivedGifts } from "./gift-list";

const TABS = ["sent", "received"] as const;

/** `/live/gifts`: the gifts the person sent and the ones their channels received. */
export function GiftHistoryScreen() {
  const { t } = useTranslation("live");
  const [tab, setTab] = useState<(typeof TABS)[number]>("sent");
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="gift-history">
      <Stack.Screen options={coinsInHeader} />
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
