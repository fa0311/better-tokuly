import type { notify } from "@tokuly/api";
import { fromAnotherServer } from "@tokuly/core/notifications";
import { EmojiText } from "#/features/emoji";
import { RemoteEmojiText } from "#/features/federation/remote-emoji-text";

/**
 * The title or body of an entry, the custom emoji in the names and posts it quotes drawn: this
 * server's own, or, for an entry from another server, the ones that came with it.
 */
export function EntryText({ entry, text }: { entry: notify.Notification; text: string }) {
  return fromAnotherServer(entry.kind) ? (
    <RemoteEmojiText text={text} emojis={entry.emojis} />
  ) : (
    <EmojiText text={text} />
  );
}
