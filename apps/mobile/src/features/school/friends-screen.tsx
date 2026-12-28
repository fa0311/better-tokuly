import { clock, friendNow } from "@tokuly/core/school";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { UserFace, UserName } from "#/components/identity";
import { LoadFailed, Spinner } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { sticker, useTheme } from "#/lib/theme";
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
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const timetables = useFriendTimetables();
  const { ms: now, date: today } = useAccountNow(30_000);
  if (timetables.isPending) return <Spinner />;
  return (
    <FlatList
      testID="school-friends"
      data={timetables.data ?? []}
      refreshControl={<PullRefreshControl refresh={() => timetables.refetch()} />}
      keyExtractor={(item) => item.user?.id ?? ""}
      contentContainerClassName="gap-2 px-4 pt-4 pb-12"
      ListHeaderComponent={
        <Text className="px-1 pb-2 text-sm text-ink-soft">{t("friends.lead")}</Text>
      }
      ListEmptyComponent={
        timetables.isLoadingError ? (
          <LoadFailed
            compact
            namespace={NS}
            testID="school-friends-failed"
            error={timetables.error}
            retry={() => void timetables.refetch()}
          />
        ) : (
          <Nothing of="friendsTimetables" />
        )
      }
      renderItem={({ item }) => {
        const shown = friendNow(item.now, now, today);
        return (
          <Pressable
            testID={`school-friend-${item.user?.handle}`}
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: "/school/friend", params: { userId: item.user?.id ?? "" } })
            }
            className="flex-row items-center gap-3 rounded-card bg-surface p-3"
            style={sticker(colors, "sm")}
          >
            <UserFace link={false} user={item.user} />
            <View className="flex-1 gap-1">
              <UserName link={false} user={item.user} />
              <View className="flex-row flex-wrap items-center gap-1.5">
                {shown.kind === "none" ? (
                  <Text className="text-xs font-bold text-ink-soft">{t("friends.noClassNow")}</Text>
                ) : (
                  <>
                    {shown.kind === "current" ? (
                      <Text className="overflow-hidden rounded-full bg-live px-2 py-0.5 text-[11px] font-black text-white">
                        {t("now.current")}
                      </Text>
                    ) : (
                      <Text className="text-xs font-bold text-ink-soft">{t("now.next")}</Text>
                    )}
                    <SubjectPill subject={shown.item.subject} />
                    <Text className="text-xs font-bold text-ink-soft">
                      {shown.kind === "current"
                        ? `〜${clock(shown.item.endMinute)}`
                        : `${clock(shown.item.startMinute)}〜`}
                    </Text>
                  </>
                )}
              </View>
            </View>
            <ChevronRight size={20} color={colors["ink-faint"]} />
          </Pressable>
        );
      }}
    />
  );
}
