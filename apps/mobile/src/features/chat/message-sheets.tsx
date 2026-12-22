import { FlashList } from "@shopify/flash-list";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, type common, maxItems, toMillis } from "@tokuly/api";
import {
  canWrite,
  chatKeys,
  isGroup,
  matchesQuery,
  peerOf,
  putConversation,
  storeCreated,
} from "@tokuly/core/chat";
import { randomUUID } from "expo-crypto";
import { Check, CornerUpRight } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { UserRow } from "#/components/identity";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useFriends } from "#/features/friends/data";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { ConversationAvatar } from "./conversation-row";
import { messageClient, useConversationList } from "./data";
import { dateTime, titleOf } from "./text";

/** How much of the window's height a sheet with a list takes. */
const SHEET_HEIGHT = 0.6;

/**
 * The message a sheet is about, kept while the sheet slides away after
 * `message` turned `null`, so its content does not go blank on the way out.
 */
function useShown(message: chat.Message | null): chat.Message | null {
  const [shown, setShown] = useState(message);
  if (message && message !== shown) setShown(message);
  return shown;
}

/** Who reacted to a message, all together or one emoji at a time. */
export function ReactionsSheet({
  message,
  onClose,
}: {
  message: chat.Message | null;
  onClose(): void;
}) {
  const { t } = useTranslation("chat");
  const { height } = useWindowDimensions();
  const shown = useShown(message);
  const [emoji, setEmoji] = useState("");
  const messageId = shown?.id ?? "";
  // Another message's sheet starts with everyone again.
  const [filterOf, setFilterOf] = useState(messageId);
  if (filterOf !== messageId) {
    setFilterOf(messageId);
    setEmoji("");
  }
  const reactions = useInfiniteQuery({
    queryKey: chatKeys.reactions(messageId, emoji),
    queryFn: ({ pageParam }) =>
      messageClient().listReactions({ messageId, emoji, page: { cursor: pageParam, limit: 50 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    enabled: message !== null,
    staleTime: 0,
  });
  const total = shown?.reactions.reduce((sum, reaction) => sum + reaction.count, 0) ?? 0;
  const rows = reactions.data?.pages.flatMap((page) => page.reactions) ?? [];
  return (
    <Sheet visible={message !== null} onClose={onClose} testID="message-reactions-sheet">
      <View className="-mx-2" style={{ height: height * SHEET_HEIGHT }}>
        <Text className="px-5 pb-2 text-lg font-black text-ink">{t("reactions.title")}</Text>
        <View className="px-4 pb-2">
          <ChoiceChips
            testID="reactions-emoji"
            label={t("reactions.title")}
            value={emoji}
            onChange={setEmoji}
            options={[
              { value: "", label: t("reactions.all", { count: total }) },
              ...(shown?.reactions ?? []).map((reaction) => ({
                value: reaction.emoji,
                label: `${reaction.emoji} ${reaction.count}`,
              })),
            ]}
          />
        </View>
        {reactions.isPending ? (
          <Spinner />
        ) : reactions.isLoadingError ? (
          <LoadFailed
            compact
            error={reactions.error}
            namespace="chat"
            retry={() => void reactions.refetch()}
          />
        ) : (
          <FlashList
            testID="reaction-list"
            data={rows}
            keyExtractor={(row) => `${row.user?.id}:${row.emoji}`}
            onEndReached={() =>
              reactions.hasNextPage &&
              !reactions.isFetchingNextPage &&
              void reactions.fetchNextPage()
            }
            ListFooterComponent={reactions.isFetchingNextPage ? <Spinner /> : null}
            renderItem={({ item }) => (
              <UserRow user={item.user} onOpen={onClose}>
                <Text className="text-2xl">{item.emoji}</Text>
              </UserRow>
            )}
          />
        )}
      </View>
    </Sheet>
  );
}

/** Which members of a group have read a message, and how many have not yet. */
export function ReceiptsSheet({
  message,
  onClose,
}: {
  message: chat.Message | null;
  onClose(): void;
}) {
  const { t } = useTranslation("chat");
  const { height } = useWindowDimensions();
  const shown = useShown(message);
  const messageId = shown?.id ?? "";
  const receipts = useQuery({
    queryKey: chatKeys.receipts(messageId),
    queryFn: () => messageClient().listReadReceipts({ messageId }),
    enabled: message !== null,
    staleTime: 0,
  });
  return (
    <Sheet visible={message !== null} onClose={onClose} testID="message-receipts-sheet">
      <View className="-mx-2" style={{ height: height * SHEET_HEIGHT }}>
        <Text className="px-5 text-lg font-black text-ink">{t("receipts.title")}</Text>
        {receipts.data && (
          <Text testID="receipts-summary" className="px-5 pb-2 text-sm text-ink-soft">
            {t("receipts.summary", {
              read: receipts.data.receipts.length,
              unread: receipts.data.unreadMemberCount,
            })}
          </Text>
        )}
        {receipts.isPending ? (
          <Spinner />
        ) : receipts.isLoadingError ? (
          <LoadFailed
            compact
            error={receipts.error}
            namespace="chat"
            retry={() => void receipts.refetch()}
          />
        ) : receipts.data.receipts.length === 0 ? (
          <EmptyState emoji="👀" title={t("receipts.none")} />
        ) : (
          <FlashList
            testID="receipt-list"
            data={receipts.data.receipts}
            keyExtractor={(row) => row.user?.id ?? ""}
            renderItem={({ item }) => (
              <UserRow user={item.user} detail={dateTime(toMillis(item.readAt))} onOpen={onClose} />
            )}
          />
        )}
      </View>
    </Sheet>
  );
}

/** A forward reaches at most this many conversations. */
const MAX_TARGETS = maxItems(chat.ForwardMessagesRequestSchema, "conversationIds") ?? 10;

/** Somewhere a message can be sent: a conversation, or a friend there is no conversation with yet. */
interface Target {
  key: string;
  conversation?: chat.Conversation;
  friend?: common.UserSummary;
}

/**
 * 転送: copies a message into the conversations picked here: the viewer's
 * conversations they may write in, then the friends they have not talked to
 * yet, with one search over both. A conversation with such a friend is opened
 * when the message goes.
 */
export function ForwardSheet({
  message,
  onClose,
}: {
  message: chat.Message | null;
  onClose(): void;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  const open = message !== null;
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Target[]>([]);
  const [sending, setSending] = useState(false);
  const list = useConversationList("inbox", { enabled: open });
  const friends = useFriends(query.trim().replace(/^@/, ""));
  useEffect(() => {
    if (open) return;
    setPicked([]);
    setQuery("");
  }, [open]);

  const conversations = (list.data?.pages.flatMap((page) => page.conversations) ?? []).filter(
    (conversation) => canWrite(conversation) && matchesQuery(conversation, myId, query),
  );
  const talkedTo = new Set(
    conversations.flatMap((conversation) =>
      isGroup(conversation) ? [] : [peerOf(conversation, myId)?.id],
    ),
  );
  const others = (friends.data?.friends ?? []).flatMap((friend) =>
    friend.user && !talkedTo.has(friend.user.id) ? [friend.user] : [],
  );
  const targets: Target[] = [
    ...conversations.map((conversation) => ({ key: conversation.id, conversation })),
    ...others.map((friend) => ({ key: `user:${friend.id}`, friend })),
  ];
  const isPicked = (target: Target) => picked.some((chosen) => chosen.key === target.key);
  const full = picked.length >= MAX_TARGETS;
  const toggle = (target: Target) =>
    setPicked((held) =>
      held.some((chosen) => chosen.key === target.key)
        ? held.filter((chosen) => chosen.key !== target.key)
        : held.length < MAX_TARGETS
          ? [...held, target]
          : held,
    );

  const forward = async () => {
    if (!message) return;
    setSending(true);
    try {
      // As the account that picked: the conversations opened and the copies are its own, and an
      // answer that comes after another account took over is not shown to that one.
      const sent = await asAccount(async (account) => {
        const conversationIds: string[] = [];
        const opened: chat.Conversation[] = [];
        for (const target of picked) {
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
        const { messages } = await account.api.service(chat.MessageService).forwardMessages({
          messageIds: [message.id],
          conversationIds,
          clientId: randomUUID(),
        });
        return { opened, messages, count: conversationIds.length };
      });
      if (!sent) return;
      for (const conversation of sent.opened) putConversation(queryClient, conversation);
      for (const copy of sent.messages) storeCreated(queryClient, copy);
      toast.success(t("forward.done", { count: sent.count }));
      onClose();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setSending(false);
    }
  };

  const mark = (chosen: boolean) => (
    <View
      className={`size-6 items-center justify-center rounded-full border-2 ${
        chosen ? "border-ink bg-lime" : "border-line"
      }`}
    >
      {chosen && <Check size={16} strokeWidth={3} color="#17122b" />}
    </View>
  );

  return (
    <Sheet visible={open} onClose={onClose} dismissible={!sending} testID="forward-sheet">
      <View className="-mx-2" style={{ height: height * 0.75 }}>
        <Text className="px-5 text-lg font-black text-ink">{t("forward.title")}</Text>
        <Text className="px-5 pb-2 text-sm text-ink-soft">
          {t("forward.lead", { count: MAX_TARGETS })}
        </Text>
        <View className="px-4 pb-2">
          <TextField
            passing
            testID="forward-search"
            label={t("share.search")}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        {list.isPending ? (
          <Spinner />
        ) : list.isLoadingError ? (
          <LoadFailed
            compact
            error={list.error}
            namespace="chat"
            retry={() => void list.refetch()}
          />
        ) : targets.length === 0 ? (
          <EmptyState emoji="🫥" title={t("share.empty")} />
        ) : (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            className="flex-1"
            onScroll={({ nativeEvent }) => {
              const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
              const nearEnd = contentOffset.y + layoutMeasurement.height > contentSize.height - 200;
              // More conversations are read as the list ends; a search looks through what is read.
              if (nearEnd && list.hasNextPage && !list.isFetchingNextPage)
                void list.fetchNextPage();
            }}
            scrollEventThrottle={100}
          >
            {targets
              .filter((target) => target.conversation)
              .map((target) => {
                const conversation = target.conversation as chat.Conversation;
                const chosen = isPicked(target);
                return (
                  <Pressable
                    key={target.key}
                    testID={`forward-to-${conversation.id}`}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: chosen, disabled: !chosen && full }}
                    disabled={!chosen && full}
                    onPress={() => toggle(target)}
                    className={`flex-row items-center gap-3 px-5 py-2 ${
                      !chosen && full ? "opacity-50" : ""
                    }`}
                  >
                    <ConversationAvatar conversation={conversation} myId={myId} />
                    <Text numberOfLines={1} className="flex-1 text-base font-bold text-ink">
                      {titleOf(conversation, myId)}
                    </Text>
                    {mark(chosen)}
                  </Pressable>
                );
              })}
            {others.length > 0 && (
              <Text className="px-5 pt-3 pb-1 text-xs font-black text-ink-soft">
                {t("share.friends")}
              </Text>
            )}
            {targets
              .filter((target) => target.friend)
              .map((target) => {
                const chosen = isPicked(target);
                return (
                  <UserRow
                    key={target.key}
                    testID={`forward-to-friend-${target.friend?.handle}`}
                    user={target.friend}
                    choice="checkbox"
                    selected={chosen}
                    disabled={!chosen && full}
                    onPress={() => toggle(target)}
                  >
                    {mark(chosen)}
                  </UserRow>
                );
              })}
            {list.isFetchingNextPage && <Spinner />}
          </ScrollView>
        )}
        <View className="px-4 pt-2">
          <Button
            block
            testID="forward-send"
            onPress={() => void forward()}
            loading={sending}
            disabled={picked.length === 0}
            icon={<CornerUpRight size={16} color={colors["on-brand"]} />}
          >
            {t("forward.send", { count: picked.length })}
          </Button>
        </View>
      </View>
    </Sheet>
  );
}
