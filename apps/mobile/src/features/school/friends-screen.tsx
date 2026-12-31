import { formatMinute } from "@tokuly/core/format";
import { classStart, friendNow } from "@tokuly/core/school";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Chip } from "#/components/card";
import { UserFace, UserName } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { Row } from "#/components/row";
import { SafeAreaView } from "#/components/safe-area";
import { FlatList } from "#/components/scroll-view";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { NS, useAccountNow, useFriendTimetables } from "./data";
import { FreePeriods } from "./free-periods";
import { SubjectPill } from "./parts";

const TABS = ["timetables", "free"] as const;

/**
 * `/school/friends` (`?tab=free`): the friends who share their timetable with the caller, each
 * with the class they are in now or their next one today, and the free periods shared with them.
 */
export function FriendsScreen() {
  const { t } = useTranslation(NS);
  const { tab: asked } = useLocalSearchParams<{ tab?: string }>();
  const tab = asked === "free" ? "free" : "timetables";
  const setTab = (next: (typeof TABS)[number]) => router.setParams({ tab: next });
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <View className="px-4 pt-4">
        <Tabs
          testID="school-friends-tab"
          value={tab}
          onChange={setTab}
          items={TABS.map((value) => ({ value, label: t(`friends.tabs.${value}`) }))}
        />
      </View>
      <TabPages values={TABS} value={tab} onChange={setTab}>
        {(value) => (value === "free" ? <FreePeriods /> : <FriendTimetables />)}
      </TabPages>
    </SafeAreaView>
  );
}

function FriendTimetables() {
  const { t, i18n } = useTranslation(NS);
  const timetables = useFriendTimetables();
  const { ms: now, date: today } = useAccountNow(30_000);
  if (notRead(timetables))
    return (
      <View className="px-4 pt-4">
        <NotRead query={timetables} namespace={NS} testID="school-friends-failed" />
      </View>
    );
  return (
    <FlatList
      testID="school-friends"
      data={timetables.data}
      refreshControl={<PullRefreshControl refresh={() => timetables.refetch()} />}
      keyExtractor={(item) => item.user?.id ?? ""}
      contentContainerClassName="gap-2 px-4 pt-4 pb-12"
      ListHeaderComponent={
        <Text className="px-1 pb-2 text-sm text-ink-soft">{t("friends.lead")}</Text>
      }
      ListEmptyComponent={<Nothing of="friendsTimetables" />}
      renderItem={({ item }) => {
        const shown = friendNow(item.now, now, today);
        return (
          <Row
            card
            testID={`school-friend-${item.user?.handle}`}
            link={{ pathname: "/school/friend", params: { userId: item.user?.id ?? "" } }}
            leading={<UserFace link={false} user={item.user} outlined />}
            title={<UserName link={false} user={item.user} />}
            below={
              <View className="flex-row flex-wrap items-center gap-1.5">
                {shown.kind === "none" ? (
                  <Text className="text-xs font-bold text-ink-soft">{t("friends.noClassNow")}</Text>
                ) : (
                  <>
                    {shown.kind === "current" ? (
                      <Chip tone="live">{t("now.current")}</Chip>
                    ) : (
                      <Text className="text-xs font-bold text-ink-soft">{t("now.next")}</Text>
                    )}
                    <SubjectPill subject={shown.item.subject} />
                    <Text className="text-xs font-bold text-ink-soft">
                      {shown.kind === "current"
                        ? t("now.until", {
                            time: formatMinute(i18n.language, shown.item.endMinute),
                          })
                        : classStart(i18n.language, shown.item)}
                    </Text>
                  </>
                )}
              </View>
            }
          />
        );
      }}
    />
  );
}
