import { chat } from "@tokuly/api";
import type { ClientSource } from "../query";
import { chatKeys } from "./keys";
import { isSecret } from "./model";
import { personId } from "./person";

/**
 * What only the pages of a conversation read: its members and what was shared in it. An entry of its own
 * (`@tokuly/core/chat/contents`): what an app holds from its start on needs none of it.
 */

interface Read {
  pageParam: string;
  signal?: AbortSignal;
}

const MEMBER_PAGE = 100;
const MEDIA_PAGE = 30;

/** The members of a conversation (owner first, then admins, then by join time), paged. */
export const membersQuery = (
  client: ClientSource<typeof chat.ConversationService>,
  conversationId: string,
) => ({
  queryKey: chatKeys.members(conversationId),
  queryFn: ({ pageParam, signal }: Read) =>
    client().listMembers(
      { conversationId, page: { cursor: pageParam, limit: MEMBER_PAGE } },
      { signal },
    ),
  initialPageParam: "",
  getNextPageParam: (last: chat.ListMembersResponse) => last.page?.nextCursor || undefined,
});

/** Whether a secret talk has more people than it brings along, so that they are to be read (`membersQuery`). */
export const hasMoreMembers = (conversation: chat.Conversation | undefined): boolean =>
  conversation !== undefined &&
  isSecret(conversation) &&
  conversation.memberCount > conversation.members.length;

/**
 * Everybody in a secret talk, as far as they are known: a group brings its first few members, and who a
 * device or an answer belongs to may be any of them (`pages`, once they are read).
 */
export function everybodyIn(
  members: readonly chat.Person[],
  pages: readonly chat.ListMembersResponse[] | undefined,
): chat.Person[] {
  const listed = (pages ?? []).flatMap((page) => page.members.flatMap(({ user }) => user ?? []));
  // Who came since that was read is among the first few, or in the next reading.
  return [...new Map([...listed, ...members].map((person) => [personId(person), person])).values()];
}

/** The lists what was shared in a conversation is in. */
export type MediaTab = "visual" | "audio" | "files";

export const MEDIA_TABS: readonly MediaTab[] = ["visual", "audio", "files"];

const MEDIA_FILTER: Record<MediaTab, chat.SharedMediaFilter> = {
  visual: chat.SharedMediaFilter.VISUAL,
  audio: chat.SharedMediaFilter.AUDIO,
  files: chat.SharedMediaFilter.FILES,
};

/** What was shared in a conversation: photos and videos, voice messages, or files, newest first, paged. */
export const sharedMediaQuery = (
  client: ClientSource<typeof chat.MessageService>,
  conversationId: string,
  tab: MediaTab,
) => ({
  queryKey: chatKeys.media(conversationId, MEDIA_FILTER[tab]),
  queryFn: ({ pageParam, signal }: Read) =>
    client().listSharedMedia(
      { conversationId, filter: MEDIA_FILTER[tab], page: { cursor: pageParam, limit: MEDIA_PAGE } },
      { signal },
    ),
  initialPageParam: "",
  getNextPageParam: (last: chat.ListSharedMediaResponse) => last.page?.nextCursor || undefined,
});
