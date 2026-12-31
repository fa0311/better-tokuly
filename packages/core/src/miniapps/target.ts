import type { QueryClient } from "@tanstack/query-core";
import { type chat, type common, type community, notThere } from "@tokuly/api";
import type { Answers } from "../answers";
import { storeCreated } from "../chat";
import { postedAnswer, postReply, type SlowPosts } from "../community";
import { COMMUNITY_ANSWERS } from "../community/answers";
import { MINIAPPS_ANSWERS } from "./answers";
import type { MiniAppPlace } from "./model";

/** A place on its way from the server, as TanStack Query has it. */
interface Read<T> {
  data: T | null | undefined;
  error: unknown;
  isLoading: boolean;
  failureCount: number;
}

/** Where the card of a mini app goes: the place it was opened from (`MiniAppPlace`), as its host reads it. */
export interface Target<Query> {
  kind: MiniAppPlace["kind"];
  /** Read for the first time: what the mini app is told of it at `hello` is not known yet. */
  reading: boolean;
  /**
   * The person may post there, by the rules of its own field. Unread it counts as true: sending a card says for
   * itself what stopped it.
   */
  mayPost: boolean;
  /** What it is called; empty until it is known. */
  name: string;
  /** Who posts there goes by a nickname. */
  anonymous: boolean;
  /** For the line that says that it could not be read. */
  query: Query;
  /**
   * Posts a card, and hands back what says that it is there; `undefined` when nothing came of it for this account.
   * `clientId`: the card's, made once.
   */
  post(card: common.MiniAppCard, clientId: string): Promise<(() => void) | undefined>;
}

/** What a client brings: both queries (only that of the place's kind asks anything), and its calls. */
interface Client<Conversation, Thread> {
  queryClient: QueryClient;
  say<Key extends string>(table: Answers<Key>, key: Key): void;
  conversation: Conversation;
  /** What this client calls a conversation. */
  nameOf(conversation: chat.Conversation): string;
  sendMessage(request: {
    conversationId: string;
    clientId: string;
    miniAppCard: common.MiniAppCard;
  }): Promise<{ message?: chat.Message } | undefined>;
  thread: Thread;
  /** The thread's channel and community where the client keeps the wait of slow mode, and where it keeps it. */
  channel?: community.Channel | undefined;
  community?: community.Community | undefined;
  slowed(posts: SlowPosts): void;
  createReply(request: {
    threadId: string;
    miniAppCard: common.MiniAppCard;
  }): Promise<{ reply?: community.Reply } | undefined>;
}

/** The place's ID, where it is of that kind: what each of the two queries asks for. */
export const placeId = (place: MiniAppPlace | undefined, kind: MiniAppPlace["kind"]): string =>
  place?.kind === kind ? place.id : "";

/** A read that failed is tried again without anybody waiting for it. */
const reading = ({ isLoading, failureCount }: Read<unknown>) => isLoading && failureCount === 0;

/** Where a card goes from a mini app opened from `place`: the one rule of every host. */
export function targetOf<
  Conversation extends Read<chat.Conversation>,
  Thread extends Read<community.Thread>,
>(
  place: MiniAppPlace | undefined,
  client: Client<Conversation, Thread>,
): Target<Conversation | Thread> | undefined {
  const { queryClient, say, conversation, thread } = client;
  if (!place) return undefined;
  if (place.kind === "conversation")
    return {
      kind: "conversation",
      reading: reading(conversation),
      // One the person cannot see is no conversation at all.
      mayPost: !notThere(conversation.error),
      name: conversation.data ? client.nameOf(conversation.data) : "",
      anonymous: false,
      query: conversation,
      post: async (miniAppCard, clientId) => {
        const sent = await client.sendMessage({ conversationId: place.id, clientId, miniAppCard });
        if (!sent) return undefined;
        if (sent.message) storeCreated(queryClient, sent.message);
        return () => say(MINIAPPS_ANSWERS, "share.done");
      },
    };
  const { data } = thread;
  return {
    kind: "thread",
    reading: reading(thread),
    mayPost: data === undefined ? !notThere(thread.error) : (data?.viewer?.canReply ?? false),
    name: data?.title ?? "",
    anonymous: Boolean(data?.pseudonym),
    query: thread,
    post: async (miniAppCard) => {
      if (!data) throw new Error("the thread is not read");
      const reply = await postReply(
        queryClient,
        { thread: data, community: client.community, channel: client.channel },
        () => client.createReply({ threadId: data.id, miniAppCard }),
        client.slowed,
      );
      return reply && (() => say(COMMUNITY_ANSWERS, postedAnswer(reply, "reply")));
    },
  };
}
