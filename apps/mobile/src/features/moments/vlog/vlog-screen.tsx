import { FlashList } from "@shopify/flash-list";
import type { moments } from "@tokuly/api";
import { shiftDay } from "@tokuly/core/history";
import { vlogDayLabel, vlogHours } from "@tokuly/core/moments";
import { router } from "expo-router";
import { CalendarDays, ChevronLeft, ChevronRight, Play } from "lucide-react-native";
import { useEffect, useEffectEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { LoadMore, loadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/features/history/data";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { VlogCalendarSheet } from "./calendar-sheet";
import { useFriendVlogs, useGroupVlogs, useMyVlogs, useVlogGroups } from "./data";
import { DayVideo } from "./day-video";
import { VlogPlayer } from "./player";
import { HourBlock } from "./tile";

type Tab = "friends" | "groups" | "mine";

/**
 * The 2-second vlog: friends' clips of the last 24 hours by the hour, a
 * group chat's the same way, the caller's own days as a log that plays through,
 * and the way to film one.
 */
export function VlogScreen() {
  const { t } = useTranslation("moments");
  const [tab, setTab] = useState<Tab>("friends");
  const [group, setGroup] = useState<string>();
  return (
    <View className="flex-1 bg-bg" testID="vlog-screen">
      <NewButton
        testID="vlog-capture"
        onPress={() =>
          router.push(
            tab === "groups" && group ? { pathname: "/vlog/new", params: { group } } : "/vlog/new",
          )
        }
      >
        {t("vlog.capture")}
      </NewButton>
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="vlog-tab"
          value={tab}
          onChange={setTab}
          items={[
            { value: "friends", label: t("vlog.tabs.friends") },
            { value: "groups", label: t("vlog.tabs.groups") },
            { value: "mine", label: t("vlog.tabs.mine") },
          ]}
        />
      </View>
      <View className="flex-1">
        {tab === "friends" ? (
          <FriendVlogs />
        ) : tab === "groups" ? (
          <GroupVlogs group={group} onGroupChange={setGroup} />
        ) : (
          <MyVlogs />
        )}
      </View>
    </View>
  );
}

function FriendVlogs() {
  const friends = useFriendVlogs();
  const refresh = usePullRefresh(() => friends.refetch());
  const hours = vlogHours(friends.data?.pages.flatMap((page) => page.vlogs) ?? []);

  if (notRead(friends))
    return (
      <View className="p-4">
        <NotRead testID="vlog-friends-failed" query={friends} />
      </View>
    );
  return (
    <FlashList
      testID="vlog-friends"
      data={hours}
      keyExtractor={(hour) => `${hour.date}-${hour.hour}`}
      renderItem={({ item }) => <HourBlock hour={item} dated />}
      ListEmptyComponent={<Nothing of="friendsVlogs" />}
      ListFooterComponent={<LoadMore query={friends} />}
      onEndReached={() => loadMore(friends)}
      onRefresh={refresh.onRefresh}
      refreshing={refresh.refreshing}
      contentContainerClassName="gap-4 px-4 pt-2 pb-6"
    />
  );
}

function GroupVlogs({
  group,
  onGroupChange,
}: {
  group: string | undefined;
  onGroupChange(group: string): void;
}) {
  const groups = useVlogGroups();
  const chosen = groups.data?.find(({ conversationId }) => conversationId === group);
  // The first is chosen once: a vlog that comes in does not change the group shown.
  const first = groups.data?.[0]?.conversationId;
  const choose = useEffectEvent(onGroupChange);
  useEffect(() => {
    if (!chosen && first) choose(first);
  }, [chosen, first]);
  if (groups.isLoadingError)
    return (
      <View className="p-4">
        <NotRead testID="vlog-groups-failed" query={groups} />
      </View>
    );
  if (groups.data?.length === 0) return <Nothing of="vlogGroups" />;
  if (!groups.data || !chosen) return <Spinner />;
  return (
    <GroupHours
      key={chosen.conversationId}
      chosen={chosen}
      groups={groups.data}
      onGroupChange={onGroupChange}
    />
  );
}

function GroupHours({
  chosen: { conversationId },
  groups,
  onGroupChange,
}: {
  chosen: moments.VlogGroup;
  groups: readonly moments.VlogGroup[];
  onGroupChange(group: string): void;
}) {
  const { t } = useTranslation("moments");
  const { colors } = useTheme();
  const group = useGroupVlogs(conversationId);
  const refresh = usePullRefresh(() => group.refetch());
  const [playing, setPlaying] = useState<moments.Vlog[]>();
  const vlogs = group.data?.pages.flatMap((page) => page.vlogs) ?? [];
  return (
    <>
      <FlashList
        testID="vlog-group"
        data={vlogHours(vlogs)}
        keyExtractor={(hour) => `${hour.date}-${hour.hour}`}
        renderItem={({ item }) => <HourBlock hour={item} dated />}
        ListHeaderComponent={
          <View className="gap-3">
            <SelectField
              testID="vlog-group-choose"
              label={t("vlog.group")}
              value={conversationId}
              onChange={onGroupChange}
              options={groups.map(({ conversationId: value, name, count }) => ({
                value,
                label: count ? t("vlog.groupCount", { name, count }) : name,
              }))}
            />
            <Button
              testID="vlog-play-group"
              variant="secondary"
              block
              disabled={vlogs.length === 0}
              icon={<Play size={16} color={colors.ink} />}
              onPress={() => setPlaying([...vlogs].reverse())}
            >
              {t("vlog.playGroup")}
            </Button>
          </View>
        }
        ListEmptyComponent={
          notRead(group) ? (
            <NotRead testID="vlog-group-failed" query={group} />
          ) : (
            <EmptyState emoji="🎞️" title={t("vlog.groupEmpty")} body={t("vlog.groupEmptyBody")} />
          )
        }
        ListFooterComponent={<LoadMore query={group} />}
        onEndReached={() => loadMore(group)}
        onRefresh={refresh.onRefresh}
        refreshing={refresh.refreshing}
        contentContainerClassName="gap-4 px-4 pt-2 pb-6"
      />
      {playing && (
        <VlogPlayer
          vlogs={playing}
          label={t("vlog.playGroup")}
          onClose={() => setPlaying(undefined)}
        />
      )}
    </>
  );
}

function MyVlogs() {
  const { t, i18n } = useTranslation("moments");
  const { colors } = useTheme();
  const today = useAccountToday();
  // Today until another day is chosen; it goes on to the next with the account's midnight.
  const [chosen, setChosen] = useState<string>();
  const date = chosen ?? today;
  const setDate = (day: string) => setChosen(day === today ? undefined : day);
  const [playing, setPlaying] = useState<moments.Vlog[]>();
  const [choosing, setChoosing] = useState(false);
  const day = useMyVlogs(date);
  const refresh = usePullRefresh(() => day.refetch());
  const vlogs = day.data ?? [];
  const hours = vlogHours(vlogs);

  return (
    <>
      <FlashList
        testID="vlog-mine"
        data={day.isError && !day.data ? [] : hours}
        keyExtractor={(hour) => `${hour.date}-${hour.hour}`}
        renderItem={({ item }) => <HourBlock hour={item} />}
        ListHeaderComponent={
          <View className="gap-3">
            <View className="flex-row items-center gap-2">
              <IconButton
                testID="vlog-day-previous"
                label={t("vlog.previousDay")}
                icon={<ChevronLeft size={22} color={colors.ink} />}
                onPress={() => setDate(shiftDay(date, -1))}
              />
              <Pressable
                testID="vlog-day-choose"
                accessibilityRole="button"
                onPress={() => setChoosing(true)}
                className="min-w-0 flex-1 items-center rounded-control py-1 active:bg-surface-2"
              >
                <View className="flex-row items-center gap-1.5">
                  <CalendarDays size={16} color={colors.ink} />
                  <Text
                    testID="vlog-day"
                    numberOfLines={1}
                    className="shrink text-base font-black text-ink"
                  >
                    {vlogDayLabel(i18n, date, today)}
                  </Text>
                </View>
                {/* Its line is there while the day is still being read. */}
                <Text className={`text-xs text-ink-soft ${day.data ? "" : "opacity-0"}`}>
                  {t("vlog.dayCount", { count: vlogs.length })}
                </Text>
              </Pressable>
              <IconButton
                testID="vlog-day-next"
                label={t("vlog.nextDay")}
                disabled={date >= today}
                icon={
                  <ChevronRight
                    size={22}
                    color={date >= today ? colors["ink-faint"] : colors.ink}
                  />
                }
                onPress={() => setDate(shiftDay(date, 1))}
              />
            </View>
            <Button
              testID="vlog-play-day"
              variant="secondary"
              block
              disabled={vlogs.length === 0}
              icon={<Play size={16} color={colors.ink} />}
              onPress={() => setPlaying(vlogs)}
            >
              {t("vlog.playDay")}
            </Button>
            <DayVideo key={date} date={date} empty={vlogs.length === 0} />
          </View>
        }
        ListEmptyComponent={
          notRead(day) ? (
            <NotRead testID="vlog-mine-failed" query={day} />
          ) : (
            <EmptyState emoji="🎞️" title={t("vlog.mineEmpty")} body={t("vlog.mineEmptyBody")} />
          )
        }
        onRefresh={refresh.onRefresh}
        refreshing={refresh.refreshing}
        contentContainerClassName="gap-4 px-4 pt-2 pb-6"
      />
      <VlogCalendarSheet
        visible={choosing}
        onClose={() => setChoosing(false)}
        date={date}
        today={today}
        onChoose={(next) => {
          setChoosing(false);
          setDate(next);
        }}
      />
      {playing && (
        <VlogPlayer
          vlogs={playing}
          label={t("vlog.playDay")}
          onClose={() => setPlaying(undefined)}
        />
      )}
    </>
  );
}
