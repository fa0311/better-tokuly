import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import type { momentReply } from "@tokuly/core/moments";
import { STORY_REPLY_MAX, type storyReply } from "@tokuly/core/stories";
import { Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { MessageComposer, useComposerField } from "#/components/message";
import { useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { errorMessage } from "#/lib/errors";
import { loadNow } from "#/lib/load-module";
import { say } from "#/lib/say";
import { useDraft } from "#/lib/use-draft";
import { useTranslation } from "#/lib/use-translation";

/**
 * Answering in words what passes within a day (a story, a moment): a direct message to its author,
 * which says what it answers (`words`: `storyReply`, `momentReply`).
 */
export function AnswerDialog({
  to,
  draft: key,
  words: answering,
  onClose,
}: {
  to: common.UserSummary;
  /** What is answered, for its draft (`draftKey.passing`). */
  draft: string;
  words(text: string): ReturnType<typeof storyReply | typeof momentReply>;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation(["stories", "moments"]);
  const queryClient = useQueryClient();
  const name = nameOf({ user: to });
  const draft = useDraft(key);
  const [defaultValues] = useState({ text: draft.text });
  const form = useAppForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      try {
        const { sendDirect } = await loadNow(() => import("#/features/chat"));
        const { key, values } = answering(value.text.trim());
        await sendDirect(queryClient, to.id, t(key, values));
        draft.save("");
        say(ENGAGEMENT_ANSWERS, "stories:viewer.replied");
        onClose();
      } catch (error) {
        toast.error(errorMessage(error, { namespace: "chat" }));
      }
    },
  });
  const words = useComposerField({
    draft: key,
    onChange: (text) => form.setFieldValue("text", text),
  });
  const empty = useStore(form.store, (state) => state.values.text.trim() === "");
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={onClose}
        title={t("stories:viewer.replyPlaceholder", { name })}
        cancelLabel={false}
        submitLabel={t("stories:viewer.replySend")}
        submitProps={{ icon: <Send className="size-4" />, disabled: empty }}
      >
        <form.AppField name="text">
          {() => (
            <MessageComposer
              testId="answer"
              look="box"
              rows={3}
              autoFocus
              field={words}
              label={t("stories:viewer.replyPlaceholder", { name })}
              max={STORY_REPLY_MAX}
              inputMax={STORY_REPLY_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
