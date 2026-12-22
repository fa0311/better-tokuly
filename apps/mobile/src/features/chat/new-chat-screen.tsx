import { FlashList } from "@shopify/flash-list";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type chat, social } from "@tokuly/api";
import { chatKeys } from "@tokuly/core/chat";
import { friendQueries } from "@tokuly/core/friends";
import { router } from "expo-router";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { nameOf, UserRow } from "#/components/identity";
import { EmptyState, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { TalkToBotCard } from "./bot";
import { conversationClient } from "./data";

const friendClient = () => api().service(social.FriendService);

/** Opens a conversation that was just made: enough to draw at once, marked old so its extras still load. */
function open(queryClient: ReturnType<typeof useQueryClient>, conversation: chat.Conversation) {
  queryClient.setQueryData(chatKeys.conversation(conversation.id), conversation, { updatedAt: 0 });
  router.replace({ pathname: "/chat/[id]", params: { id: conversation.id } });
}

/**
 * A new chat with friends: one picked opens (or starts) the direct
 * conversation with them, more make a group.
 */
export function NewChatScreen() {
  const { t } = useTranslation("chat");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<social.Friend[]>([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const friends = useQuery(friendQueries.list(friendClient, query.trim()));
  const pickedIds = new Set(picked.map((friend) => friend.user?.id));

  const toggle = (friend: social.Friend) =>
    setPicked((held) =>
      pickedIds.has(friend.user?.id)
        ? held.filter((other) => other.user?.id !== friend.user?.id)
        : [...held, friend],
    );

  const start = async () => {
    setBusy(true);
    try {
      const answer = await asAccount(
        (): Promise<{ conversation?: chat.Conversation }> =>
          picked.length === 1
            ? conversationClient().openDirect({ userId: picked[0]!.user!.id })
            : conversationClient().createGroup({
                name: name.trim(),
                memberIds: picked.map((friend) => friend.user!.id),
              }),
      );
      if (answer?.conversation) open(queryClient, answer.conversation);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setBusy(false);
    }
  };

  const list = friends.data?.friends ?? [];
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="new-chat-screen">
      <Text className="px-4 pt-3 text-sm font-bold text-ink-soft">{tm("chat.newLead")}</Text>
      <TextInput
        accessibilityLabel={t("picker.search")}
        placeholder={t("picker.search")}
        placeholderTextColor={colors["ink-faint"]}
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
        className="mx-4 my-2 h-11 py-0 rounded-full bg-surface px-4 text-ink"
      />
      {!query && <TalkToBotCard />}
      {friends.isPending ? (
        <Spinner />
      ) : (
        <FlashList
          data={list}
          keyExtractor={(friend) => friend.user?.id ?? ""}
          extraData={picked}
          renderItem={({ item }) => {
            const selected = pickedIds.has(item.user?.id);
            return (
              <UserRow
                testID={`pick-${item.user?.handle}`}
                user={item.user}
                online={item.online}
                detail={item.nickname || undefined}
                choice="checkbox"
                selected={selected}
                onPress={() => toggle(item)}
              >
                <View
                  className={`h-7 w-7 items-center justify-center rounded-full border-2 ${
                    selected ? "border-brand bg-brand" : "border-line"
                  }`}
                >
                  {selected && <Check size={16} color={colors["on-brand"]} />}
                </View>
              </UserRow>
            );
          }}
          ListEmptyComponent={
            query ? (
              <EmptyState emoji="🔍" title={t("picker.noMatch")} />
            ) : (
              <EmptyState
                emoji="🫂"
                title={t("picker.noFriends")}
                body={t("picker.noFriendsBody")}
              />
            )
          }
        />
      )}
      {picked.length > 0 && (
        <View className="gap-2 border-t border-line bg-surface px-4 py-3">
          {picked.length > 1 && (
            <TextInput
              testID="group-name"
              accessibilityLabel={t("group.name")}
              placeholder={tm("chat.groupName")}
              placeholderTextColor={colors["ink-faint"]}
              value={name}
              onChangeText={setName}
              maxLength={50}
              className="h-11 py-0 rounded-full bg-surface-2 px-4 text-ink"
            />
          )}
          <Button
            testID="new-chat-start"
            block
            loading={busy}
            disabled={picked.length > 1 && !name.trim()}
            onPress={() => void start()}
          >
            {picked.length === 1
              ? tm("chat.startDirect", {
                  name: picked[0]!.nickname || nameOf({ user: picked[0]!.user }),
                })
              : tm("chat.startGroup", { count: picked.length + 1 })}
          </Button>
        </View>
      )}
    </SafeAreaView>
  );
}
