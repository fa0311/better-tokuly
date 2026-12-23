import { useQueryClient } from "@tanstack/react-query";
import { chat } from "@tokuly/api";
import { putConversation, storeCreated } from "@tokuly/core/chat";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { toast } from "#/components/toast";
import { LinkCard, LinkCardPending } from "#/features/engagement/link-card";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { openTargets, type Target, TargetPicker } from "./target-picker";

/** One share reaches at most this many conversations (as on the web). */
const MAX_TARGETS = 10;

/**
 * `/share-chat?url=&title=`: sending a link to the conversations and friends the person picks,
 * with a word of their own if they like. What is sent stands at the top as the conversation will
 * draw it: the card of the thing.
 */
export function ShareToChatScreen({ url, title }: { url: string; title?: string }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [picked, setPicked] = useState<Target[]>([]);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);

  const send = async () => {
    setSending(true);
    const text = note.trim() ? `${note.trim()}\n${url}` : url;
    try {
      // As the account that picked: an answer after another one took over is not shown to that one.
      const answer = await asAccount(async (account) => {
        const { conversationIds, opened } = await openTargets(account, picked);
        const results = await Promise.allSettled(
          conversationIds.map((conversationId) =>
            account.api
              .service(chat.MessageService)
              .sendMessage({ conversationId, clientId: randomUUID(), text }),
          ),
        );
        return { opened, results };
      });
      if (!answer) return;
      for (const conversation of answer.opened) putConversation(queryClient, conversation);
      const sent = answer.results.flatMap((result) =>
        result.status === "fulfilled" ? [result.value.message] : [],
      );
      for (const message of sent) if (message) storeCreated(queryClient, message);
      const failed = answer.results.find((result) => result.status === "rejected");
      if (failed) toast.error(errorMessage(failed.reason, { namespace: "chat" }));
      if (sent.length === 0) return;
      toast.success(t("share.done", { count: sent.length }));
      router.back();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="share-chat-screen">
      <KeyboardAvoidingView className="flex-1">
        <View testID="share-what" className="items-center px-4 pt-3 pb-3">
          <LinkCard
            url={url}
            pending={<LinkCardPending />}
            // It names no thing of its own: the words it was shared with.
            fallback={
              <Text numberOfLines={2} className="w-full px-1 text-sm font-bold text-ink-soft">
                {title || url}
              </Text>
            }
          />
        </View>
        <TargetPicker testID="share" selected={picked} onChange={setPicked} limit={MAX_TARGETS} />
        <View className="gap-2 border-t border-line bg-surface px-4 py-3">
          <TextInput
            testID="share-note"
            accessibilityLabel={t("share.note")}
            placeholder={t("share.note")}
            placeholderTextColor={colors["ink-faint"]}
            value={note}
            onChangeText={setNote}
            maxLength={500}
            className="h-11 rounded-full bg-surface-2 px-4 py-0 text-ink"
          />
          <Button
            testID="share-send"
            block
            loading={sending}
            disabled={picked.length === 0}
            onPress={() => void send()}
          >
            {t("share.send", { count: picked.length })}
          </Button>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
