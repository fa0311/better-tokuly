import type { QueryClient } from "@tanstack/query-core";
import type { feed, notes } from "@tokuly/api";
import { type Engagement, prefetchEngagement, type Subject } from "../engagement";
import { noteQuery } from "../notes/with-reactions";
import { type ClientSource, nextCursor } from "../query";
import { cardLook } from "./activity";
import { feedKeys } from "./keys";

const PAGE_SIZE = 30;

/**
 * What the viewer's friends have been doing, bursts collapsed into one card. A page is given out with the notes it
 * names and what people made of the rest, by the app's own loaders: a card that read them by itself would grow under
 * who reads the list. One that cannot be read holds nothing back; its card asks again and says so.
 */
export const friendsActivityQuery = (
  client: ClientSource<typeof feed.ActivityService>,
  kindPrefix: string,
  loadNote: (noteId: string) => Promise<notes.Note | null>,
  loadEngagement: (subject: Subject) => Promise<Engagement | null>,
) => ({
  queryKey: feedKeys.friends(kindPrefix),
  async queryFn(context: { pageParam: string; client: QueryClient }) {
    const page = { cursor: context.pageParam, limit: PAGE_SIZE };
    const answer = await client().listFriendsActivity({ kindPrefix, page });
    const looks = answer.cards.map(cardLook);
    await Promise.all([
      ...looks.flatMap((card) =>
        card.look === "note"
          ? [
              context.client.prefetchQuery({
                ...noteQuery(loadEngagement, card.noteId, loadNote),
                retry: false,
              }),
            ]
          : [],
      ),
      prefetchEngagement(
        context.client,
        loadEngagement,
        looks.flatMap((card) =>
          card.look === "picture" && card.takes
            ? [{ type: card.takes.type, id: card.takes.id }]
            : [],
        ),
      ),
    ]);
    return answer;
  },
  initialPageParam: "",
  getNextPageParam: nextCursor,
});
