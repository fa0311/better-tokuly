import { useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import type { momentReply } from "@tokuly/core/moments";
import { STORY_REPLY_MAX, type storyReply } from "@tokuly/core/stories";
import { Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { nameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { TextArea } from "#/components/ui/field";
import { errorMessage } from "#/lib/errors";
import { loadNow } from "#/lib/load-module";
import { useTranslation } from "#/lib/use-translation";

/**
 * Answering in words what passes within a day (a story, a moment): a direct message to its author,
 * which says what it answers (`words`: `storyReply`, `momentReply`).
 */
export function AnswerDialog({
  to,
  words,
  onClose,
}: {
  to: common.UserSummary;
  words(text: string): ReturnType<typeof storyReply | typeof momentReply>;
  onClose(): void;
}) {
  const { t } = useTranslation(["stories", "moments"]);
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const name = nameOf({ user: to });
  const send = async () => {
    const said = text.trim();
    if (!said || sending) return;
    setSending(true);
    try {
      const { sendDirect } = await loadNow(() => import("#/features/chat"));
      const { key, values } = words(said);
      await sendDirect(queryClient, to.id, t(key, values));
      toast(t("stories:viewer.replied"));
      onClose();
    } catch (error) {
      setSending(false);
      toast.error(errorMessage(error, { namespace: "chat" }));
    }
  };
  return (
    <Dialog
      open
      onOpenChange={onClose}
      title={t("stories:viewer.replyPlaceholder", { name })}
      footer={
        <Button
          icon={<Send className="size-4" />}
          disabled={!text.trim()}
          loading={sending}
          onClick={() => void send()}
        >
          {t("stories:viewer.replySend")}
        </Button>
      }
    >
      <TextArea
        autoFocus
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={STORY_REPLY_MAX}
        aria-label={t("stories:viewer.replyPlaceholder", { name })}
        data-testid="answer-text"
      />
    </Dialog>
  );
}
