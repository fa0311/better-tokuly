import { FlashList } from "@shopify/flash-list";
import { common, feed, toMillis } from "@tokuly/api";
import { ageOrDay } from "@tokuly/core/format";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { UserRow } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { ListSkeleton, NotRead, notRead, Skeleton } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { ReportsList } from "#/features/engagement/reports-list";
import { openPath } from "#/features/history/open";
import i18n from "#/lib/i18n";
import { useTheme } from "#/lib/theme";
import { useNote } from "../data";
import { NoteCard } from "../note-card";
import { useFriendsActivity } from "./data";
import { ActivityThumb } from "./row";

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
  return (
    <FlashList
      testID="activity-friends"
      data={query.data?.pages.flatMap((page) => page.cards) ?? []}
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
  if (notRead(note))
    return (
      <NotRead query={note} compact loading={<Skeleton className="h-28 w-full rounded-card" />} />
    );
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
        detail={`${ageOrDay(i18n, toMillis(activity.occurredAt))} · ${activity.kindLabel}`}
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
