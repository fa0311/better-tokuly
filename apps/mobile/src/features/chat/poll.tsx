import { useQueryClient } from "@tanstack/react-query";
import { chat, type common } from "@tokuly/api";
import { pollOfMessage, storePoll, voteInMessage } from "@tokuly/core/chat";
import type { ReactNode } from "react";
import { PollCard } from "#/features/polls";
import type { Account } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";

const messages = (account: Account) => account.api.service(chat.MessageService);

/** The poll of a message: whoever may react to the message votes, whoever may delete it ends the poll. */
export function MessagePoll({
  message,
  poll,
  question,
  mayVote,
  mayEnd,
  onLongPress,
}: {
  message: chat.Message;
  poll: common.Poll;
  /** The message's words with their links and names. */
  question: ReactNode;
  mayVote: boolean;
  mayEnd: boolean;
  onLongPress?(): void;
}) {
  const queryClient = useQueryClient();
  const { id: messageId, conversationId } = message;
  const store = (answer: { poll?: common.Poll; refused?: unknown } | undefined): boolean => {
    if (!answer) return false;
    if (answer.poll)
      storePoll(queryClient, conversationId, { messageId, poll: answer.poll, yours: true });
    if (answer.refused) throw answer.refused;
    return true;
  };
  return (
    <PollCard
      poll={pollOfMessage(poll, message.text)}
      namespace="chat"
      heading={question}
      disabled={messageId.startsWith("pending:")}
      vote={
        mayVote
          ? async (choices) =>
              store(
                await asAccount((account) =>
                  voteInMessage(messages(account), messageId, poll, choices),
                ),
              )
          : undefined
      }
      end={
        mayEnd
          ? async () =>
              store(await asAccount((account) => messages(account).closePoll({ messageId })))
          : undefined
      }
      onLongPress={onLongPress}
      className="w-72 max-w-full"
    />
  );
}
