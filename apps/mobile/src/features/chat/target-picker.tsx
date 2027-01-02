import { useQueryClient } from "@tanstack/react-query";
import { chat, type common } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { canWrite, isGroup, isSecret, matchesQuery, peerOf, whoIn } from "@tokuly/core/chat";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { UserRow } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { SearchField } from "#/components/search-field";
import { useFriends } from "#/features/friends/data";
import type { Account } from "#/features/session/account";
import { useMe } from "#/features/session/store";
import { ConversationAvatar } from "./conversation-row";
import { useConversationList } from "./data";
import { useTitleOf } from "./text";

/** Somewhere a message can be sent: a conversation, or a friend there is no conversation with yet. */
export interface Target {
  key: string;
  conversation?: chat.Conversation;
  friend?: common.UserSummary;
}

/**
 * Picks where to send something: the viewer's conversations they may write in, then the friends
 * they have not talked to yet, with one search over both (the web's `TargetPicker`). It fills the
 * height it is given.
 * A secret talk is not among them: what is sent from here goes through the server in the clear.
 */
export function TargetPicker({
  selected,
  onChange,
  limit,
  testID,
}: {
  selected: Target[];
  onChange(selected: Target[]): void;
  limit: number;
  /** `<testID>-search`, `<testID>-to-<conversation>`, `<testID>-to-friend-<handle>`. */
  testID: string;
}) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const myId = useMe()?.user?.id ?? "";
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const list = useConversationList("inbox");
  const friends = useFriends(query.trim().replace(/^@/, ""));
  const conversations = (list.data?.pages.flatMap((page) => page.conversations) ?? []).filter(
    (conversation) =>
      canWrite(conversation) &&
      !isSecret(conversation) &&
      matchesQuery(conversation, myId, query, whoIn(queryClient, conversation.id)),
  );
  const talkedTo = new Set(
    conversations.flatMap((conversation) =>
      isGroup(conversation) ? [] : [peerOf(conversation, myId)?.id],
    ),
  );
  const others = (friends.data?.friends ?? []).flatMap(({ user, reach }) =>
    user && !talkedTo.has(user.id) && messageTo(user, reach, "app") ? [user] : [],
  );
  const full = selected.length >= limit;
  const isPicked = (key: string) => selected.some((chosen) => chosen.key === key);
  const toggle = (target: Target) => {
    if (isPicked(target.key)) onChange(selected.filter((chosen) => chosen.key !== target.key));
    else if (!full) onChange([...selected, target]);
  };

  return (
    <View className="flex-1">
      <View className="px-4 pb-2">
        <SearchField
          testID={`${testID}-search`}
          value={query}
          onChange={setQuery}
          placeholder={t("share.search")}
        />
      </View>
      {notRead(list) ? (
        <NotRead query={list} namespace="chat" />
      ) : conversations.length + others.length === 0 && notRead(friends) ? (
        <NotRead query={friends} />
      ) : conversations.length + others.length === 0 ? (
        <EmptyState emoji="🫥" title={t("share.empty")} />
      ) : (
        <ScrollView
          className="flex-1"
          onScroll={({ nativeEvent }) => {
            const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
            // More conversations are read as the list ends; a search looks through what is read.
            if (contentOffset.y + layoutMeasurement.height > contentSize.height - 200)
              loadMore(list);
          }}
          scrollEventThrottle={100}
        >
          {conversations.map((conversation) => {
            const chosen = isPicked(conversation.id);
            return (
              <Pressable
                key={conversation.id}
                testID={`${testID}-to-${conversation.id}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: chosen, disabled: !chosen && full }}
                disabled={!chosen && full}
                onPress={() => toggle({ key: conversation.id, conversation })}
                className={`flex-row items-center gap-3 px-5 py-2 ${
                  !chosen && full ? "opacity-50" : ""
                }`}
              >
                <ConversationAvatar conversation={conversation} myId={myId} />
                <Text numberOfLines={1} className="flex-1 text-base font-bold text-ink">
                  {titleOf(conversation, myId)}
                </Text>
                <Mark chosen={chosen} />
              </Pressable>
            );
          })}
          {others.length > 0 && (
            <View className="px-5 pt-3 pb-1.5">
              <Heading level={4}>{t("share.friends")}</Heading>
            </View>
          )}
          {others.map((friend) => {
            const key = `user:${friend.id}`;
            const chosen = isPicked(key);
            return (
              <UserRow
                key={key}
                testID={`${testID}-to-friend-${friend.handle}`}
                user={friend}
                outlined
                choice="checkbox"
                selected={chosen}
                disabled={!chosen && full}
                onPress={() => toggle({ key, friend })}
              >
                <Mark chosen={chosen} />
              </UserRow>
            );
          })}
          {friends.isLoadingError && <NotRead query={friends} compact />}
          {!query && <LoadMore query={list} />}
        </ScrollView>
      )}
    </View>
  );
}

function Mark({ chosen }: { chosen: boolean }) {
  return (
    <View
      className={`size-6 items-center justify-center rounded-full border-2 ${
        chosen ? "border-ink bg-lime" : "border-ink-faint"
      }`}
    >
      {chosen && <Check size={16} strokeWidth={3} color="#17122b" />}
    </View>
  );
}

/**
 * The conversations behind the chosen targets, as the account that picked them; those with friends
 * nobody had written to yet are `opened` now, for the caller to put into its lists.
 */
export async function openTargets(
  account: Account,
  targets: Target[],
): Promise<{ conversationIds: string[]; opened: chat.Conversation[] }> {
  const conversationIds: string[] = [];
  const opened: chat.Conversation[] = [];
  for (const target of targets) {
    if (target.conversation) conversationIds.push(target.conversation.id);
    else if (target.friend) {
      const { conversation } = await account.api
        .service(chat.ConversationService)
        .openDirect({ userId: target.friend.id });
      if (!conversation) continue;
      opened.push(conversation);
      conversationIds.push(conversation.id);
    }
  }
  return { conversationIds, opened };
}
