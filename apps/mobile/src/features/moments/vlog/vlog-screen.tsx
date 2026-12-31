import type { moments } from "@tokuly/api";
import { lookbackHref } from "@tokuly/core/lookback";
import { vlogHours } from "@tokuly/core/moments";
import { router } from "expo-router";
import { Play } from "lucide-react-native";
import { useEffect, useEffectEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { EmptyState, NotRead, notRead, Section, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { useFriendVlogs, useGroupVlogs, useVlogGroups } from "./data";
import { VlogPlayer } from "./player";
import { HourBlock } from "./tile";

type Tab = "friends" | "groups";

/**
 * The 2-second vlog: friends' clips of the last 24 hours by the hour, a
 * group chat's the same way, and the way to film one. The caller's own days are
 * a kind of ふりかえり (`#/features/lookback`).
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
      <View className="flex-row items-center justify-between gap-2 px-4 pt-3 pb-2">
        <Tabs
          testID="vlog-tab"
          value={tab}
          onChange={setTab}
          items={[
            { value: "friends", label: t("vlog.tabs.friends") },
            { value: "groups", label: t("vlog.tabs.groups") },
          ]}
        />
        <Button
          testID="vlog-own"
          variant="ghost"
          size="sm"
          onPress={() => router.push(lookbackHref({ kind: "vlog" }))}
        >
          {t("vlog.tabs.mine")}
        </Button>
      </View>
      <View className="flex-1">
        {tab === "friends" ? (
          <FriendVlogs />
        ) : (
          <GroupVlogs group={group} onGroupChange={setGroup} />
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
      ItemSeparatorComponent={() => <View className="h-4" />}
      contentContainerClassName="px-4 pt-2 pb-6"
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
            <Section>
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
            </Section>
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
        ItemSeparatorComponent={() => <View className="h-4" />}
        contentContainerClassName="px-4 pt-2 pb-6"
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
