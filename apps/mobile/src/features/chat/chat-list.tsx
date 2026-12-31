import { useQueries, useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import {
  type ListFilter,
  listRowsQueries,
  matchesQuery,
  REQUEST_SAID,
  type RequestStep,
  requestAsItIs,
  talksOnce,
  whoIn,
} from "@tokuly/core/chat";
import { router } from "expo-router";
import {
  Archive,
  ArchiveRestore,
  ArrowDownFromLine,
  ArrowUpToLine,
  PhoneCall,
  Sparkles,
  SquarePen,
} from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { useDecided } from "#/components/decided";
import { IconButton } from "#/components/icon-button";
import { FlashList, type FlashListRef } from "#/components/list";
import { ListRow } from "#/components/list-row";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { StandsOnTop } from "#/components/stands-on-top";
import { type SwipeAction, SwipeableRow } from "#/components/swipeable-row";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useMe } from "#/features/session/store";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { useConversationActions } from "./actions";
import { type ConversationDialog, ConversationDialogs } from "./conversation-dialogs";
import { useConversationMenu } from "./conversation-menu";
import { ConversationRow } from "./conversation-row";
import { conversationClient, useConversationList, useUnread } from "./data";
import {
  ListSearchFooter,
  type SearchItem,
  SearchItemRow,
  searchItemKey,
  useListSearch,
} from "./list-search";
import { keepPlace, placeOf, useListView } from "./list-view";
import { useLive } from "./live";
import { NowRow } from "./now-row";
import { useOutbox } from "./outbox";
import { useCalled } from "./secret/held";
import { useTitleOf } from "./text";

const FILTERS: ListFilter[] = ["inbox", "requests", "archived"];

/** The ways to start or look back: they sit in the header, so the views have the row to themselves. */
export function ChatListActions() {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center gap-1">
      <IconButton
        testID="chat-mini-apps"
        label={t("common:nav.miniApps")}
        icon={<Sparkles size={22} color={colors.ink} />}
        onPress={() => router.push("/miniapps")}
      />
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
  );
}

/**
 * The conversations: the inbox, message requests and the archive, newest (and pinned) first, under
 * a search over them, the person's friends and every message (`list-search.tsx`).
 */
export function ChatList() {
  const { t } = useTranslation("chat");
  const { filter, setFilter, query, setQuery } = useListView();
  const unread = useUnread();
  const counts: Record<ListFilter, number> = {
    inbox: unread.unreadConversations,
    requests: unread.pendingRequests,
    archived: unread.archivedUnread,
  };
  return (
    <View className="flex-1 bg-bg" testID="chat-list-screen">
      <View className="gap-3 px-4 pt-3 pb-2">
        <View>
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
          </View>
        )}
      </TabPages>
    </View>
  );
}

type Item = { type: "conversation"; conversation: chat.Conversation } | SearchItem;

function ConversationList({ filter, query }: { filter: ListFilter; query: string }) {
  const titleOf = useTitleOf();
  const called = useCalled();
  const { t } = useTranslation("chat");
  const myId = useMe()?.user?.id ?? "";
  const queryClient = useQueryClient();
  const list = useConversationList(filter);
  const refresh = usePullRefresh(() => list.refetch());
  const outgoing = useOutbox((state) => state.items);
  const held = useQueries(
    listRowsQueries(
      queryClient,
      conversationClient,
      useLive.getState(),
      filter,
      list.data?.pages.flatMap((page) => page.conversations) ?? [],
      outgoing,
    ),
  );
  const conversations = query
    ? held.filter((each) =>
        matchesQuery(called(each, myId), myId, query, whoIn(queryClient, each.id)),
      )
    : held;
  // A request that was answered or taken back stays where it was, until another list or search is looked at.
  const asked = useDecided(conversations, requestAsItIs, query);
  const search = useListSearch(query, conversations);
  const items: Item[] = [
    ...talksOnce(asked.rows).map((conversation) => ({
      type: "conversation" as const,
      conversation,
    })),
    ...search.items,
  ];

  // It opens where the same list was left (`list-view.ts`), and says where it is each time it stands still.
  const rows = useRef<FlashListRef<Item>>(null);
  const [opensAt] = useState(() => (query ? undefined : placeOf(filter)));
  const keep = () => {
    const at = rows.current;
    if (!at || query) return;
    const scrolled = at.getAbsoluteLastScrollOffset() - at.getFirstItemOffset();
    const index = at.computeVisibleIndices().startIndex;
    const top = at.getLayout(index)?.y;
    keepPlace(filter, scrolled > 0 && top !== undefined ? { index, offset: scrolled - top } : null);
  };

  const actions = useConversationActions();
  const answer = (conversation: chat.Conversation, step: RequestStep) =>
    void asked.hold(
      actions.respond(conversation, step).then((done) => {
        if (done) asked.decide(conversation, t(REQUEST_SAID[step]));
        return done;
      }),
      conversation,
    );

  // A long press: the web's row menu, and its questions.
  const [menuFor, setMenuFor] = useState<chat.Conversation | null>(null);
  const [dialog, setDialog] = useState<ConversationDialog>(null);
  const menu = useConversationMenu(menuFor, setDialog, {
    inList: true,
    onStep: (step) => menuFor && answer(menuFor, step),
  });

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

  // A request is answered, not pinned or filed away, and one that was answered here is done with.
  const still = (conversation: chat.Conversation) =>
    filter === "requests" || asked.saidOf(conversation) !== undefined;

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
        ref={rows}
        data={items}
        CellRendererComponent={ListRow}
        initialScrollIndex={opensAt && opensAt.index < items.length ? opensAt.index : undefined}
        initialScrollIndexParams={opensAt && { viewOffset: opensAt.offset }}
        onScrollEndDrag={keep}
        onMomentumScrollEnd={keep}
        keyExtractor={(item) =>
          item.type === "conversation" ? item.conversation.id : searchItemKey(item)
        }
        getItemType={(item) => item.type}
        renderItem={({ item }) =>
          item.type === "conversation" ? (
            <SwipeableRow
              testID={`chat-swipe-${item.conversation.id}`}
              left={still(item.conversation) ? undefined : pinAction(item.conversation)}
              right={still(item.conversation) ? undefined : archiveAction(item.conversation)}
            >
              <ConversationRow
                conversation={item.conversation}
                accountId={myId}
                said={asked.saidOf(item.conversation)}
                onStep={(step) => answer(item.conversation, step)}
                onLongPress={() => setMenuFor(item.conversation)}
              />
            </SwipeableRow>
          ) : (
            <SearchItemRow item={item} query={query} myId={myId} />
          )
        }
        onEndReached={() => loadMore(query ? search.messages : list)}
        onRefresh={refresh.onRefresh}
        refreshing={refresh.refreshing}
        // It scrolls away with the list, and makes room for what a search finds.
        ListHeaderComponent={
          filter === "inbox" && !query ? (
            <StandsOnTop>
              <NowRow />
            </StandsOnTop>
          ) : null
        }
        ListFooterComponent={
          query ? (
            <ListSearchFooter search={search} empty={items.length === 0} />
          ) : (
            <LoadMore query={list} />
          )
        }
        ListEmptyComponent={
          query ? null : filter === "inbox" ? (
            <Nothing of="chats" runs={{ newChat: () => router.push("/new-chat") }} />
          ) : (
            <EmptyState
              emoji={filter === "requests" ? "📮" : "🗄️"}
              title={t(`list.empty.${filter}.title`)}
              body={t(`list.empty.${filter}.body`)}
            />
          )
        }
      />
    </>
  );
}
