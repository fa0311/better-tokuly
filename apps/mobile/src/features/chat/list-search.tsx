import { useInfiniteQuery } from "@tanstack/react-query";
import type { chat, common } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import {
  canSearchAll,
  conversationHits,
  hasMoreHits,
  hitCount,
  isGroup,
  peerOf,
  personId,
  searchAllQuery,
  viewerIdIn,
} from "@tokuly/core/chat";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Heading } from "#/components/block";
import { UserName, UserRow } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, ListSkeleton, NotRead } from "#/components/page";
import { useFriends } from "#/features/friends/data";
import { useTheme } from "#/lib/theme";
import { ConversationAvatar } from "./conversation-row";
import { messageClient } from "./data";
import { useOpenAtMessage } from "./jump";
import { MessageResult } from "./message-result";
import { useGoToChat } from "./open-beside";
import { useOpenDirect } from "./open-direct";
import { useTitleOf } from "./text";

/**
 * What the chat list's search finds beyond the conversations it holds, as rows under them in the
 * same list, as the web's `list-search.tsx`: friends who are not in the results already, then the
 * messages of every conversation. The messages come last and wait for the friends: until those are
 * there one placeholder stands for both, so that no answer pushes another away.
 */
export type SearchItem =
  | { type: "heading"; of: "friends" | "messages" }
  | { type: "friend"; user: common.UserSummary; online: boolean; nickname: string }
  | { type: "hits"; hits: chat.ConversationHits; conversation: chat.Conversation }
  | { type: "hit"; message: chat.Message; conversation: chat.Conversation }
  | { type: "all"; conversationId: string };

export function searchItemKey(item: SearchItem): string {
  switch (item.type) {
    case "heading":
      return `heading-${item.of}`;
    case "friend":
      return `friend-${item.user.id}`;
    case "hits":
      return `hits-${item.conversation.id}`;
    case "hit":
      return `hit-${item.message.id}`;
    case "all":
      return `all-${item.conversationId}`;
  }
}

/** `query` is what was typed, trimmed; `shown` the conversations found among those held. */
export function useListSearch(query: string, shown: chat.Conversation[]) {
  const friends = useFriends(query.replace(/^@/, ""));
  // The request follows the typing a moment later.
  const [asked] = useDebounce(query, 300);
  const messages = useInfiniteQuery(searchAllQuery(messageClient, asked));
  const searchable = canSearchAll(query);
  const reading = friends.isPending || (searchable && (asked !== query || messages.isPending));

  const items: SearchItem[] = [];
  if (query) {
    const people = new Set(
      shown.flatMap((each) =>
        isGroup(each) ? [] : each.members.flatMap((member) => personId(member) ?? []),
      ),
    );
    const matches = (friends.data?.friends ?? []).flatMap(({ user, reach, online, nickname }) =>
      user && !people.has(user.id) && messageTo(user, reach, "app")
        ? [{ type: "friend" as const, user, online, nickname }]
        : [],
    );
    if (matches.length > 0) items.push({ type: "heading", of: "friends" }, ...matches);
    const found = searchable && !reading ? conversationHits(messages.data?.pages) : [];
    if (found.length > 0) items.push({ type: "heading", of: "messages" });
    for (const hits of found) {
      const { conversation } = hits;
      items.push({ type: "hits", hits, conversation });
      for (const message of hits.messages) items.push({ type: "hit", message, conversation });
      if (hasMoreHits(hits)) items.push({ type: "all", conversationId: conversation.id });
    }
  }
  return { items, friends, messages, searchable, reading };
}

/** One row of what was found. */
export function SearchItemRow({
  item,
  query,
  myId,
}: {
  item: SearchItem;
  query: string;
  myId: string;
}) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const open = useOpenAtMessage();
  const direct = useOpenDirect(useGoToChat());
  switch (item.type) {
    case "heading":
      return (
        <View className="px-5 pt-3 pb-1.5">
          <Heading level={4}>{t(`list.${item.of}`)}</Heading>
        </View>
      );
    case "friend":
      return (
        <UserRow
          testID={`friend-${item.user.handle}`}
          user={item.user}
          outlined
          online={item.online}
          nickname={item.nickname}
          disabled={direct.opening}
          onPress={() => direct.open(item.user.id)}
        />
      );
    case "hits":
      return (
        <View
          testID={`hits-${titleOf(item.conversation, myId)}`}
          className="flex-row items-center gap-2 px-4 pt-3 pb-1.5"
        >
          <ConversationAvatar conversation={item.conversation} myId={myId} size="sm" />
          <View className="min-w-0 flex-1 flex-row">
            {isGroup(item.conversation) ? (
              <Text numberOfLines={1} className="shrink font-black text-ink">
                {titleOf(item.conversation, myId)}
              </Text>
            ) : (
              <UserName link={false} user={peerOf(item.conversation, myId)} />
            )}
          </View>
          <Text className="text-xs font-bold text-ink-faint">
            {t("list.hits", { shown: hitCount(item.hits) })}
          </Text>
        </View>
      );
    case "hit":
      return (
        <MessageResult
          message={item.message}
          conversation={item.conversation}
          myId={viewerIdIn(item.conversation, myId)}
          onOpen={() => void open(item.message.conversationId, item.message.id)}
        />
      );
    case "all":
      return (
        <Pressable
          testID={`all-hits-${item.conversationId}`}
          accessibilityRole="button"
          onPress={() =>
            router.push({
              pathname: "/chat/[id]/search",
              params: { id: item.conversationId, find: query },
            })
          }
          className="min-h-11 flex-row items-center gap-1 border-b border-line bg-surface px-4 active:bg-surface-2"
        >
          <Text className="text-sm font-bold text-brand">{t("list.allHits")}</Text>
          <ChevronRight size={16} color={colors.brand} />
        </Pressable>
      );
  }
}

/** Under the rows: that the friends could not be read, and what became of the messages. */
export function ListSearchFooter(props: {
  search: ReturnType<typeof useListSearch>;
  empty: boolean;
}) {
  const { friends } = props.search;
  return (
    <>
      {friends.isLoadingError && <NotRead query={friends} compact />}
      <MessagesFooter {...props} />
    </>
  );
}

/** What of the messages is on its way or cannot be asked for, or that nothing was found. */
function MessagesFooter({
  search,
  empty,
}: {
  search: ReturnType<typeof useListSearch>;
  empty: boolean;
}) {
  const { t } = useTranslation("chat");
  const { friends, messages } = search;
  if (friends.isPending) return <ListSkeleton rows={3} testID="chat-search-reading" />;
  if (search.reading)
    return (
      <>
        <View className="px-5 pt-3 pb-1.5">
          <Heading level={4}>{t("list.messages")}</Heading>
        </View>
        <ListSkeleton rows={3} testID="chat-search-reading" />
      </>
    );
  if (!search.searchable)
    return <Text className="px-5 pt-4 text-sm text-ink-faint">{t("list.messagesTooShort")}</Text>;
  if (messages.isLoadingError)
    return (
      <View className="px-4">
        <NotRead query={messages} loading={null} namespace="chat" />
      </View>
    );
  if (empty && !friends.isLoadingError)
    return (
      <EmptyState
        emoji="🔍"
        title={t("list.empty.search.title")}
        body={t("list.empty.search.body")}
      />
    );
  return <LoadMore query={messages} />;
}
