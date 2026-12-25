import type { chat, common } from "@tokuly/api";
import { type PendingState, previewMessage as preview } from "@tokuly/core/chat";
import { localAttachment } from "./attachments";
import type { Outgoing } from "./outbox";

/** How a message being sent is drawn: as the message it will become. */
export function previewMessage(
  item: Outgoing,
  me: common.UserSummary,
  secret: boolean,
): { message: chat.Message; state: PendingState } {
  return preview(item, item.files.map(localAttachment), me, secret);
}
