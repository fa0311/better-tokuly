import { FlashList } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { storeCreated } from "@tokuly/core/chat";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { ConversationAvatar } from "./conversation-row";
import { messageClient, useConversationList } from "./data";
import { titleOf } from "./text";

/** One share reaches at most this many conversations (as on the web). */
const MAX_TARGETS = 10;

/**
 * `/share-chat?url=&title=`: sending a link to conversations the person
 * picks, with a word of their own if they like. The message is the link;
 * the conversation draws it as the card of the thing.
 */
export function ShareToChatScreen({ url, title }: { url: string; title?: string }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  const list = useConversationList("inbox");
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);

  const toggle = (id: string) =>
    setPicked((held) =>
      held.includes(id)
        ? held.filter((other) => other !== id)
        : held.length < MAX_TARGETS
          ? [...held, id]
          : held,
    );

  const send = async () => {
    setSending(true);
    const text = note.trim() ? `${note.trim()}\n${url}` : url;
    const results = await asAccount(() =>
      Promise.allSettled(
        picked.map(async (conversationId) => {
          const { message } = await messageClient().sendMessage({
            conversationId,
            clientId: randomUUID(),
            text,
          });
          if (message) storeCreated(queryClient, message);
        }),
      ),
    );
    setSending(false);
    if (!results) return;
    const failed = results.find((result) => result.status === "rejected");
    if (failed) toast.error(errorMessage(failed.reason, { namespace: "chat" }));
    const sent = results.filter((result) => result.status === "fulfilled").length;
    if (sent === 0) return;
    toast.success(t("share.done", { count: sent }));
    router.back();
  };

  if (list.isPending) return <Spinner />;
  if (list.isLoadingError)
    return <LoadFailed error={list.error} namespace="chat" retry={() => void list.refetch()} />;
  const conversations = list.data.pages.flatMap((page) => page.conversations);
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="share-chat-screen">
      <KeyboardAvoidingView className="flex-1">
        {title ? (
          <Text numberOfLines={1} className="px-4 pt-3 text-sm font-bold text-ink-soft">
            {title}
          </Text>
        ) : null}
        <FlashList
          data={conversations}
          keyExtractor={(conversation: chat.Conversation) => conversation.id}
          extraData={picked}
          renderItem={({ item }) => {
            const selected = picked.includes(item.id);
            const name = titleOf(item, myId);
            return (
              <Pressable
                testID={`share-to-${name}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                onPress={() => toggle(item.id)}
                className="flex-row items-center gap-3 border-b border-line bg-surface px-4 py-3 active:bg-surface-2"
              >
                <ConversationAvatar conversation={item} myId={myId} />
                <Text numberOfLines={1} className="flex-1 font-black text-ink">
                  {name}
                </Text>
                <View
                  className={`h-7 w-7 items-center justify-center rounded-full border-2 ${
                    selected ? "border-brand bg-brand" : "border-line"
                  }`}
                >
                  {selected && <Check size={16} color={colors["on-brand"]} />}
                </View>
              </Pressable>
            );
          }}
          onEndReached={() => loadMore(list)}
          ListFooterComponent={<LoadMore query={list} />}
          ListEmptyComponent={<EmptyState emoji="💬" title={t("share.empty")} />}
        />
        {picked.length > 0 && (
          <View className="gap-2 border-t border-line bg-surface px-4 py-3">
            <TextInput
              testID="share-note"
              accessibilityLabel={t("share.note")}
              placeholder={t("share.note")}
              placeholderTextColor={colors["ink-faint"]}
              value={note}
              onChangeText={setNote}
              className="h-11 rounded-full bg-surface-2 px-4 py-0 text-ink"
            />
            <Button testID="share-send" block loading={sending} onPress={() => void send()}>
              {t("share.send", { count: picked.length })}
            </Button>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
