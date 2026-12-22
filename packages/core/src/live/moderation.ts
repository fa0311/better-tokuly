import { errorReason, type identity, type live } from "@tokuly/api";
import type { ClientSource } from "../query";

type Chats = ClientSource<typeof live.LiveChatService>;

/** How long a timeout lasts, in seconds; 0 is a ban for good. `key` is `live:moderation.duration.<key>`. */
export const RESTRICT_DURATIONS = [
  { seconds: 60, key: "minute" },
  { seconds: 600, key: "tenMinutes" },
  { seconds: 3600, key: "hour" },
  { seconds: 86_400, key: "day" },
  { seconds: 0, key: "ban" },
] as const;

/** What the server takes: the words of a channel, the letters of one, the letters of a reason. */
export const BANNED_WORDS_MAX = 200;
export const BANNED_WORD_LENGTH = 30;
export const RESTRICT_REASON_LENGTH = 200;

/**
 * Appoints the person with this handle (`@` or not) as a moderator of a channel; `null` when nobody
 * has it. Who may be one (a subscriber or a friend) is the server's to say.
 */
export async function appointModerator(
  profiles: ClientSource<typeof identity.ProfileService>,
  chats: Chats,
  channelId: string,
  handle: string,
): Promise<live.AddModeratorResponse | null> {
  // Both are taken now: the account may be another one after the first answer.
  const chat = chats();
  let userId: string | undefined;
  try {
    const { profile } = await profiles().getProfile({
      by: { case: "handle", value: handle.trim().replace(/^@/, "") },
    });
    userId = profile?.user?.id;
  } catch (error) {
    if (errorReason(error) !== "USER_NOT_FOUND") throw error;
  }
  return userId ? chat.addModerator({ channelId, userId }) : null;
}

/**
 * Adds or removes one banned word and returns the words as stored. The server replaces the whole
 * list, so it is read right before: a list that was never read, or that another device or a
 * moderator's screen shows out of date, must not take the other words with it.
 */
export async function changeBannedWords(
  chats: Chats,
  channelId: string,
  change: { add: string } | { remove: string },
): Promise<string[]> {
  const chat = chats();
  const { words } = await chat.getBannedWords({ channelId });
  const next =
    "add" in change
      ? [...words.filter((word) => word !== change.add), change.add]
      : words.filter((word) => word !== change.remove);
  return (await chat.setBannedWords({ channelId, words: next })).words;
}
