import type { chat } from "@tokuly/api";
import { useConversationContext } from "./conversation-context";
import { useNamedLink } from "./named-link";
import { contentText } from "./preview";

/** What a message of the open talk says, in one line. */
export function MessageWords({ message }: { message: chat.Message }) {
  const { reader, conversation } = useConversationContext();
  return contentText(message, reader, useNamedLink(message.text, conversation));
}
