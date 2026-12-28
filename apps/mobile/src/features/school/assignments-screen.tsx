import { FlashList } from "@shopify/flash-list";
import { school } from "@tokuly/api";
import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { NS, useAssignments } from "./data";
import { AssignmentRow } from "./due";

type Tab = "open" | "done" | "all";

const FILTERS: Record<Tab, school.AssignmentFilter> = {
  open: school.AssignmentFilter.OPEN,
  done: school.AssignmentFilter.DONE,
  all: school.AssignmentFilter.ALL,
};

/** `/school/assignments`: the caller's assignments, still to do or done, and adding one. */
export function AssignmentsScreen() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [tab, setTab] = useState<Tab>("open");
  const counts = useAssignments(FILTERS[tab]).data;
  const add = () => router.push("/school/new-assignment");
  return (
    <View className="flex-1 bg-bg" testID="school-assignments-screen">
      <View className="gap-2 px-4 pt-3 pb-2">
        <Tabs
          testID="assignments-tab"
          items={[
            {
              value: "open",
              label: t("assignments.tabs.open"),
              badge: tab === "open" ? 0 : (counts?.overdueCount ?? 0),
            },
            { value: "done", label: t("assignments.tabs.done") },
            { value: "all", label: t("assignments.tabs.all") },
          ]}
          value={tab}
          onChange={setTab}
        />
        {/* The button keeps the line while the counts are on their way, or are nothing. */}
        <View className="flex-row items-center justify-between gap-2 pl-1">
          <Text testID="assignments-counts" className="flex-1 text-sm font-bold text-ink-soft">
            {tab === "open" && counts && counts.openCount > 0 && (
              <>
                {t("assignments.openCount", { count: counts.openCount })}
                {counts.overdueCount > 0 && (
                  <Text className="text-danger">
                    {` · ${t("assignments.overdueCount", { count: counts.overdueCount })}`}
                  </Text>
                )}
              </>
            )}
          </Text>
          <Button
            testID="assignment-add"
            size="sm"
            icon={<Plus size={16} color={colors["on-brand"]} />}
            onPress={add}
          >
            {t("assignments.addAction")}
          </Button>
        </View>
      </View>
      <TabPages values={["open", "done", "all"] as const} value={tab} onChange={setTab}>
        {(page) => <Assignments tab={page} onAdd={add} />}
      </TabPages>
    </View>
  );
}

/** One tab of the assignments, scrolling by itself. */
function Assignments({ tab, onAdd: add }: { tab: Tab; onAdd(): void }) {
  const { t } = useTranslation(NS);
  const list = useAssignments(FILTERS[tab]);
  const assignments = list.data?.assignments ?? [];
  return list.isPending ? (
    <Spinner />
  ) : list.error && !list.data ? (
    <View className="px-4">
      <LoadFailed error={list.error} namespace={NS} retry={() => void list.refetch()} />
    </View>
  ) : (
    <FlashList
      testID="assignments"
      data={assignments}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <AssignmentRow assignment={item} />}
      onEndReached={() => loadMore(list)}
      ListFooterComponent={<LoadMore query={list} />}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}
      ItemSeparatorComponent={() => <View className="h-1.5" />}
      refreshControl={<PullRefreshControl refresh={() => list.refetch()} />}
      ListEmptyComponent={
        tab === "open" ? (
          <Nothing of="assignments" runs={{ assignment: add }} />
        ) : (
          <EmptyState emoji="🗂️" title={t("assignments.emptyDone")} />
        )
      }
    />
  );
}
