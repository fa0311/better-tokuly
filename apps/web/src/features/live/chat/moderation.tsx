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
import { AtSign, Ban, Flag, Pin, Timer, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Dialog } from "#/components/ui/dialog";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SwitchRow } from "#/components/ui/switch";
import { ReportDialog } from "#/features/engagement";
import { cn } from "#/lib/cn";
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
 * What can be done with one chat line: mention its author, report it, and —
 * for those who may — delete it, pin it, time its author out or ban them.
 */
export function MessageActions({
  message,
  stream,
  selfId,
  onClose,
  onMention,
}: {
  /** The line the sheet is open for; `null` closes it. */
  message: live.ChatMessage | null;
  stream: live.Stream;
  selfId: string | undefined;
  onClose(): void;
  onMention(message: live.ChatMessage): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const [reporting, setReporting] = useState<live.ChatMessage | null>(null);
  const [restricting, setRestricting] = useState<common.UserSummary | null>(null);
  const viewer = stream.viewer;
  const channelId = stream.summary?.channel?.id ?? "";
  const author = message?.author?.user;
  const own = author !== undefined && author.id === selfId;
  const owner = Boolean(viewer?.isOwner);
  const rights = message ? chatLineRights(message, viewer, selfId) : undefined;

  const remove = useMutation({
    mutationFn: (messageId: string) => chatClient().deleteChatMessage({ messageId }),
    onSuccess: () => {
      say(LIVE_ANSWERS, "chat.deleted");
      onClose();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });
  const pin = useMutation({
    mutationFn: (messageId: string) => chatClient().pinChatMessage({ messageId }),
    onSuccess: () => {
      say(LIVE_ANSWERS, "chat.pinned");
      onClose();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });

  return (
    <>
      <Dialog
        open={message !== null}
        onOpenChange={(open) => !open && onClose()}
        title={t("chat.actionsTitle", { name: message ? nameOf({ author: message.author }) : "" })}
        description={message?.text ? message.text.slice(0, 80) : undefined}
      >
        {message && (
          <div className="flex flex-col gap-1">
            {canMention(message) && !own && (
              <ActionRow
                icon={<AtSign />}
                label={t("chat.mention")}
                onClick={() => {
                  onMention(message);
                  onClose();
                }}
              />
            )}
            {rights?.pin && (
              <ActionRow
                icon={<Pin />}
                label={t("chat.pin")}
                disabled={pin.isPending}
                onClick={() => pin.mutate(message.id)}
              />
            )}
            {rights?.delete && (
              <ActionRow
                icon={<Trash2 />}
                label={t("chat.delete")}
                danger
                disabled={remove.isPending}
                onClick={() => remove.mutate(message.id)}
              />
            )}
            {rights?.restrict && author && (
              <ActionRow
                icon={<Timer />}
                label={t("moderation.restrictAction")}
                danger
                onClick={() => {
                  setRestricting(author);
                  onClose();
                }}
              />
            )}
            {!own && !owner && (
              <ActionRow
                icon={<Flag />}
                label={t("chat.report")}
                onClick={() => {
                  setReporting(message);
                  onClose();
                }}
              />
            )}
          </div>
        )}
      </Dialog>
      <RestrictDialog
        channelId={channelId}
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
  );
}

function ActionRow({
  icon,
  label,
  danger,
  disabled,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  danger?: boolean;
  disabled?: boolean;
  onClick(): void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-left font-bold hover:bg-surface-2 disabled:opacity-50 [&>svg]:size-5",
        danger && "text-danger",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
