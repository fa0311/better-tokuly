import type { chat } from "@tokuly/api";
import { isGroup, MUTE_CHOICES } from "@tokuly/core/chat";
import { BellOff } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActionSheet } from "#/components/action-sheet";
import { ConfirmDialog } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/page";
import { voice } from "#/features/voice/session";
import { useTheme } from "#/lib/theme";
import { useConversationActions } from "./actions";
import { useTitleOf } from "./text";

/** Which of the questions about a whole conversation is open. */
export type ConversationDialog = {
  type: "mute" | "hide" | "leave" | "close";
  conversation: chat.Conversation;
} | null;

/**
 * The questions that go with the actions on a conversation, as the web's
 * `ConversationDialogs`: how long to mute, hide (optionally forgetting the
 * history), leave a group, close it for everyone. The caller keeps `dialog` and is told when the
 * conversation is gone from the lists (`onGone`).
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
  const { colors } = useTheme();
  const actions = useConversationActions();
  const [clearHistory, setClearHistory] = useState(false);
  const [busy, setBusy] = useState(false);
  // The sheet keeps its content while it slides away.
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

  if (type === "mute")
    return (
      <ActionSheet
        visible={open}
        title={t("mute.title")}
        description={t("mute.lead", { name })}
        onClose={onClose}
        actions={MUTE_CHOICES.map((choice) => ({
          key: `mute-${choice.key}`,
          label: t(`mute.${choice.key}`),
          icon: <BellOff size={20} color={colors.ink} />,
          onPress: () => void actions.mute(conversation, choice.forMs),
        }))}
      />
    );

  if (type === "hide")
    return (
      <ConfirmDialog
        testID="hide-conversation"
        open={open}
        onOpenChange={(next) => !next && onClose()}
        title={t("hide.title", { name })}
        description={t("hide.lead")}
        confirmLabel={clearHistory ? t("hide.confirmClear") : t("hide.confirm")}
        danger={clearHistory}
        loading={busy}
        onConfirm={() => void finish(actions.hide(conversation, clearHistory))}
      >
        <Section onSheet>
          <SwitchRow
            testID="hide-clear"
            label={t("hide.clear")}
            hint={t("hide.clearHint")}
            value={clearHistory}
            onChange={setClearHistory}
          />
        </Section>
      </ConfirmDialog>
    );

  /** Out of the group's voice room first: it is not the room that puts the person out. */
  const outOfRoom = async (then: () => Promise<boolean>) => {
    const at = voice.current();
    if (at?.kind === "hangout" && at.id === conversation.id) await voice.leave();
    return then();
  };

  if (type === "close")
    return (
      <ConfirmDialog
        testID="close-group"
        open={open}
        onOpenChange={(next) => !next && onClose()}
        title={t("group.closeTitle", { name })}
        description={t("group.closeLead")}
        confirmLabel={t("group.close")}
        danger
        loading={busy}
        onConfirm={() => void finish(outOfRoom(() => actions.close(conversation)))}
      />
    );

  return (
    <ConfirmDialog
      testID="leave-conversation"
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={t("common:people.leaveTitle", { name })}
      description={isGroup(conversation) ? t("leave.lead") : undefined}
      confirmLabel={t("common:people.leave")}
      danger
      loading={busy}
      onConfirm={() => void finish(outOfRoom(() => actions.leave(conversation)))}
    />
  );
}
