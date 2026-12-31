import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common, type live } from "@tokuly/api";
import {
  canMention,
  chatLineRights,
  RESTRICT_DURATIONS,
  RESTRICT_REASON_LENGTH,
  rereadRestricted,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { RESTRICT_FIELD_OF_REASON, restrictReasonRule } from "@tokuly/core/live/rules";
import { Ban, Timer } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { copyLine, type LineAction } from "#/components/message";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SwitchRow } from "#/components/ui/switch";
import { ReportDialog } from "#/features/engagement";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { chatClient } from "../api";

/**
 * Times a person out of a channel's chats, or bans them for good. For the
 * streamer and the channel's moderators.
 */
export function RestrictDialog({
  channelId,
  user,
  open,
  onOpenChange,
}: {
  channelId: string;
  user: common.UserSummary | undefined;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { seconds: 600 as number, reason: "", deleteMessages: false },
    onSubmit: async ({ value, formApi }) => {
      try {
        await chatClient().restrictChatUser({
          channelId,
          userId: user?.id ?? "",
          durationSeconds: value.seconds,
          reason: value.reason.trim(),
          deleteMessages: value.deleteMessages,
        });
        say(LIVE_ANSWERS, value.seconds === 0 ? "moderation.banned" : "moderation.timedOut", {
          name: nameOf({ user }),
        });
        rereadRestricted(queryClient, channelId);
        onOpenChange(false);
      } catch (error) {
        showRefusal(formApi, error, RESTRICT_FIELD_OF_REASON, "live");
      }
    },
  });
  const seconds = useStore(form.store, (state) => state.values.seconds);
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("moderation.restrictTitle", { name: nameOf({ user }) })}
        description={t("moderation.restrictLead")}
        danger
        submitLabel={t(seconds === 0 ? "moderation.ban" : "moderation.timeout")}
        submitProps={{
          icon: seconds === 0 ? <Ban className="size-4" /> : <Timer className="size-4" />,
        }}
      >
        <div className="flex flex-col gap-2">
          <span aria-hidden className="px-1 text-sm font-bold text-ink-soft">
            {t("moderation.durationLabel")}
          </span>
          <ChoiceChips
            wrap
            label={t("moderation.durationLabel")}
            options={RESTRICT_DURATIONS.map((option) => ({
              value: option.seconds,
              label: t(`moderation.duration.${option.key}`),
            }))}
            value={seconds}
            onChange={(next) => form.setFieldValue("seconds", next)}
          />
        </div>
        <form.AppField name="reason" validators={{ onChange: restrictReasonRule }}>
          {(field) => (
            <field.TextField
              namespace="live"
              label={t("moderation.reason")}
              hint={t("moderation.reasonHint")}
              maxLength={RESTRICT_REASON_LENGTH}
            />
          )}
        </form.AppField>
        <form.AppField name="deleteMessages">
          {(field) => (
            <field.Control>
              {(value: boolean, change) => (
                <SwitchRow
                  label={t("moderation.deleteMessages")}
                  hint={t("moderation.deleteMessagesHint")}
                  checked={value}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

/**
 * What the viewer can do to the lines of a stream's chat: answer their author, copy, report, and —
 * for those who may — pin or delete them, time their author out or ban them.
 */
export function useChatActions({
  stream,
  selfId,
  onMention,
}: {
  stream: live.Stream;
  selfId: string | undefined;
  /** Puts the author's handle in the field; left out where nothing can be written. */
  onMention?(message: live.ChatMessage): void;
}): { actionsOf(message: live.ChatMessage): LineAction[]; dialogs: ReactNode } {
  const nameOf = useNameOf();
  const [reporting, setReporting] = useState<live.ChatMessage | null>(null);
  const [restricting, setRestricting] = useState<common.UserSummary | null>(null);
  const viewer = stream.viewer;
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "live" }));

  const remove = useMutation({
    mutationFn: (messageId: string) => chatClient().deleteChatMessage({ messageId }),
    onSuccess: () => say(LIVE_ANSWERS, "chat.deleted"),
    onError,
  });
  const pin = useMutation({
    mutationFn: (messageId: string) => chatClient().pinChatMessage({ messageId }),
    onSuccess: () => say(LIVE_ANSWERS, "chat.pinned"),
    onError,
  });

  return {
    actionsOf: (message) => {
      const author = message.author?.user;
      const own = author !== undefined && author.id === selfId;
      const rights = chatLineRights(message, viewer, selfId);
      const offered: (LineAction | false | undefined)[] = [
        onMention &&
          canMention(message) &&
          !own && { key: "reply", onSelect: () => onMention(message) },
        ...copyLine(message.text),
        rights.pin && { key: "pin", onSelect: () => pin.mutate(message.id) },
        !own && !viewer?.isOwner && { key: "report", onSelect: () => setReporting(message) },
        rights.restrict && author && { key: "restrict", onSelect: () => setRestricting(author) },
        rights.delete && { key: "delete", onSelect: () => remove.mutate(message.id) },
      ];
      return offered.filter((action) => action !== false && action !== undefined);
    },
    dialogs: (
      <>
        <RestrictDialog
          channelId={stream.summary?.channel?.id ?? ""}
          user={restricting ?? undefined}
          open={restricting !== null}
          onOpenChange={(open) => !open && setRestricting(null)}
        />
        {reporting && (
          <ReportDialog
            subject={{ type: common.SubjectType.LIVE_CHAT_MESSAGE, id: reporting.id }}
            open
            onOpenChange={(open) => !open && setReporting(null)}
            label={`${nameOf({ author: reporting.author })}: ${reporting.text.slice(0, 40)}`}
          />
        )}
      </>
    ),
  };
}
