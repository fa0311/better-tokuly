import { router } from "expo-router";
import { toast } from "#/components/toast";
import { conversationClient } from "#/features/chat/data";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";

/** Opens the direct conversation with a friend; a refusal is said in a toast. */
export async function messageFriend(userId: string): Promise<void> {
  try {
    const answer = await asAccount(() => conversationClient().openDirect({ userId }));
    if (answer?.conversation) router.push(`/chat/${answer.conversation.id}`);
  } catch (error) {
    toast.error(errorMessage(error, { namespace: "friends" }));
  }
}
