import { useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import type { momentReply } from "@tokuly/core/moments";
import { STORY_REPLY_MAX, type storyReply } from "@tokuly/core/stories";
import { Send } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { replyInChat } from "#/features/chat/reply";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";

/**
 * Answering in words what passes within a day (a story, a moment), as the web's `AnswerDialog`: a
 * direct message to its author, which says what it answers (`words`: `storyReply`, `momentReply`).
 */
export function AnswerSheet({
  to,
  words,
  visible,
  onClose,
}: {
  to: common.UserSummary | undefined;
  words(text: string): ReturnType<typeof storyReply | typeof momentReply>;
  visible: boolean;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("stories");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const send = async () => {
    const said = text.trim();
    if (!said || !to || sending) return;
    setSending(true);
    try {
      await asAccount(() => replyInChat(queryClient, to.id, words(said)));
      setText("");
      onClose();
      say(ENGAGEMENT_ANSWERS, "stories:viewer.replied");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    }
    setSending(false);
  };
  return (
    <Sheet visible={visible} onClose={onClose} dismissible={!sending} testID="answer-sheet">
      <View className="gap-3 px-2 pb-2">
        <TextField
          testID="answer-text"
          label={t("viewer.replyPlaceholder", { name: nameOf({ user: to }) })}
          value={text}
          maxLength={STORY_REPLY_MAX}
          multiline
          autoFocus
          onChangeText={setText}
        />
        <Button
          testID="answer-send"
          block
          icon={<Send size={16} color={colors["on-brand"]} />}
          disabled={!text.trim()}
          loading={sending}
          onPress={() => void send()}
        >
          {t("viewer.replySend")}
        </Button>
      </View>
    </Sheet>
  );
}
