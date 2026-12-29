import { chat, create, fromDate, media } from "@tokuly/api";
import { firstPreview } from "../link-cards/site";
import { bigEmojiCount, type OutgoingMessage, pendingId, placeOf } from "./outgoing";
import type { PendingState } from "./timeline";

// Apart from `outgoing.ts`: sending runs with every page, and reading the links of a text is only
// needed where a conversation is on the screen.

/**
 * How a message being sent is drawn: as the message it will become, with
 * `attachments` standing for what it carries (local previews).
 */
export function previewMessage(
  item: OutgoingMessage,
  attachments: media.Attachment[],
  /** Who the viewer is there (`viewerIn`). */
  me: chat.Person,
): { message: chat.Message; state: PendingState } {
  // Like the message it becomes, nothing of one in a secret talk is asked of the server (link cards).
  const secret = item.secret ?? false;
  const kind = item.stamp
    ? chat.MessageKind.STAMP
    : attachments.length > 0
      ? item.viewOnce
        ? chat.MessageKind.VIEW_ONCE
        : chat.MessageKind.MEDIA
      : item.location
        ? chat.MessageKind.LOCATION
        : item.poll
          ? chat.MessageKind.POLL
          : chat.MessageKind.TEXT;
  const answered = item.replyTo;
  const message = create(chat.MessageSchema, {
    id: pendingId(item.clientId),
    conversationId: item.conversationId,
    seq: BigInt(Number.MAX_SAFE_INTEGER),
    sender: me,
    asGroup: item.asGroup ?? false,
    kind,
    clientId: item.clientId,
    text: item.text,
    encrypted: secret ? {} : undefined,
    bigEmojiCount: kind === chat.MessageKind.TEXT ? bigEmojiCount(item.text) : 0,
    stamp: item.stamp,
    // As from the server: what opens once is never in its message.
    attachments: item.viewOnce ? [] : attachments,
    viewOnce: item.viewOnce
      ? {
          video: attachments[0]?.kind === media.AssetKind.VIDEO,
          state:
            item.status === "failed" ? chat.ViewOnceState.FAILED : chat.ViewOnceState.PROCESSING,
        }
      : undefined,
    location: item.location ? placeOf(item.location) : undefined,
    poll: item.poll && {
      choices: item.poll.choices.map((text) => ({ text })),
      multiple: item.poll.multiple,
      endsAt: fromDate(new Date(item.createdAt + item.poll.seconds * 1000)),
    },
    // The card of its link has its room at once, not when the server has the message.
    linkPreview: kind === chat.MessageKind.TEXT && !secret ? firstPreview(item.text) : undefined,
    replyTo: answered
      ? {
          messageId: answered.id,
          seq: answered.seq,
          sender: answered.sender,
          asGroup: answered.asGroup,
          kind: answered.kind,
          text: answered.text.slice(0, 120),
          thumbnailUrl:
            answered.stamp?.imageUrl ||
            answered.attachments[0]?.image?.url ||
            answered.attachments[0]?.video?.poster?.url ||
            "",
        }
      : undefined,
    povReply: item.povRequestId ? { requestId: item.povRequestId } : undefined,
    createdAt: fromDate(new Date(item.createdAt)),
  });
  return {
    message,
    state: item.waiting
      ? { status: "waiting" }
      : {
          status: item.status,
          progress: attachments.length > 0 ? item.progress : undefined,
          error: item.error,
        },
  };
}
