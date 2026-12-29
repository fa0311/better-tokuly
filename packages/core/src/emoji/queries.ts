import type { emoji } from "@tokuly/api";
import { type ClientSource, nextCursor } from "../query";
import { toCatalogEmoji } from "./catalog";
import { emojiKeys } from "./keys";

type Emoji = ClientSource<typeof emoji.EmojiService>;

/** The most emoji a deck holds. */
export const DECK_MAX = 100;

/** The person as a submitter: whether their emoji skip review, how many wait, and the limits. */
export const submitterQuery = (client: ClientSource<typeof emoji.EmojiSubmissionService>) => ({
  queryKey: emojiKeys.submitter,
  queryFn: async () => (await client().getSubmitterProfile({})).profile ?? null,
});

/** Query options of the emoji domain. Each app adds `enabled` and its hooks around them. */
export const emojiQueries = {
  /** The caller's reaction deck: the emoji they pinned, in their order (the server's default until they save one). */
  deck: (client: Emoji) => ({
    queryKey: emojiKeys.deck,
    queryFn: () => client().getDeck({}),
    staleTime: 5 * 60_000,
  }),

  /**
   * The emoji the caller used last, most recent first. Read again whenever a
   * screen that shows them opens: other features record uses on the server
   * (a message sent, a reaction given) without this cache hearing of it.
   */
  recent: (client: Emoji) => ({
    queryKey: emojiKeys.recent,
    queryFn: async () => (await client().listRecentEmoji({})).items,
    refetchOnMount: "always" as const,
  }),

  /** The server's search of the catalogue: equal matches by popularity. The empty category is "without one". */
  search: (client: Emoji, query: string, category: string | undefined) => ({
    queryKey: emojiKeys.search(query, category),
    queryFn: async () =>
      (await client().searchEmoji({ query, category, limit: 100 })).emojis.map(toCatalogEmoji),
  }),

  /** What everyone uses the most. */
  popular: (client: Emoji) => ({
    queryKey: emojiKeys.popular,
    queryFn: async () =>
      (await client().listPopularEmoji({ limit: 100 })).emojis.map(toCatalogEmoji),
  }),

  /** The catalogue, newest first. */
  newest: (client: Emoji) => ({
    queryKey: emojiKeys.newest,
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listNewestEmoji({ page: { limit: 60, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** The emoji in the catalogue one person made, newest first. */
  author: (client: Emoji, userId: string) => ({
    queryKey: emojiKeys.author(userId),
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listAuthorEmoji({ userId, page: { limit: 60, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** One emoji with author, licence and review state; `nameOrId` may carry colons. */
  detail: (client: Emoji, nameOrId: string) => ({
    queryKey: emojiKeys.detail(nameOrId),
    queryFn: async () => (await client().getEmoji({ emoji: nameOrId })).emoji ?? null,
  }),
};
