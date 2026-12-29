import { useQueryClient } from "@tanstack/react-query";
import type { chat, common } from "@tokuly/api";
import { pollOfMessage, storePoll, voteInMessage } from "@tokuly/core/chat";
import { PollCard } from "#/features/polls";
import { useAbilities } from "./abilities";
import { messageClient } from "./api";
import { MessageText } from "./message-content";

/** The poll of a message: whoever may react to the message votes, whoever may delete it ends the poll. */
export function MessagePoll({ message, poll }: { message: chat.Message; poll: common.Poll }) {
  const queryClient = useQueryClient();
  const can = useAbilities(message);
  const { id: messageId, conversationId } = message;
  const store = (next: common.Poll | undefined) =>
    storePoll(queryClient, conversationId, { messageId, poll: next, yours: true });
  return (
    <PollCard
      poll={pollOfMessage(poll, message.text)}
      namespace="chat"
      heading={message.text && <MessageText message={message} tone="other" />}
      disabled={messageId.startsWith("pending:")}
      vote={
        can.react
          ? async (choices) => {
              const answer = await voteInMessage(messageClient(), messageId, poll, choices);
              if (answer.poll) store(answer.poll);
              if (answer.refused) throw answer.refused;
            }
          : undefined
      }
      end={
        can.delete
          ? async () => store((await messageClient().closePoll({ messageId })).poll)
          : undefined
      }
      className="w-72 max-w-full"
    />
  );
}
