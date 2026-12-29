import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { newsQueries, sendFeedback } from "@tokuly/core/news";
import { toast } from "sonner";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";

export const newsClient = () => api().service(feed.NewsService);
export const newsAdminClient = () => api().service(feed.NewsAdminService);

/** The sources articles come from (for filters and the sources page). */
export const useNewsSources = () => useQuery(newsQueries.sources(newsClient));

/** The reader's interests and the tags most common among recent articles. */
export const useNewsTags = (limit = 20) => useQuery(newsQueries.tags(newsClient, limit));

/** Whether the signed-in reader lets their clicks train the recommendations. */
export const useNewsTrainingConsent = () => useQuery(newsQueries.training(newsClient));

// ───────────────────────────── Reading and feedback ─────────────────────────────

/** "More like this" / "less like this" (`sendFeedback`). */
export function useFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      article,
      feedback,
    }: {
      article: feed.NewsArticle;
      feedback: feed.NewsFeedback;
    }) => sendFeedback(queryClient, newsClient(), article, feedback),
    onError: (error) => toast.error(errorMessage(error, { namespace: "news" })),
  });
}
