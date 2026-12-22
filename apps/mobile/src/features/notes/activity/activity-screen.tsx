import { timestampFromDate } from "@bufbuild/protobuf/wkt";
import { FlashList } from "@shopify/flash-list";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { common, feed, toMillis } from "@tokuly/api";
import {
  CLEAR_RANGES,
  type ClearRange,
  feedKeys,
  filterKinds,
  rangeStart,
} from "@tokuly/core/feed";
import { Stack } from "expo-router";
import { CalendarHeart, ChevronRight, MoreHorizontal, Sparkles, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { ConfirmDialog, confirm } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { UserRow } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, ListSkeleton, LoadFailed, Skeleton, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { ReportsList } from "#/features/engagement/reports-list";
import { openPath } from "#/features/history/open";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { useNote } from "../data";
import { NoteCard, noteAge } from "../note-card";
import { activityClient, useFriendsActivity, useMyActivity } from "./data";
import { ActivityDayLabel, ActivityRow, ActivityThumb, activityRows } from "./row";

export const ACTIVITY_TABS = ["mine", "friends", "reports"] as const;
export type ActivityTab = (typeof ACTIVITY_TABS)[number];

/**
 * `/activity`, as the web's: everything the viewer did (which they can prune,
 * clear and hide from others kind by kind), what their friends have been
 * doing, and the reports the viewer filed.
 */
export function ActivityScreen({ tab: initial }: { tab: ActivityTab }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const [tab, setTab] = useState<ActivityTab>(initial);
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState<"clear" | "preferences">();
  return (
    <View testID="activity-screen" className="flex-1 bg-bg">
      <Stack.Screen
        options={{
          headerRight: () =>
            tab === "mine" ? (
              <IconButton
                testID="activity-menu"
                label={t("activity.menu")}
                icon={<MoreHorizontal size={22} color={colors.ink} />}
                onPress={() => setMenu(true)}
              />
            ) : null,
        }}
      />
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
          page === "mine" ? (
            <MyLog />
          ) : page === "friends" ? (
            <FriendsLog />
          ) : (
            <ReportsList testID="activity-reports" />
          )
        }
      </TabPages>
      <ActionSheet
        visible={menu}
        onClose={() => setMenu(false)}
        actions={[
          {
            key: "preferences",
            label: t("activity.preferences.open"),
            onPress: () => setSheet("preferences"),
          },
          {
            key: "clear",
            label: t("activity.clear.open"),
            destructive: true,
            onPress: () => setSheet("clear"),
          },
        ]}
      />
      {sheet === "clear" && <ClearDialog onClose={() => setSheet(undefined)} />}
      <PreferencesSheet visible={sheet === "preferences"} onClose={() => setSheet(undefined)} />
    </View>
  );
}

/** Which kinds of the viewer's activity other people get to see. */
function useActivityPreferences(enabled = true) {
  return useQuery({
    queryKey: feedKeys.preferences,
    queryFn: async () => (await activityClient().getActivityPreferences({})).kinds,
    enabled,
  });
}

/** The viewer's own past in other shapes: the stories kept, and the summaries of a period. */
function PastLinks() {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const links = [
    { path: "/stories/archive", label: t("shortcuts.archive"), Icon: CalendarHeart },
    { path: "/recap", label: t("shortcuts.recap"), Icon: Sparkles },
  ];
  return (
    <View className="flex-row flex-wrap gap-2">
      {links.map(({ path, label, Icon }) => (
        <Button
          key={path}
          size="sm"
          variant="secondary"
          icon={<Icon size={16} color={colors.ink} />}
          onPress={() => openPath(path)}
        >
          {label}
        </Button>
      ))}
    </View>
  );
}

