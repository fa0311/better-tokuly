import type { common, live } from "@tokuly/api";
import { canMention, chatLineRights } from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { useTranslation } from "react-i18next";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { useNameOf } from "#/components/identity";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { chatClient } from "./data";

/**
 * What can be done with one chat line: reply to its author, report it, and
 * — for those who may, by the same rules as the server — pin or delete it,
 * and time its author out or ban them.
 */
export function MessageActions({
  message,
  stream,
  selfId,
  onClose,
  onMention,
  onReport,
  onRestrict,
}: {
  /** The line the sheet is open for; `null` closes it. */
  message: live.ChatMessage | null;
  stream: live.Stream;
  selfId: string | undefined;
  onClose(): void;
  onMention(message: live.ChatMessage): void;
  onReport(message: live.ChatMessage): void;
  onRestrict(author: common.UserSummary): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const viewer = stream.viewer;
  const owner = Boolean(viewer?.isOwner);
  const actions: SheetAction[] = [];
  if (message) {
    const author = message.author?.user;
    const own = author !== undefined && author.id === selfId;
    const rights = chatLineRights(message, viewer, selfId);
    if (canMention(message) && !own)
      actions.push({ key: "mention", label: t("chat.mention"), onPress: () => onMention(message) });
    if (rights.pin)
      actions.push({
        key: "pin",
        label: t("chat.pin"),
        onPress: () =>
          void moderate(
            () => chatClient().pinChatMessage({ messageId: message.id }),
            () => say(LIVE_ANSWERS, "chat.pinned"),
          ),
      });
    if (rights.delete)
      actions.push({
        key: "delete",
        label: t("chat.delete"),
        destructive: true,
        onPress: () =>
          void moderate(
            () => chatClient().deleteChatMessage({ messageId: message.id }),
            () => say(LIVE_ANSWERS, "chat.deleted"),
          ),
      });
    if (rights.restrict && author)
      actions.push({
        key: "restrict",
        label: t("moderation.restrictAction"),
        destructive: true,
        onPress: () => onRestrict(author),
      });
    if (!own && !owner)
      actions.push({ key: "report", label: t("chat.report"), onPress: () => onReport(message) });
  }
  return (
    <ActionSheet
      visible={message !== null}
      title={
        message ? t("chat.actionsTitle", { name: nameOf({ author: message.author }) }) : undefined
      }
      actions={actions}
      onClose={onClose}
    />
  );
}

/** Pins or deletes a line; the push brings the change to every screen, this one included. */
async function moderate(work: () => Promise<unknown>, said: () => void): Promise<void> {
  try {
    await work();
    said();
  } catch (error) {
    toast.error(errorMessage(error, { namespace: "live" }));
  }
}
