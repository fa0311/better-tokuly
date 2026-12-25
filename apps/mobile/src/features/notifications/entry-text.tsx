import type { notify } from "@tokuly/api";
import { fromAnotherServer } from "@tokuly/core/notifications";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { remoteEmojiText } from "#/features/federation/remote-emoji-text";

/**
 * The title or body of an entry, for inside a `<Text>`, the custom emoji in the names and posts it
 * quotes drawn: this server's own, or, for an entry from another server, the ones that came with it.
 */
export function EntryText({
  entry,
  text,
  size,
}: {
  entry: notify.Notification;
  text: string;
  size: number;
}) {
  const emojiText = useEmojiText();
  return fromAnotherServer(entry.kind)
    ? remoteEmojiText(text, entry.emojis, size)
    : emojiText(text, size);
}
