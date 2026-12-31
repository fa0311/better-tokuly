import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { create, feed } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { newsKeys } from "./keys";
import { recordClick, sendFeedback } from "./reading";

const { MORE, LESS } = feed.NewsFeedback;
function setUp(answer: () => Promise<object>) {
  const queryClient = new QueryClient();
  const article = create(feed.NewsArticleSchema, { id: "a", feedback: LESS });
  queryClient.setQueryData(newsKeys.article("a"), { article });
  queryClient.setQueryData(newsKeys.tags, {});
  const client = { recordNewsClick: vi.fn(answer), sendNewsFeedback: vi.fn(answer) } as never;
  const shown = () =>
    queryClient.getQueryData<{ article: feed.NewsArticle }>(newsKeys.article("a"))?.article;
  const tagsStale = () => queryClient.getQueryState(newsKeys.tags)?.isInvalidated;
  return { queryClient, client, article, shown, tagsStale };
}

it("marks an opened article read, and the reader's interests are read again the first time only", async () => {
  const first = setUp(async () => ({}));
  await recordClick(first.queryClient, first.client, { id: "a", clicked: false });
  expect(first.shown()?.clicked).toBe(true);
  expect(first.tagsStale()).toBe(true);
  const again = setUp(async () => ({}));
  await recordClick(again.queryClient, again.client, { id: "a", clicked: true });
  expect(again.tagsStale()).toBe(false);
});

it("says nothing when an opened article could not be recorded", async () => {
  const { queryClient, client, tagsStale } = setUp(() => Promise.reject(new Error("offline")));
  await recordClick(queryClient, client, { id: "a", clicked: false });
  expect(tagsStale()).toBe(false);
});

it("leaves the tags on screen as they are when feedback is given, and has them read where they open next", async () => {
  const { queryClient, client, article } = setUp(async () => ({}));
  const read = vi.fn(async () => ({}));
  const tags = { queryKey: newsKeys.tags, queryFn: read, staleTime: Number.POSITIVE_INFINITY };
  const close = new QueryObserver(queryClient, tags).subscribe(() => {});
  await sendFeedback(queryClient, client, article, MORE);
  expect(read).not.toHaveBeenCalled();
  close();
  new QueryObserver(queryClient, tags).subscribe(() => {})();
  expect(read).toHaveBeenCalledOnce();
});

it("shows feedback at once and puts the old one back when it is refused", async () => {
  const kept = setUp(async () => ({}));
  await sendFeedback(kept.queryClient, kept.client, kept.article, MORE);
  expect(kept.shown()?.feedback).toBe(MORE);
  expect(kept.tagsStale()).toBe(true);
  const refused = setUp(async () => {
    expect(refused.shown()?.feedback).toBe(MORE);
    throw new Error("no");
  });
  await expect(
    sendFeedback(refused.queryClient, refused.client, refused.article, MORE),
  ).rejects.toThrow("no");
  expect(refused.shown()?.feedback).toBe(LESS);
});
