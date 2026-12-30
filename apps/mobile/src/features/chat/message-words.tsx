import type { chat } from "@tokuly/api";
import type { Reader } from "@tokuly/core/chat";
import { useNamedLink } from "./named-link";
import { contentText } from "./text";

/** What a message of the open talk says, in one line: over its menu. */
export function MessageWords({ message, reader }: { message: chat.Message; reader: Reader }) {
  // Of a secret talk: what a link in it leads to is not asked of the server.
  const link = useNamedLink(message.encrypted ? undefined : message.text);
  return contentText(message, reader, link);
}
