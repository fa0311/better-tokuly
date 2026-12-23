import { FlashList } from "@shopify/flash-list";
import type { chat } from "@tokuly/api";
import { isGroup, type ListFilter, matchesQuery } from "@tokuly/core/chat";
import { router, useNavigation } from "expo-router";
import {
  Archive,
  ArchiveRestore,
  ArrowDownFromLine,
  ArrowUpToLine,
  PhoneCall,
  SquarePen,
} from "lucide-react-native";
import { useLayoutEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { UserRow } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { type SwipeAction, SwipeableRow } from "#/components/swipeable-row";
import { TabPages, Tabs } from "#/components/tabs";
import { useFriends } from "#/features/friends/data";
import { PostsPill } from "#/features/media/posts-pill";
import { FreeRow } from "#/features/plans/free/strip";
import { useMe } from "#/features/session/store";
import { StoryTray } from "#/features/stories/tray";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { useConversationActions } from "./actions";
import { type ConversationDialog, ConversationDialogs } from "./conversation-dialogs";
import { useConversationMenu } from "./conversation-menu";
import { ConversationRow } from "./conversation-row";
import { useConversationList, useUnread } from "./data";
import { Heading } from "./heading";
import { useOpenDirect } from "./open-direct";
import { titleOf } from "./text";

const FILTERS: ListFilter[] = ["inbox", "requests", "archived"];

/**
 * The conversations: the inbox, message requests and the archive, newest (and pinned) first, under
 * a search over them and the person's friends.
 */
export function ChatListScreen() {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const [filter, setFilter] = useState<ListFilter>("inbox");
  const [query, setQuery] = useState("");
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
            icon={<PhoneCall size={22} color={colors.ink} />}
            onPress={() => router.push("/chat/calls")}
          />
          <IconButton
            testID="chat-new"
            label={t("new.title")}
            icon={<SquarePen size={22} color={colors.ink} />}
            onPress={() => router.push("/new-chat")}
          />
        </View>
      ),
    });
  }, [navigation, t, colors.ink]);
  return (
    <View className="flex-1 bg-bg" testID="chat-list-screen">
      <View className="gap-3 px-4 pt-3 pb-2">
        <View className="flex-row">
          <SearchField
            testID="chat-search"
            value={query}
            onChange={setQuery}
            placeholder={t("list.search")}
          />
        </View>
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
            <ConversationList filter={page} query={query.trim()} />
            {page === "inbox" && <PostsPill kind="story" />}
          </View>
        )}
      </TabPages>
    </View>
  );
}

function ConversationList({ filter, query }: { filter: ListFilter; query: string }) {
  const { t } = useTranslation("chat");
  const myId = useMe()?.user?.id ?? "";
  const list = useConversationList(filter);
  const refresh = usePullRefresh(() => list.refetch());
  const held = list.data?.pages.flatMap((page) => page.conversations) ?? [];
  const conversations = query ? held.filter((each) => matchesQuery(each, myId, query)) : held;

  const actions = useConversationActions();

  // A long press: the web's row menu, and its questions.
  const [menuFor, setMenuFor] = useState<chat.Conversation | null>(null);
  const [dialog, setDialog] = useState<ConversationDialog>(null);
  const menu = useConversationMenu(menuFor, setDialog, { inList: true });

  // The swipes: pin to the right, archive to the left, as the menu's own entries.
  const pinAction = (conversation: chat.Conversation): SwipeAction => {
    const pinned = conversation.viewer?.pinned ?? false;
    return {
      key: "pin",
      label: pinned ? t("menu.unpin") : t("menu.pin"),
      icon: pinned ? (
        <ArrowDownFromLine size={20} color="white" />
      ) : (
        <ArrowUpToLine size={20} color="white" />
      ),
      onPress: () => void actions.setPinned(conversation, !pinned),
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
      onPress: () => void actions.setArchived(conversation, !archived),
    };
  };

  if (notRead(list)) return <NotRead query={list} />;
  return (
    <>
      <ActionSheet
        visible={menuFor !== null}
        title={menuFor ? titleOf(menuFor, myId) : undefined}
        actions={menu}
        onClose={() => setMenuFor(null)}
      />
      <ConversationDialogs dialog={dialog} myId={myId} onClose={() => setDialog(null)} />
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
        keyboardShouldPersistTaps="handled"
        // They scroll away with the list, and make room for what a search finds.
        ListHeaderComponent={
          filter === "inbox" && !query ? (
            <View>
              <StoryTray />
              <FreeRow />
            </View>
          ) : null
        }
        ListFooterComponent={
          query ? (
            <FriendMatches
              query={query}
              shown={conversations.flatMap((each) =>
                isGroup(each) ? [] : each.members.map((member) => member.id),
              )}
              empty={conversations.length === 0}
            />
          ) : (
            <LoadMore query={list} />
          )
        }
        ListEmptyComponent={
          query ? null : (
            <EmptyState
              emoji={filter === "inbox" ? "💬" : filter === "requests" ? "📮" : "🗃️"}
              title={t(`list.empty.${filter}.title`)}
              body={t(`list.empty.${filter}.body`)}
              action={
                filter === "inbox" ? (
                  <Button testID="chat-start" onPress={() => router.push("/new-chat")}>
                    {t("new.start")}
                  </Button>
                ) : undefined
              }
            />
          )
        }
      />
    </>
  );
}

/** While searching: friends who match and are not in the results already, one tap from a chat. */
function FriendMatches({
  query,
  shown,
  empty,
}: {
  query: string;
  /** The people of the conversations found. */
  shown: string[];
  /** No conversation was found. */
  empty: boolean;
}) {
  const { t } = useTranslation("chat");
  const friends = useFriends(query.replace(/^@/, ""));
  const direct = useOpenDirect((id) => router.push({ pathname: "/chat/[id]", params: { id } }));
  const matches = (friends.data?.friends ?? []).filter(
    (friend) => friend.user && !shown.includes(friend.user.id),
  );
  if (notRead(friends)) return empty ? <NotRead query={friends} namespace="friends" /> : null;
  if (matches.length === 0)
    return empty ? (
      <EmptyState
        emoji="🔍"
        title={t("list.empty.search.title")}
        body={t("list.empty.search.body")}
      />
    ) : null;
  return (
    <View testID="chat-search-friends">
      <Heading>{t("list.friends")}</Heading>
      {matches.map(({ user, online, nickname }) => (
        <UserRow
          key={user?.id}
          testID={`friend-${user?.handle}`}
          user={user}
          online={online}
          detail={nickname || undefined}
          disabled={direct.opening}
          onPress={() => user && direct.open(user.id)}
        />
      ))}
    </View>
  );
}
