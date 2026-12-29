import { type chat, toMillis } from "@tokuly/api";
import { shownSender, viewerIdIn } from "@tokuly/core/chat";
import { UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { useNamedLink } from "./named-link";
import { useWho } from "./people";
import { useChatSentences } from "./preview";
import { useChatTimes } from "./text";

/** What a row of a result list says of a message: who, when, and the start of what they said. */
export function MessageSummary({
  message,
  conversation,
  myId,
}: {
  message: chat.Message;
  conversation: chat.Conversation;
  /** The viewer's account, or who they are in the conversation. */
  myId: string;
}) {
  const { dateTime } = useChatTimes();
  const { contentText } = useChatSentences();
  const link = useNamedLink(message.text, conversation);
  const who = useWho(conversation.id);
  const sender = who(shownSender(message, conversation));
  return (
    <>
      <Avatar user={sender} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="truncate text-sm font-black">
            <UserName user={sender} link={false} />
          </span>
          <span className="shrink-0 text-[11px] font-bold text-ink-faint">
            {dateTime(toMillis(message.createdAt))}
          </span>
        </span>
        <span className="line-clamp-2 text-sm text-ink-soft [overflow-wrap:anywhere]">
          {contentText(message, { myId: viewerIdIn(conversation, myId), who }, link)}
        </span>
      </span>
    </>
  );
}
