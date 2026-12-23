import { FlashList } from "@shopify/flash-list";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type chat, errorReason, social } from "@tokuly/api";
import { chatKeys } from "@tokuly/core/chat";
import { GROUP_NAME_MAX, groupNameRule } from "@tokuly/core/chat/rules";
import { friendQueries } from "@tokuly/core/friends";
import { router } from "expo-router";
import { Check } from "lucide-react-native";
import { type ComponentRef, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as v from "valibot";
import { Button } from "#/components/button";
import { nameOf, UserRow } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage, reasonText } from "#/lib/errors";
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
 * conversation with them, more make a group, which needs a name: started without one, the field
 * says so and takes the keyboard.
 */
export function NewChatScreen() {
  const { t } = useTranslation("chat");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<social.Friend[]>([]);
  const [name, setName] = useState("");
  const [problem, setProblem] = useState<string>();
  const nameField = useRef<ComponentRef<typeof TextInput>>(null);
  const [busy, setBusy] = useState(false);
  const friends = useQuery(friendQueries.list(friendClient, query.trim()));
  const pickedIds = new Set(picked.map((friend) => friend.user?.id));

  const toggle = (friend: social.Friend) =>
    setPicked((held) =>
      pickedIds.has(friend.user?.id)
        ? held.filter((other) => other.user?.id !== friend.user?.id)
        : [...held, friend],
    );

  const refuseName = (reason: string) => {
    setProblem(reasonText(reason, { namespace: "chat" }));
    nameField.current?.focus();
  };

  const start = async () => {
    const group = picked.length > 1 ? v.safeParse(groupNameRule, name) : undefined;
    if (group && !group.success) return refuseName(group.issues[0].message);
    setBusy(true);
    try {
      const answer = await asAccount(
        (): Promise<{ conversation?: chat.Conversation }> =>
          group
            ? conversationClient().createGroup({
                name: group.output,
                memberIds: picked.map((friend) => friend.user!.id),
              })
            : conversationClient().openDirect({ userId: picked[0]!.user!.id }),
      );
      if (answer?.conversation) open(queryClient, answer.conversation);
    } catch (error) {
      if (errorReason(error) === "GROUP_NAME_INVALID") refuseName("GROUP_NAME_INVALID");
      else toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setBusy(false);
    }
  };

  const list = friends.data?.friends ?? [];
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="new-chat-screen">
      <KeyboardAvoidingView className="flex-1">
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
        {notRead(friends) ? (
          <NotRead query={friends} />
        ) : (
          <FlashList
            data={list}
            keyboardShouldPersistTaps="handled"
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
              <TextField
                ref={nameField}
                testID="group-name"
                label={t("group.name")}
                placeholder={t("group.namePlaceholder")}
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  setProblem(undefined);
                }}
                maxLength={GROUP_NAME_MAX}
                error={problem}
              />
            )}
            <Button testID="new-chat-start" block loading={busy} onPress={() => void start()}>
              {picked.length === 1
                ? tm("chat.startDirect", {
                    name: picked[0]!.nickname || nameOf({ user: picked[0]!.user }),
                  })
                : tm("chat.startGroup", { count: picked.length + 1 })}
            </Button>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
