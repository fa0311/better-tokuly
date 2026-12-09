import { FlashList } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { isMuted, type ListFilter } from "@tokuly/core/chat";
import { router, useNavigation } from "expo-router";
import { Archive, ArchiveRestore, History, Pin, PinOff, SquarePen } from "lucide-react-native";
import { useLayoutEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { IconButton } from "#/components/icon-button";
import { loadMore } from "#/components/load-more";
import { EmptyState, Spinner } from "#/components/page";
import { type SwipeAction, SwipeableRow } from "#/components/swipeable-row";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { PostsBanner } from "#/features/media/posts-banner";
import { useMe } from "#/features/session/store";
import { StoryTray } from "#/features/stories/tray";
import { errorMessage } from "#/lib/errors";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { ConversationRow } from "./conversation-row";
import { markRead, setPreferences, useConversationList, useUnread } from "./data";
import { titleOf } from "./text";

const FILTERS: ListFilter[] = ["inbox", "requests", "archived"];

/** The conversations: the inbox, message requests and the archive, newest (and pinned) first. */
export function ChatListScreen() {
  const { t } = useTranslation("chat");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const [filter, setFilter] = useState<ListFilter>("inbox");
  const unread = useUnread();
  const counts: Record<ListFilter, number> = {
    inbox: unread.unreadConversations,
    requests: unread.pendingRequests,
    archived: unread.archivedUnread,
  };
  const navigation = useNavigation();
  // The ways to start or look back sit in the header, so the views have the row to themselves.
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View className="mr-2 flex-row items-center gap-1">
          <IconButton
            testID="chat-calls"
            label={t("calls.history")}
            icon={<History size={22} color={colors.ink} />}
            onPress={() => router.push("/chat/calls")}
          />
          <IconButton
            testID="chat-new"
            label={tm("chat.newChat")}
            icon={<SquarePen size={22} color={colors.ink} />}
            onPress={() => router.push("/new-chat")}
          />
        </View>
      ),
    });
  }, [navigation, t, tm, colors.ink]);
  return (
    <View className="flex-1 bg-bg" testID="chat-list-screen">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="chat-tab"
          items={FILTERS.map((key) => ({
            value: key,
            label: t(`list.tabs.${key}`),
            badge: counts[key],
          }))}
          value={filter}
          onChange={setFilter}
        />
      </View>
      <TabPages values={FILTERS} value={filter} onChange={setFilter}>
        {(page) => (
          <View className="flex-1">
            {page === "inbox" && (
              <>
                <StoryTray />
                <PostsBanner kind="story" />
              </>
            )}
            <ConversationList filter={page} />
          </View>
        )}
      </TabPages>
    </View>
  );
}

function ConversationList({ filter }: { filter: ListFilter }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  const list = useConversationList(filter);
  const refresh = usePullRefresh(() => list.refetch());
  const conversations = list.data?.pages.flatMap((page) => page.conversations) ?? [];

  const run = (work: Promise<unknown>) =>
    work.catch((error) => toast.error(errorMessage(error, { namespace: "chat" })));

  // A long press: what the web's row menu offers that matters on the go.
  const [menuFor, setMenuFor] = useState<chat.Conversation | null>(null);
  const viewer = menuFor?.viewer;
  const id = menuFor?.id ?? "";
  const actions: SheetAction[] = menuFor
    ? [
        ...((viewer?.unreadCount ?? 0) > 0
          ? [
              {
                key: "read",
                label: t("menu.markRead"),
                onPress: () => void run(markRead(queryClient, id)),
              },
            ]
          : []),
        {
          key: "pin",
          label: viewer?.pinned ? t("menu.unpin") : t("menu.pin"),
          onPress: () => void run(setPreferences(queryClient, id, { pinned: !viewer?.pinned })),
        },
        {
          key: "mute",
          label: isMuted(viewer) ? t("menu.unmute") : t("menu.mute"),
          onPress: () => void run(setPreferences(queryClient, id, { muted: !isMuted(viewer) })),
        },
        {
          key: "archive",
          label: viewer?.archived ? t("menu.unarchive") : t("menu.archive"),
          onPress: () => void run(setPreferences(queryClient, id, { archived: !viewer?.archived })),
        },
      ]
    : [];

  // The swipes: pin to the right, archive to the left, as the menu's own entries.
  const pinAction = (conversation: chat.Conversation): SwipeAction => {
    const pinned = conversation.viewer?.pinned ?? false;
    return {
      key: "pin",
      label: pinned ? t("menu.unpin") : t("menu.pin"),
      icon: pinned ? <PinOff size={20} color="white" /> : <Pin size={20} color="white" />,
      onPress: () => void run(setPreferences(queryClient, conversation.id, { pinned: !pinned })),
    };
  };
  const archiveAction = (conversation: chat.Conversation): SwipeAction => {
    const archived = conversation.viewer?.archived ?? false;
    return {
      key: "archive",
      label: archived ? t("menu.unarchive") : t("menu.archive"),
      tone: "ink",
      icon: archived ? (
        <ArchiveRestore size={20} color="white" />
      ) : (
        <Archive size={20} color="white" />
      ),
      onPress: () =>
        void run(setPreferences(queryClient, conversation.id, { archived: !archived })),
    };
  };

  if (list.isPending) return <Spinner />;
  return (
    <>
      <ActionSheet
        visible={menuFor !== null}
        title={menuFor ? titleOf(menuFor, myId) : undefined}
        actions={actions}
        onClose={() => setMenuFor(null)}
      />
      <FlashList
        data={conversations}
        keyExtractor={(conversation) => conversation.id}
        renderItem={({ item }) => (
          <SwipeableRow
            testID={`chat-swipe-${item.id}`}
            // A request is answered in its conversation, not pinned or filed away.
            left={filter === "requests" ? undefined : pinAction(item)}
            right={filter === "requests" ? undefined : archiveAction(item)}
          >
            <ConversationRow conversation={item} myId={myId} onLongPress={() => setMenuFor(item)} />
          </SwipeableRow>
        )}
        onEndReached={() => loadMore(list)}
        onRefresh={refresh.onRefresh}
        refreshing={refresh.refreshing}
        ListEmptyComponent={
          <EmptyState
            emoji={filter === "inbox" ? "💬" : filter === "requests" ? "📮" : "🗃️"}
            title={t(`list.empty.${filter}.title`)}
            body={t(`list.empty.${filter}.body`)}
          />
        }
      />
    </>
  );
}