function MyLog() {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [kind, setKind] = useState("");
  const query = useMyActivity(kind);
  const kinds = filterKinds(useActivityPreferences().data);

  const remove = async (activity: feed.Activity) => {
    const owner = currentAccount();
    const yes = await confirm({
      title: t("activity.deleteTitle"),
      description: `${t("activity.deleteBody")}\n\n${activity.summary}`,
      confirmLabel: t("activity.deleteConfirm"),
      danger: true,
    });
    if (!yes) return;
    try {
      const done = await asAccount(
        () => activityClient().deleteActivity({ activityId: activity.id }),
        owner,
      );
      if (!done) return;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: feedKeys.activity }),
        // The counts beside the kinds follow.
        queryClient.invalidateQueries({ queryKey: feedKeys.preferences }),
      ]);
      toast(t("activity.deleted"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };

  return (
    <FlashList
      testID="activity-mine"
      data={activityRows(query.data?.pages.flatMap((page) => page.activities) ?? [])}
      keyExtractor={(row) => row.key}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}
      ItemSeparatorComponent={() => <View className="h-1.5" />}
      onEndReached={() => loadMore(query)}
      ListHeaderComponent={
        <View className="gap-4 pb-1">
          <PastLinks />
          {kinds.length > 1 && (
            <ChoiceChips
              testID="activity-kind"
              label={t("activity.filter")}
              value={kind}
              onChange={setKind}
              options={[
                { value: "", label: t("activity.allKinds") },
                ...kinds.map((entry) => ({
                  value: entry.kind,
                  label: `${entry.label} ${entry.entryCount}`,
                })),
              ]}
            />
          )}
        </View>
      }
      ListEmptyComponent={
        query.isPending ? (
          <ListSkeleton rows={6} />
        ) : query.isLoadingError ? (
          <LoadFailed error={query.error} namespace="notes" retry={() => void query.refetch()} />
        ) : (
          <EmptyState
            emoji="🐾"
            title={t("activity.empty.mine")}
            body={t("activity.empty.mineBody")}
          />
        )
      }
      ListFooterComponent={<LoadMore query={query} showEnd />}
      renderItem={({ item }) =>
        "activity" in item ? (
          <ActivityRow
            activity={item.activity}
            showAudience
            trailing={
              <IconButton
                testID={`activity-delete-${item.activity.id}`}
                label={t("activity.delete")}
                icon={<Trash2 size={18} color={colors["ink-faint"]} />}
                onPress={() => void remove(item.activity)}
              />
            }
          />
        ) : (
          <ActivityDayLabel day={item.day} />
        )
      }
    />
  );
}

function FriendsLog() {
  const { t } = useTranslation("notes");
  const query = useFriendsActivity("");
  return (
    <FlashList
      testID="activity-friends"
      data={query.data?.pages.flatMap((page) => page.cards) ?? []}
      keyExtractor={(card, index) => card.activity?.id ?? String(index)}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}
      ItemSeparatorComponent={() => <View className="h-2.5" />}
      onEndReached={() => loadMore(query)}
      ListEmptyComponent={
        query.isPending ? (
          <ListSkeleton rows={6} />
        ) : query.isLoadingError ? (
          <LoadFailed error={query.error} namespace="notes" retry={() => void query.refetch()} />
        ) : (
          <EmptyState
            emoji="👀"
            title={t("activity.empty.friends")}
            body={t("activity.empty.friendsBody")}
          />
        )
      }
      ListFooterComponent={<LoadMore query={query} showEnd />}
      renderItem={({ item }) =>
        item.activity ? <ActivityCard card={item} activity={item.activity} /> : null
      }
    />
  );
}

/** One card of the friends' log: a note as the note, anything else as what happened and a way in. */
function ActivityCard({ card, activity }: { card: feed.ActivityCard; activity: feed.Activity }) {
  const isNote =
    card.type === feed.ActivityCardType.NOTE && activity.subject?.type === common.SubjectType.NOTE;
  return isNote && activity.subject ? (
    <FeedNote noteId={activity.subject.id} activityId={activity.id} />
  ) : (
    <CompactCard activity={activity} count={card.count} />
  );
}

function FeedNote({ noteId, activityId }: { noteId: string; activityId: string }) {
  const note = useNote(noteId);
  if (note.isPending) return <Skeleton className="h-28 w-full rounded-card" />;
  // A note that is gone (or no longer for the viewer's eyes) simply leaves the log.
  if (!note.data) return null;
  return (
    <View testID={`activity-card-${activityId}`} className="-mx-4">
      <NoteCard note={note.data} />
    </View>
  );
}

function CompactCard({ activity, count }: { activity: feed.Activity; count: number }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  return (
    <View
      testID={`activity-card-${activity.id}`}
      className="gap-2 rounded-[20px] border-2 border-line bg-surface py-2"
    >
      <UserRow
        user={activity.actor}
        detail={`${noteAge(toMillis(activity.occurredAt))} · ${activity.kindLabel}`}
      >
        {count > 1 ? (
          <View className="rounded-full bg-brand-soft px-2 py-0.5">
            <Text className="text-xs font-black text-brand">
              {t("feed.more", { count: count - 1 })}
            </Text>
          </View>
        ) : null}
      </UserRow>
      <Pressable
        accessibilityRole={activity.path ? "link" : undefined}
        disabled={!activity.path}
        onPress={() => openPath(activity.path)}
        className="mx-3 flex-row items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5"
      >
        <ActivityThumb activity={activity} size={48} />
        <Text numberOfLines={2} className="min-w-0 flex-1 text-[15px] font-bold text-ink">
          {activity.summary}
        </Text>
        {activity.path ? <ChevronRight size={18} color={colors["ink-faint"]} /> : null}
      </Pressable>
    </View>
  );
}

