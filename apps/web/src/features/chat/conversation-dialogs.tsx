import type { chat } from "@tokuly/api";
import { isGroup, MUTE_CHOICES } from "@tokuly/core/chat";
import { useState } from "react";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { Row } from "#/components/ui/row";
import { SwitchRow } from "#/components/ui/switch";
import { voice } from "#/features/voice";
import { useTranslation } from "#/lib/use-translation";
import { useConversationActions } from "./actions";
import { useTitleOf } from "./people";

/** Which of the dialogs about a whole conversation is open. */
export type ConversationDialog = {
  type: "mute" | "hide" | "leave" | "close";
  conversation: chat.Conversation;
} | null;

/**
 * The dialogs that go with the actions on a conversation: how long to mute,
 * hide (optionally forgetting the history), leave a group, close it for everyone. The caller keeps
 * `dialog` and is told when the conversation is gone from the lists.
 */
export function ConversationDialogs({
  dialog,
  myId,
  onClose,
  onGone,
}: {
  dialog: ConversationDialog;
  myId: string;
  onClose(): void;
  onGone?(conversation: chat.Conversation): void;
}) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const actions = useConversationActions();
  const [clearHistory, setClearHistory] = useState(false);
  const [busy, setBusy] = useState(false);
  // The dialog keeps its content while it animates out.
  const [shown, setShown] = useState(dialog);
  if (dialog && dialog !== shown) setShown(dialog);
  if (!shown) return null;
  const { type, conversation } = shown;
  const open = dialog !== null;
  const name = titleOf(conversation, myId);

  const finish = async (work: Promise<boolean>) => {
    setBusy(true);
    const done = await work;
    setBusy(false);
    if (!done) return;
    onClose();
    setClearHistory(false);
    onGone?.(conversation);
  };

  if (type === "mute") {
    return (
      <Dialog
        open={open}
        onOpenChange={(next) => !next && onClose()}
        title={t("mute.title")}
        description={t("mute.lead", { name })}
      >
        <div className="flex flex-col">
          {MUTE_CHOICES.map((choice) => (
            <Row
              key={choice.key}
              title={t(`mute.${choice.key}`)}
              onClick={() => {
                void actions.mute(conversation, choice.forMs);
                onClose();
              }}
            />
          ))}
        </div>
      </Dialog>
    );
  }

  if (type === "hide") {
    return (
      <ConfirmDialog
        open={open}
        onOpenChange={(next) => !next && onClose()}
        title={t("hide.title", { name })}
        description={t("hide.lead")}
        confirmLabel={clearHistory ? t("hide.confirmClear") : t("hide.confirm")}
        danger={clearHistory}
        loading={busy}
        onConfirm={() => finish(actions.hide(conversation, clearHistory))}
      >
        <SwitchRow
          label={t("hide.clear")}
          hint={t("hide.clearHint")}
          checked={clearHistory}
          onChange={setClearHistory}
        />
      </ConfirmDialog>
    );
  }

  /** Out of the group's voice room first: it is not the room that puts the person out. */
  const outOfRoom = async (then: () => Promise<boolean>) => {
    const at = voice.current();
    if (at?.kind === "hangout" && at.id === conversation.id) await voice.leave();
    return then();
  };

  if (type === "close") {
    return (
      <ConfirmDialog
        open={open}
        onOpenChange={(next) => !next && onClose()}
        title={t("group.closeTitle", { name })}
        description={t("group.closeLead")}
        confirmLabel={t("group.close")}
        danger
        loading={busy}
        onConfirm={() => finish(outOfRoom(() => actions.close(conversation)))}
      />
    );
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={t("common:people.leaveTitle", { name })}
      description={isGroup(conversation) ? t("leave.lead") : undefined}
      confirmLabel={t("common:people.leave")}
      danger
      loading={busy}
      onConfirm={() => finish(outOfRoom(() => actions.leave(conversation)))}
    />
  );
}
