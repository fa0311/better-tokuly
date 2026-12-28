import { FlashList } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import { type notify, toMillis } from "@tokuly/api";
import {
  type DayBucket,
  dayBucket,
  entriesOf,
  formatWhen,
  type InboxFilter,
} from "@tokuly/core/notifications";
import { NOTIFICATIONS_ANSWERS } from "@tokuly/core/notifications/answers";
import * as WebBrowser from "expo-web-browser";
import { MailCheck, Trash2, UserRound } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { UserFace } from "#/components/identity";
import { loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SwipeableRow } from "#/components/swipeable-row";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { openHref } from "#/features/navigation/tabs-under";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { usePullRefresh } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { markRead, removeNotifications, useInbox, useUnread } from "./data";
import { EntryText } from "./entry-text";
import { PushCard } from "./push-card";
import { targetOf } from "./target";

const FILTERS = {
  all: { category: "", unreadOnly: false },
  unread: { category: "", unreadOnly: true },
} satisfies Record<string, InboxFilter>;
type Tab = keyof typeof FILTERS;

type Item = { type: "section"; bucket: DayBucket } | { type: "entry"; entry: notify.Notification };

/** The entries under their day headings (today, yesterday, this week, earlier). */
function itemsOf(entries: notify.Notification[], now: number): Item[] {
  const items: Item[] = [];
  let bucket: DayBucket | null = null;
  for (const entry of entries) {
    const next = dayBucket(toMillis(entry.occurredAt), now);
    if (next !== bucket) {
      bucket = next;
      items.push({ type: "section", bucket: next });
    }
    items.push({ type: "entry", entry });
  }
  return items;
}

function Face({ entry }: { entry: notify.Notification }) {
  const { colors } = useTheme();
  if (entry.actor) return <UserFace link={false} user={entry.actor} size="md" />;
  return (
    // The face's own size (`UserFace` md), so the text column lines up with the rows that have one.
    <View
      style={{ width: 44, height: 44 }}
      className="items-center justify-center rounded-xl bg-surface-3"
    >
      {entry.actorUnnamed ? (
        <UserRound size={22} color={colors["ink-soft"]} />
      ) : (
        <Text className="text-xl">🔔</Text>
      )}
    </View>
  );
}

/** Tapping an entry: it becomes read, and its screen opens (or the web, for what the app has not yet). */
function open(queryClient: ReturnType<typeof useQueryClient>, entry: notify.Notification) {
  if (!entry.read) void markRead(queryClient, { ids: [entry.id] }).catch(() => {});
  const target = targetOf(entry.path);
  if (target?.type === "screen") openHref(target.href);
  else if (target?.type === "web") void WebBrowser.openBrowserAsync(target.url);
}

/** The inbox: what happened, grouped by day, newest first; the push switch on top. */
export function InboxScreen() {
  const { t } = useTranslation("notifications");
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("all");
  const inbox = useInbox(FILTERS[tab]);
  const unread = useUnread();
  const entries = entriesOf(inbox.data);

  const readAll = () => {
    const newest = entries[0];
    if (!newest) return;
    markRead(queryClient, { upToId: newest.id }).then(
      (count) => count > 0 && say(NOTIFICATIONS_ANSWERS, "toast.markedRead", { count }),
      (error) => toast.error(errorMessage(error, { namespace: "notifications" })),
    );
  };

  return (
    <View className="flex-1 bg-bg" testID="inbox-screen">
      <View className="flex-row items-center justify-between gap-2 px-4 pt-3 pb-2">
        <Tabs
          testID="inbox-tab"
          items={(Object.keys(FILTERS) as Tab[]).map((key) => ({
            value: key,
            label: t(`tabs.${key}`),
            badge: key === "unread" ? unread.total : undefined,
          }))}
          value={tab}
          onChange={setTab}
        />
        {unread.total > 0 && (
          <Button testID="inbox-read-all" size="sm" variant="secondary" onPress={readAll}>
            {t("actions.markAllRead")}
          </Button>
        )}
      </View>
      <TabPages values={Object.keys(FILTERS) as Tab[]} value={tab} onChange={setTab}>
        {(page) => <InboxList tab={page} />}
      </TabPages>
    </View>
  );
}

/** One tab of the inbox: its entries under their day headings, read further at the end. */
function InboxList({ tab }: { tab: Tab }) {
  const { t } = useTranslation("notifications");
  const queryClient = useQueryClient();
  const inbox = useInbox(FILTERS[tab]);
  const refresh = usePullRefresh(() => inbox.refetch());
  const entries = entriesOf(inbox.data);
  const now = Date.now();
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
        data={itemsOf(entries, now)}
        keyExtractor={(item) => (item.type === "section" ? `s:${item.bucket}` : item.entry.id)}
        getItemType={(item) => item.type}
        ListHeaderComponent={
          <View className="px-4 pb-2">
            <PushCard compact />
          </View>
        }
        renderItem={({ item }) =>
          item.type === "section" ? (
            <Text className="px-5 pt-4 pb-1 text-xs font-black tracking-wider text-ink-soft">
              {t(`sections.${item.bucket}`)}
            </Text>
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
        onPress={() => open(queryClient, entry)}
        onLongPress={onLongPress}
        className={`flex-row gap-3 border-b border-line px-4 py-3 ${
          entry.read ? "bg-surface" : "bg-brand-soft"
        }`}
      >
        <Face entry={entry} />
        <View className="min-w-0 flex-1 gap-0.5">
          <View className="flex-row items-center gap-1.5">
            {!entry.read && (
              <View
                accessibilityLabel={t("row.unread")}
                className="h-2.5 w-2.5 rounded-full bg-pink"
              />
            )}
            <Text
              numberOfLines={1}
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
            {formatWhen(i18n, toMillis(entry.occurredAt), now)}
            {entry.groupCount > 1 ? ` · ${t("row.grouped", { count: entry.groupCount - 1 })}` : ""}
          </Text>
        </View>
      </Pressable>
    </SwipeableRow>
  );
}
