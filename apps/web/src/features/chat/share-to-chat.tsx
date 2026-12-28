import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { type common, engagement } from "@tokuly/api";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { api } from "#/lib/api";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { messageClient } from "./api";
import { errorMessage } from "./errors";
import { storeCreated } from "./messages";
import { type Target, TargetPicker, useResolveTargets } from "./target-picker";

/** One share reaches at most this many conversations. */
const MAX_TARGETS = 10;

export interface ShareToChatProps {
  /** The sheet is open. The caller owns this and closes it from `onOpenChange`. */
  open: boolean;
  onOpenChange(open: boolean): void;
  /**
   * What to send: a link (`{ url }`), or something of the app by reference
   * (`{ subject }`: a note, a video, a place…), which is sent as its link and
   * counted as a share of it (`{ subject, url }`: counted, but sent as `url`,
   * for a subject whose page here is not where the server's link points).
   * Chat shows either with its preview.
   */
  share:
    | { url: string; subject?: undefined }
    | { subject: Pick<common.SubjectRef, "type" | "id">; url?: string };
  /** Reminds the person what they are sending ("ノート: 放課後の空"); optional. */
  title?: string;
  /** Called once it was sent, with the conversations it went to. */
  onShared?(conversationIds: string[]): void;
}

/** The link to send: the URL itself, or the subject's page (recording the share). */
async function linkOf(share: ShareToChatProps["share"]): Promise<string> {
  if (!share.subject) return share.url;
  const response = await api()
    .service(engagement.EngagementService)
    .recordShare({ subject: share.subject, target: engagement.ShareTarget.CHAT });
  return share.url ?? response.url;
}

/** Sends it into these conversations, with a word before it: which of them took it, and what the others said. */
export async function shareInto(
  queryClient: QueryClient,
  share: ShareToChatProps["share"],
  conversationIds: Promise<string[]> | string[],
  note = "",
): Promise<{ sent: string[]; refusal: unknown }> {
  const [url, ids] = await Promise.all([linkOf(share), conversationIds]);
  const results = await Promise.allSettled(
    ids.map(async (conversationId) => {
      const { message } = await messageClient().sendMessage({
        conversationId,
        clientId: crypto.randomUUID(),
        text: note ? `${note}\n${url}` : url,
      });
      if (message) storeCreated(queryClient, message);
      return conversationId;
    }),
  );
  return {
    sent: results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : [])),
    refusal: results.find((result) => result.status === "rejected")?.reason,
  };
}

/**
 * "Send to a friend": pick conversations (or friends), add a note if you
 * like, and the link goes into each of them as a message.
 *
 *   <ShareToChat open={sharing} onOpenChange={setSharing} share={{ subject: { type: common.SubjectType.NOTE, id: note.id } }} title={note.text} />
 */
export function ShareToChat({ open, onOpenChange, share, title, onShared }: ShareToChatProps) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const resolve = useResolveTargets();
  // Beside the form's own values: a conversation is too deep a type for them.
  const [targets, setTargets] = useState<Target[]>([]);
  useEffect(() => {
    if (open) setTargets([]);
  }, [open]);
  const form = useAppForm({
    defaultValues: { note: "" },
    onSubmit: async ({ value }) => {
      try {
        const to = resolve(targets);
        const { sent, refusal } = await shareInto(queryClient, share, to, value.note.trim());
        if (refusal) toast.error(errorMessage(refusal));
        if (sent.length > 0) {
          say(CHAT_ANSWERS, "share.done", { count: sent.length });
          onShared?.(sent);
          onOpenChange(false);
        }
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
  });

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("share.title")}
        description={title}
        className="sm:h-[min(42rem,calc(100dvh-4rem))]"
        cancelLabel={false}
        submitLabel={t("share.send", { count: targets.length })}
        submitProps={{ disabled: targets.length === 0, icon: <Send className="size-4" /> }}
        formClassName="flex flex-col gap-3"
      >
        <form.AppField name="note">
          {(field) => (
            <field.TextField
              placeholder={t("share.note")}
              aria-label={t("share.note")}
              maxLength={500}
            />
          )}
        </form.AppField>
        <TargetPicker selected={targets} onChange={setTargets} limit={MAX_TARGETS} />
      </FormDialog>
    </form.AppForm>
  );
}
