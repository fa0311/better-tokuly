import { type common, errorReason, type identity, type live } from "@tokuly/api";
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

/** Adds or removes one banned word and returns the channel's words as stored. */
export async function changeBannedWords(
  chats: Chats,
  channelId: string,
  change: { add: string } | { remove: string },
): Promise<string[]> {
  const { words } =
    "add" in change
      ? await chats().addBannedWord({ channelId, word: change.add })
      : await chats().removeBannedWord({ channelId, word: change.remove });
  return words;
}

/** A channel whose chats the person keeps in order: their own, or one they were appointed for. */
export interface ModerationChannel {
  summary: common.ChannelSummary;
  /** The streamer's: moderators, banned words and raids are theirs to change, not a moderator's. */
  own: boolean;
}

interface Read {
  isPending: boolean;
  isFetching: boolean;
  isLoadingError: boolean;
}

/**
 * What the moderation page shows: the channel asked for (by its address), else the one the studio
 * works on, else the first. A channel asked for that is not in the lists yet is waited for while
 * they are read, so nobody acts on another channel than the one they came for.
 */
export function moderationPage<Own extends Read, Moderated extends Read>({
  own,
  ownChannels,
  moderated,
  moderatedChannels,
  asked,
  studioChannelId,
}: {
  own: Own;
  ownChannels: readonly { summary?: common.ChannelSummary | undefined }[];
  moderated: Moderated;
  moderatedChannels: readonly common.ChannelSummary[];
  asked: string | undefined;
  studioChannelId: string | undefined;
}):
  | { state: "pending" }
  | { state: "none" }
  | { state: "failed"; query: Own | Moderated }
  | {
      state: "channel";
      channel: ModerationChannel;
      channels: ModerationChannel[];
      /** The list of moderated channels could not be read: what is shown may lack some. */
      incomplete: boolean;
    } {
  const channels: ModerationChannel[] = [
    ...ownChannels.flatMap(({ summary }) => (summary ? [{ summary, own: true }] : [])),
    ...moderatedChannels.map((summary) => ({ summary, own: false })),
  ];
  const find = (id: string | undefined) =>
    id ? channels.find(({ summary }) => summary.id === id) : undefined;
  const wanted = find(asked);
  if (!wanted) {
    if (own.isPending || moderated.isPending) return { state: "pending" };
    if (own.isLoadingError) return { state: "failed", query: own };
    if (moderated.isLoadingError && (asked || channels.length === 0))
      return { state: "failed", query: moderated };
    if (asked && (own.isFetching || moderated.isFetching)) return { state: "pending" };
  }
  const channel = wanted ?? find(studioChannelId) ?? channels[0];
  if (!channel) return { state: "none" };
  return { state: "channel", channel, channels, incomplete: moderated.isLoadingError };
}
