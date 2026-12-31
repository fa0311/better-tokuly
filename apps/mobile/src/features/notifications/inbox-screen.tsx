import { useQueryClient } from "@tanstack/react-query";
import { type notify, toMillis } from "@tokuly/api";
import { refusedBy } from "@tokuly/core/actions";
import { showsAtOnce } from "@tokuly/core/arrivals";
import { ageOrDay } from "@tokuly/core/format";
import {
  type DayBucket,
  daysOf,
  entriesOf,
  entryArrivals,
  type InboxFilter,
} from "@tokuly/core/notifications";
import { NOTIFICATIONS_ANSWERS } from "@tokuly/core/notifications/answers";
import { Ellipsis, Inbox, MailCheck, MailOpen, Trash2 } from "lucide-react-native";
import { useEffect, useEffectEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { ARRIVED_LINE, ArrivedPill, useArrivals } from "#/components/arrivals";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { FlashList, useListScroller } from "#/components/list";
import { loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SwipeableRow } from "#/components/swipeable-row";
import { TabPages, Tabs, useIsCurrentPage } from "#/components/tabs";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { usePullRefresh } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { CategoryIcon } from "./category";
import { clearNotifications, markRead, removeNotifications, useInbox, useUnread } from "./data";
import { EntryFace } from "./entry-face";
import { EntryText } from "./entry-text";
import { openEntry } from "./open-entry";
import { usePreferences } from "./preferences";
import { PushCard } from "./push-card";

/** Everything, what is unread, or one category (`c:<id>`), as the web's tabs. */
type Tab = "all" | "unread" | `c:${string}`;

const filterOf = (tab: Tab): InboxFilter => ({
  category: tab.startsWith("c:") ? tab.slice(2) : "",
  unreadOnly: tab === "unread",
});

type Item = { type: "section"; bucket: DayBucket } | { type: "entry"; entry: notify.Notification };

/**
 * The inbox: what happened, grouped by day, newest first, all of it or a category's; the push
 * switch on top. Its menu clears what the tab holds.
 */
export function InboxScreen() {
  const { t } = useTranslation("notifications");
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("all");
  const [menu, setMenu] = useState(false);
  const { colors } = useTheme();
  const { category } = filterOf(tab);
  const inbox = useInbox(filterOf(tab));
  const unread = useUnread();
  const entries = entriesOf(inbox.data);
  const categories = usePreferences().data?.categories ?? [];
  const tabs: Tab[] = [
    "all",
    "unread",
    ...categories.map((entry) => `c:${entry.category}` as const),
  ];
  const labelOf = (id: string) => categories.find((entry) => entry.category === id)?.label ?? "";
  const unreadHere = category ? (unread.byCategory[category] ?? 0) : unread.total;
  const failed = (error: unknown) =>
    toast.error(errorMessage(error, { namespace: "notifications" }));

  const readAll = () => {
    const newest = entries[0];
    if (!newest) return;
    markRead(queryClient, { upToId: newest.id, category }).then(
      (count) => count > 0 && say(NOTIFICATIONS_ANSWERS, "toast.markedRead", { count }),
      failed,
    );
  };
  const clear = (readOnly: boolean) =>
    void confirm({
      title: t(readOnly ? "clear.readTitle" : "clear.allTitle"),
      description: [
        t(readOnly ? "clear.readBody" : "clear.allBody"),
        category && t("clear.onlyCategory", { category: labelOf(category) }),
      ]
        .filter(Boolean)
        .join(" "),
      confirmLabel: t("clear.confirm"),
      danger: true,
      send: () =>
        clearNotifications(queryClient, { category, readOnly })
          .then((count) =>
            say(NOTIFICATIONS_ANSWERS, count > 0 ? "toast.cleared" : "toast.nothingToClear", {
              count,
            }),
          )
          .catch(refusedBy(failed)),
    });

  return (
    <View className="flex-1 bg-bg" testID="inbox-screen">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="inbox-tab"
          items={tabs.map((key) => {
            const id = filterOf(key).category;
            return {
              value: key,
              icon:
                key === "all" ? (
                  <Inbox size={16} color={colors["ink-soft"]} />
                ) : key === "unread" ? (
                  <MailOpen size={16} color={colors["ink-soft"]} />
                ) : (
                  <CategoryIcon category={id} size="tab" />
                ),
              label: key === "all" || key === "unread" ? t(`tabs.${key}`) : labelOf(id),
              badge:
                key === "unread" ? unread.total : id ? (unread.byCategory[id] ?? 0) : undefined,
            };
          })}
          value={tab}
          onChange={setTab}
        />
      </View>
      <View className="flex-row items-center justify-end gap-2 px-4 pb-1">
        {unreadHere > 0 && (
          <Button testID="inbox-read-all" size="sm" variant="secondary" onPress={readAll}>
            {t("actions.markAllRead")}
          </Button>
        )}
        <IconButton
          testID="inbox-more"
          label={t("actions.more")}
          icon={<Ellipsis size={20} color={colors.ink} />}
          onPress={() => setMenu(true)}
        />
      </View>
      <TabPages values={tabs} value={tab} onChange={setTab}>
        {(page) => <InboxList tab={page} category={labelOf(filterOf(page).category)} />}
      </TabPages>
      <ActionSheet
        visible={menu}
        title={t("title")}
        onClose={() => setMenu(false)}
        actions={[
          {
            key: "clear-read",
            label: t("actions.clearRead"),
            icon: <MailCheck size={20} color={colors.ink} />,
            onPress: () => clear(true),
          },
          {
            key: "clear-all",
            label: t("actions.clearAll"),
            icon: <Trash2 size={20} color={colors.danger} />,
            destructive: true,
            onPress: () => clear(false),
          },
        ]}
      />
    </View>
  );
}

/** One tab of the inbox: its entries under their day headings, read further at the end. */
function InboxList({ tab, category }: { tab: Tab; category: string }) {
  const { t } = useTranslation("notifications");
  const queryClient = useQueryClient();
  const inbox = useInbox(filterOf(tab));
  const entries = entriesOf(inbox.data);
  // A tab beside the one that is seen shows everything: nothing of it is on screen.
  const seen = useIsCurrentPage();
  const live = useArrivals(entries, String(seen));
  const hears = useEffectEvent(({ id }: notify.Notification) => {
    if (!showsAtOnce({ own: false, empty: entries.length === 0, below: !seen })) live.waits(id);
  });
  useEffect(() => entryArrivals.hear((entry) => hears(entry)), []);
  const { list } = useListScroller<Item>();
  // Where the list begins, what is let in shows above the rest; further down, nothing moves.
  const [atStart, setAtStart] = useState(true);
  const refresh = usePullRefresh(() => {
    live.letIn();
    return inbox.refetch();
  });
  const now = Date.now();
  const items = daysOf(live.shown, live.waiting, now).flatMap((day): Item[] => [
    { type: "section", bucket: day.bucket },
    ...day.entries.map((entry) => ({ type: "entry" as const, entry })),
  ]);
  const failed = (error: unknown) =>
    toast.error(errorMessage(error, { namespace: "notifications" }));
  const read = (entry: notify.Notification) =>
    void markRead(queryClient, { ids: [entry.id] }).catch(failed);
  const remove = (entry: notify.Notification) =>
    void removeNotifications(queryClient, [entry.id]).catch(failed);

  // A long press: the web row's menu, holding what the swipes do.
  const [menuFor, setMenuFor] = useState<notify.Notification | null>(null);
  const menu: SheetAction[] = menuFor
    ? [
        ...(menuFor.read
          ? []
          : [{ key: "read", label: t("row.markRead"), onPress: () => read(menuFor) }]),
        {
          key: "delete",
          label: t("row.delete"),
          destructive: true,
          onPress: () => remove(menuFor),
        },
      ]
    : [];

  if (notRead(inbox)) return <NotRead query={inbox} />;
  return (
    <>
      <ActionSheet
        visible={menuFor !== null}
        title={menuFor?.title}
        actions={menu}
        onClose={() => setMenuFor(null)}
      />
      <FlashList
        ref={list}
        maintainVisibleContentPosition={{ disabled: atStart }}
        onScroll={({ nativeEvent }) => setAtStart(nativeEvent.contentOffset.y <= 0)}
        data={items}
        keyExtractor={(item) => (item.type === "section" ? `s:${item.bucket}` : item.entry.id)}
        getItemType={(item) => item.type}
        ListHeaderComponent={
          <View className="px-4 pb-2">
            <PushCard compact />
          </View>
        }
        // The first day's line follows how many arrived.
        extraData={live.arrived}
        renderItem={({ item, index }) =>
          item.type === "section" ? (
            // The line of the first day has the height of what arrived: a notice is pressed anywhere on it.
            <View
              className={`flex-row items-center justify-between gap-2 px-5 ${index === 0 ? "" : "pt-4 pb-1"}`}
              style={index === 0 && { height: ARRIVED_LINE }}
            >
              <Text className="text-xs font-black tracking-wider text-ink-soft">
                {t(`sections.${item.bucket}`)}
              </Text>
              {index === 0 && live.arrived > 0 && (
                <ArrivedPill
                  testID="inbox-arrived"
                  label={t("arrived", { count: live.arrived })}
                  inLine
                  onShow={() => {
                    setAtStart(true);
                    live.letIn();
                    list.current?.scrollToOffset({ offset: 0, animated: false });
                  }}
                />
              )}
            </View>
          ) : (
            <EntryRow
              entry={item.entry}
              now={now}
              onLongPress={() => setMenuFor(item.entry)}
              onRead={() => read(item.entry)}
              onDelete={() => remove(item.entry)}
            />
          )
        }
        onEndReached={() => loadMore(inbox)}
        onRefresh={refresh.onRefresh}
        refreshing={refresh.refreshing}
        ListEmptyComponent={
          tab === "unread" ? (
            <EmptyState emoji="✨" title={t("empty.unreadTitle")} body={t("empty.unreadBody")} />
          ) : tab !== "all" ? (
            <EmptyState
              emoji="📭"
              title={t("empty.categoryTitle", { category })}
              body={t("empty.categoryBody")}
            />
          ) : (
            <Nothing of="notifications" />
          )
        }
      />
    </>
  );
}

/**
 * One entry: tapped, it opens; swiped right, it is read; swiped left, it is deleted (both also in
 * the long-press menu).
 */
function EntryRow({
  entry,
  now,
  onLongPress,
  onRead,
  onDelete,
}: {
  entry: notify.Notification;
  now: number;
  onLongPress(): void;
  onRead(): void;
  onDelete(): void;
}) {
  const { t } = useTranslation("notifications");
  const queryClient = useQueryClient();
  return (
    <SwipeableRow
      testID={`inbox-swipe-${entry.id}`}
      left={
        entry.read
          ? undefined
          : {
              key: "read",
              label: t("row.markRead"),
              icon: <MailCheck size={20} color="white" />,
              onPress: onRead,
            }
      }
      right={{
        key: "delete",
        label: t("row.delete"),
        tone: "danger",
        icon: <Trash2 size={20} color="white" />,
        onPress: onDelete,
      }}
    >
      <Pressable
        testID={`inbox-entry-${entry.id}`}
        accessibilityRole="button"
        onPress={() => openEntry(queryClient, entry)}
        onLongPress={onLongPress}
        className={`flex-row gap-3 border-b border-line px-4 py-3 ${
          entry.read ? "bg-surface" : "bg-brand-soft"
        }`}
      >
        <EntryFace entry={entry} />
        <View className="min-w-0 flex-1 gap-0.5">
          <View className="flex-row items-start gap-1.5">
            {!entry.read && (
              <View
                accessibilityLabel={t("row.unread")}
                className="mt-1.5 h-2.5 w-2.5 rounded-full bg-pink"
              />
            )}
            <Text
              numberOfLines={2}
              className={`shrink text-ink ${entry.read ? "font-bold" : "font-black"}`}
            >
              <EntryText entry={entry} text={entry.title} size={16} />
            </Text>
          </View>
          {entry.body ? (
            <Text numberOfLines={2} className="text-sm text-ink-soft">
              <EntryText entry={entry} text={entry.body} size={14} />
            </Text>
          ) : null}
          <Text className="text-xs font-bold text-ink-faint">
            {ageOrDay(i18n, toMillis(entry.occurredAt), now)}
            {entry.groupCount > 1 ? ` · ${t("row.grouped", { count: entry.groupCount - 1 })}` : ""}
          </Text>
        </View>
      </Pressable>
    </SwipeableRow>
  );
}
