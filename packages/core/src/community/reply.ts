import type { QueryClient } from "@tanstack/query-core";
import { community } from "@tokuly/api";
import { storeReplied } from "./cache";
import { afterPost, type SlowPosts } from "./slow-mode";

/**
 * Posts a reply in a thread, from its reply field or by a mini app opened there (`send` is the client's call): it is
 * in the loaded lists then, and `slowed` hears the wait of slow mode where the channel is known. What stopped it is
 * thrown; `undefined` when nothing came of it for this account.
 */
export async function postReply(
  queryClient: QueryClient,
  {
    thread,
    community: c,
    channel,
  }: {
    thread: community.Thread;
    community?: community.Community | undefined;
    channel?: community.Channel | undefined;
  },
  send: () => Promise<{ reply?: community.Reply } | undefined>,
  slowed: (posts: SlowPosts) => void,
): Promise<community.Reply | undefined> {
  const waits = (refused?: unknown) => {
    if (c && channel) slowed(afterPost(c, channel, Date.now(), refused));
  };
  try {
    const answer = await send();
    if (!answer) return undefined;
    waits();
    if (answer.reply) storeReplied(queryClient, thread, answer.reply);
    return answer.reply;
  } catch (error) {
    waits(error);
    throw error;
  }
}

/** What is said of a post the server took (`COMMUNITY_ANSWERS`): it may wait for the staff first. */
export const postedAnswer = (
  { state }: { state: community.PostState },
  what: "thread" | "reply",
) =>
  state === community.PostState.HIDDEN
    ? "compose.held"
    : what === "thread"
      ? "compose.posted"
      : "compose.replied";
