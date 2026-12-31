import type { QueryClient } from "@tanstack/query-core";
import type { feed } from "@tokuly/api";
import type { ClientSource } from "../query";
import { markRead, patchArticle } from "./cache";
import { newsKeys } from "./keys";

type News = ReturnType<ClientSource<typeof feed.NewsService>>;

/**
 * Tells the API that the reader opened an article; the lists mark it as read at once. The first time, it raises
 * their interest in the article's tags. Failing to record is not the reader's problem: nothing is thrown.
 */
export async function recordClick(
  queryClient: QueryClient,
  client: News,
  article: Pick<feed.NewsArticle, "id" | "clicked">,
): Promise<void> {
  markRead(queryClient, article.id);
  try {
    await client.recordNewsClick({ articleId: article.id });
  } catch {
    return;
  }
  if (!article.clicked) void queryClient.invalidateQueries({ queryKey: newsKeys.tags });
}

/**
 * "More like this" and "less like this" (`toggledFeedback` takes one back): shown at once, and put back when it is
 * refused, which is thrown on.
 */
export async function sendFeedback(
  queryClient: QueryClient,
  client: News,
  article: Pick<feed.NewsArticle, "id" | "feedback">,
  feedback: feed.NewsFeedback,
): Promise<void> {
  const show = (shown: feed.NewsFeedback) =>
    patchArticle(queryClient, article.id, (current) => ({ ...current, feedback: shown }));
  show(feedback);
  try {
    await client.sendNewsFeedback({ articleId: article.id, feedback });
  } catch (error) {
    show(article.feedback);
    throw error;
  }
  // Read again where they are opened next: the tags over the list this was pressed in stay as they are.
  void queryClient.invalidateQueries({ queryKey: newsKeys.tags, refetchType: "none" });
}
