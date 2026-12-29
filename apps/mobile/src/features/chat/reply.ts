import type { QueryClient } from "@tanstack/react-query";
import { chatKeys } from "@tokuly/core/chat";
import type { momentReply } from "@tokuly/core/moments";
import type { storyReply } from "@tokuly/core/stories";
import { AccountChanged, currentAccount, ensureActive } from "#/features/session/account";
import i18n from "#/lib/i18n";
import { conversationClient } from "./data";
import { send } from "./outbox";

/**
 * A reply to a story or a moment is an ordinary direct message to its owner: it goes through the
 * chat's outbox, saying what it answers.
 */
export async function replyInChat(
  queryClient: QueryClient,
  ownerId: string,
  { key, values }: ReturnType<typeof storyReply | typeof momentReply>,
): Promise<boolean> {
  const account = currentAccount();
  if (!account) throw new AccountChanged();
  const { conversation } = await conversationClient().openDirect({ userId: ownerId });
  // The conversation is the replying account's: it is only written to while that account is in use.
  ensureActive(account);
  if (!conversation) return false;
  queryClient.setQueryData(chatKeys.conversation(conversation.id), conversation, { updatedAt: 0 });
  send(queryClient, conversation.id, { text: i18n.t(key, values) });
  return true;
}