/** Removes the viewer's entries of a time range, optionally of one kind only. */
function ClearDialog({ onClose }: { onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const kinds = filterKinds(useActivityPreferences().data);
  const [range, setRange] = useState<ClearRange>("today");
  const [kind, setKind] = useState("");
  const [busy, setBusy] = useState(false);
  const clear = async () => {
    setBusy(true);
    try {
      const from = rangeStart(range);
      const answer = await asAccount(() =>
        activityClient().clearActivity({
          from: from ? timestampFromDate(from) : undefined,
          kindPrefix: kind,
          everything: !from,
        }),
      );
      if (!answer) return;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: feedKeys.activity }),
        queryClient.invalidateQueries({ queryKey: feedKeys.preferences }),
      ]);
      toast(t("activity.clear.done", { count: answer.deletedCount }));
      onClose();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <ConfirmDialog
      testID="activity-clear"
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("activity.clear.title")}
      description={t("activity.clear.body")}
      confirmLabel={t("activity.clear.confirm")}
      danger
      loading={busy}
      onConfirm={() => void clear()}
    >
      <View className="gap-3">
        <ChoiceChips
          testID="activity-clear-range"
          label={t("activity.clear.range")}
          value={range}
          onChange={setRange}
          options={CLEAR_RANGES.map((value) => ({
            value,
            label: t(`activity.clear.ranges.${value}`),
          }))}
        />
        {kinds.length > 1 && (
          <ChoiceChips
            testID="activity-clear-kind"
            label={t("activity.clear.kind")}
            value={kind}
            onChange={setKind}
            options={[
              { value: "", label: t("activity.allKinds") },
              ...kinds.map((entry) => ({ value: entry.kind, label: entry.label })),
            ]}
          />
        )}
      </View>
    </ConfirmDialog>
  );
}

/** Which kinds of the viewer's activity other people get to see; hiding a kind hides its past too. */
function PreferencesSheet({ visible, onClose }: { visible: boolean; onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const preferences = useActivityPreferences(visible);
  const [busy, setBusy] = useState(false);
  const change = async (kind: string, visibleToOthers: boolean) => {
    setBusy(true);
    queryClient.setQueryData<feed.ActivityKindPreference[]>(feedKeys.preferences, (current) =>
      current?.map((entry) => (entry.kind === kind ? { ...entry, visibleToOthers } : entry)),
    );
    try {
      const answer = await asAccount(() =>
        activityClient().setActivityKindVisibility({ kind, visibleToOthers }),
      );
      if (!answer) return;
      queryClient.setQueryData(feedKeys.preferences, answer.kinds);
      // The viewer's own log marks hidden entries.
      void queryClient.invalidateQueries({ queryKey: feedKeys.activity });
    } catch (error) {
      void queryClient.invalidateQueries({ queryKey: feedKeys.preferences });
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setBusy(false);
    }
  };
  const kinds = preferences.data ?? [];
  return (
    <Sheet visible={visible} onClose={onClose} testID="activity-preferences">
      <View className="gap-3 px-4 pb-6">
        <Text className="text-lg font-black text-ink">{t("activity.preferences.title")}</Text>
        <Text className="text-sm text-ink-soft">{t("activity.preferences.body")}</Text>
        {preferences.isPending ? (
          <Spinner />
        ) : (
          kinds.map((entry) => (
            <SwitchRow
              key={entry.kind}
              testID={`activity-kind-${entry.kind}`}
              label={entry.label}
              // Several kinds can share a name (a family and its members): the kind tells them apart.
              hint={
                [
                  kinds.some((other) => other.kind !== entry.kind && other.label === entry.label)
                    ? entry.kind
                    : "",
                  entry.entryCount > 0
                    ? t("activity.preferences.count", { count: entry.entryCount })
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ") || undefined
              }
              value={entry.visibleToOthers}
              disabled={busy}
              onChange={(next) => void change(entry.kind, next)}
            />
          ))
        )}
        <Text className="rounded-2xl bg-surface-2 px-3 py-2.5 text-sm leading-relaxed text-ink-soft">
          {t("activity.preferences.note")}
        </Text>
      </View>
    </Sheet>
  );
}
