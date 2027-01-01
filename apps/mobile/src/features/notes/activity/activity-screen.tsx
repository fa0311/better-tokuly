import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { ListSkeleton, NotRead, notRead } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { ReportsList } from "#/features/engagement/reports-list";
import { ActivityCard } from "./card";
import { useFriendsActivity } from "./data";

export const ACTIVITY_TABS = ["friends", "reports"] as const;
export type ActivityTab = (typeof ACTIVITY_TABS)[number];

/**
 * `/activity`, as the web's: what the viewer's friends have been doing, and the reports the viewer
 * filed. Their own log is a kind of ふりかえり (`#/features/lookback`).
 */
export function ActivityScreen({ tab: initial }: { tab: ActivityTab }) {
  const { t } = useTranslation("notes");
  const [tab, setTab] = useState<ActivityTab>(initial);
  return (
    <View testID="activity-screen" className="flex-1 bg-bg">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="activity-tab"
          items={ACTIVITY_TABS.map((key) => ({ value: key, label: t(`activity.tabs.${key}`) }))}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages values={ACTIVITY_TABS} value={tab} onChange={setTab}>
        {(page) =>
          page === "friends" ? <FriendsLog /> : <ReportsList testID="activity-reports" />
        }
      </TabPages>
    </View>
  );
}

function FriendsLog() {
  const query = useFriendsActivity("");
  const cards = query.data?.pages.flatMap((page) => page.cards) ?? [];
  return (
    <FlashList
      testID="activity-friends"
      data={cards}
      keyExtractor={(card, index) => card.activity?.id ?? String(index)}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}
      ItemSeparatorComponent={() => <View className="h-2.5" />}
      onEndReached={() => loadMore(query)}
      ListEmptyComponent={
        notRead(query) ? (
          <NotRead query={query} loading={<ListSkeleton rows={6} />} namespace="notes" />
        ) : (
          <Nothing of="friendsActivity" />
        )
      }
      ListFooterComponent={<LoadMore query={query} showEnd={cards.length > 0} />}
      renderItem={({ item }) =>
        item.activity ? (
          <ActivityCard key={item.activity.id} card={item} activity={item.activity} />
        ) : null
      }
    />
  );
}
