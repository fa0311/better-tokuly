import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, feed } from "@tokuly/api";
import { newsKeys } from "@tokuly/core/news";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ArticleScreen } from "../article-screen";
import { InterestsScreen } from "../interests-screen";
import { NewsScreen } from "../news-screen";
import { SourcesScreen } from "../sources-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  useLocalSearchParams: () => ({}),
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), setParams: jest.fn() },
  Stack: { Screen: () => null },
}));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn(async () => ({})) }));

const source = create(feed.NewsSourceSchema, {
  id: "s1",
  name: "E2Eタイムズ",
  siteUrl: "https://times.example/",
  language: "ja",
});
const article = create(feed.NewsArticleSchema, {
  id: "a1",
  title: "文化祭の準備がはじまった",
  summary: "くわしくは本文で！",
  url: "https://times.example/articles/1",
  tags: ["school", "festival"],
  source,
  clickCount: 2n,
});
const other = create(feed.NewsArticleSchema, {
  id: "a2",
  title: "放課後カフェの新メニュー",
  url: "https://times.example/articles/2",
  tags: ["school"],
  source,
});

/**
 * Two accounts' news services: `api()` is whoever is signed in now, the
 * account's own client is the one captured. `switchOnWrite` switches to
 * the other account while a write is on its way; `failWrites` refuses it.
 */
function newsOf({ switchOnWrite = false, failWrites = false } = {}) {
  held.splice(0);
  let switched = false;
  const written: { client: "account" | "now"; name: string; request: unknown }[] = [];
  const service = (client: "account" | "now") => ({
    listNews: async () =>
      create(feed.ListNewsResponseSchema, { articles: [article, other], recommended: true }),
    listNewsTags: async () =>
      create(feed.ListNewsTagsResponseSchema, {
        interests: [create(feed.NewsInterestSchema, { tag: "school", score: 0.8 })],
        popular: [create(feed.NewsTagCountSchema, { tag: "festival", articleCount: 3 })],
      }),
    getNewsTrainingConsent: async () => ({ consent: { enabled: false } }),
    setNewsTrainingConsent: async (request: { enabled: boolean }) => {
      written.push({ client, name: "training", request });
      if (switchOnWrite) switched = true;
      return { consent: { enabled: request.enabled } };
    },
    resetNewsInterests: async (request: unknown) => {
      written.push({ client, name: "reset", request });
      if (switchOnWrite) switched = true;
      return {};
    },
    listNewsSources: async () => create(feed.ListNewsSourcesResponseSchema, { sources: [source] }),
    getNewsArticle: async ({ articleId }: { articleId: string }) => {
      if (articleId === "gone") throw new ConnectError("gone", Code.NotFound);
      return create(feed.GetNewsArticleResponseSchema, {
        article: articleId === "a1" ? article : other,
      });
    },
    recordNewsClick: async (request: unknown) => {
      written.push({ client, name: "click", request });
      if (switchOnWrite) switched = true;
      return {};
    },
    sendNewsFeedback: async (request: unknown) => {
      written.push({ client, name: "feedback", request });
      if (switchOnWrite) switched = true;
      if (failWrites) {
        await new Promise((resolve) => held.push(resolve));
        throw new ConnectError("down", Code.Unavailable);
      }
      return {};
    },
  });
  jest.mocked(api).mockReturnValue({ service: () => service("now") } as never);
  jest.mocked(currentAccount).mockReturnValue({
    sessionId: "s1",
    userId: "me",
    api: { service: () => service("account") } as never,
  });
  jest.mocked(isActive).mockImplementation(() => !switched);
  return written;
}

/** Refused writes wait here until the test lets them through. */
const held: ((value: unknown) => void)[] = [];
const release = () =>
  act(async () => {
    for (const resolve of held.splice(0)) resolve(undefined);
  });

const newCache = () => testQueryClient({ defaultOptions: { queries: { retry: false } } });

async function show(children: ReactNode, cache = newCache()) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={cache}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
  return cache;
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("the list", () => {
  it("shows the articles and filters them by a tag chip, an interest first", async () => {
    newsOf();
    await show(<NewsScreen params={{}} />);
    expect(await screen.findByText(article.title)).toBeTruthy();
    expect(screen.getByLabelText("#school 興味あり")).toBeTruthy();
    await fireEvent.press(await screen.findByTestId("news-chip-school"));
    expect(router.setParams).toHaveBeenCalledWith({ tag: "school" });
  });

  it("leaves a tag chosen from the chips where it was pressed, and puts the one it was opened with first", async () => {
    newsOf();
    const chips = () =>
      screen.getAllByTestId(/^news-chip-/).map((chip) => chip.props.testID as string);
    const queryClient = newCache();
    const list = (tag?: string) => (
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 320, height: 640 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <QueryClientProvider client={queryClient}>
          <NewsScreen params={{ tag }} />
        </QueryClientProvider>
      </SafeAreaProvider>
    );
    await render(list());
    await screen.findByTestId("news-chip-festival");
    expect(chips()).toEqual(["news-chip-school", "news-chip-festival"]);
    await screen.rerender(list("festival"));
    expect(chips()).toEqual(["news-chip-school", "news-chip-festival"]);
    await screen.rerender(list("elsewhere"));
    expect(chips()).toEqual(["news-chip-elsewhere", "news-chip-school", "news-chip-festival"]);
  });

  it("offers to lift the filters when a filtered list is empty", async () => {
    newsOf();
    jest.mocked(api).mockReturnValue({
      service: () => ({
        listNews: async () => create(feed.ListNewsResponseSchema, { articles: [] }),
        listNewsTags: async () => create(feed.ListNewsTagsResponseSchema, {}),
        listNewsSources: async () => create(feed.ListNewsSourcesResponseSchema, {}),
      }),
    } as never);
    await show(<NewsScreen params={{ tag: "nothing" }} />);
    await fireEvent.press(await screen.findByTestId("news-clear-filters"));
    expect(router.setParams).toHaveBeenCalledWith({
      tag: undefined,
      source: undefined,
      lang: undefined,
    });
  });

  it("leads to its sources and the interests from beside its tabs", async () => {
    newsOf();
    await show(<NewsScreen params={{}} />);
    await fireEvent.press(await screen.findByTestId("news-sources"));
    expect(router.push).toHaveBeenCalledWith("/news/sources");
  });

  it("opens a source's own list from the sources screen", async () => {
    newsOf();
    await show(<SourcesScreen />);
    await fireEvent.press(await screen.findByTestId("news-source-s1"));
    expect(router.push).toHaveBeenCalledWith("/news?source=s1");
  });
});

describe("an article", () => {
  it("records the read once, as the account that opened it, and opens it in the browser", async () => {
    const written = newsOf();
    const cache = await show(<ArticleScreen articleId="a1" />);
    await fireEvent.press(await screen.findByTestId("news-read"));
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith(article.url);
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]).toMatchObject({ client: "account", name: "click" });
    expect(
      cache.getQueryData<{ article: feed.NewsArticle }>(newsKeys.article("a1"))?.article,
    ).toMatchObject({ clicked: true, clickCount: 3n });
  });

  it("sends feedback as the account, shows it at once and rolls it back when refused", async () => {
    const written = newsOf({ failWrites: true });
    await show(<ArticleScreen articleId="a1" />);
    await waitFor(() => expect(written).toHaveLength(1));
    await fireEvent.press(screen.getAllByTestId("news-feedback-more")[0]!);
    expect(await screen.findByText("りょうかい！似たニュースを増やすね")).toBeTruthy();
    await release();
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(written[1]).toMatchObject({ client: "account", name: "feedback" });
    // The roll-back and the alert happen in one tick; the screen shows it on the next render.
    await waitFor(() =>
      expect(screen.queryByText("りょうかい！似たニュースを増やすね")).toBeNull(),
    );
  });

  it("says nothing of a feedback refused after the account switched", async () => {
    const written = newsOf({ failWrites: true });
    await show(<ArticleScreen articleId="a1" />);
    await waitFor(() => expect(written).toHaveLength(1));
    jest.mocked(isActive).mockImplementation(() => written.length < 2);
    await fireEvent.press(screen.getAllByTestId("news-feedback-less")[0]!);
    await waitFor(() => expect(written).toHaveLength(2));
    await release();
    expect(said).not.toHaveBeenCalled();
  });

  it("has the comments' count beside the like, and what there is to report in its menu", async () => {
    newsOf();
    await show(<ArticleScreen articleId="a1" />);
    expect(await screen.findByTestId("news-comments")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("news-more"));
    await fireEvent.press(await screen.findByText("通報する"));
    expect(await screen.findByTestId("report-sheet")).toBeTruthy();
  });

  it("says when the article is gone", async () => {
    newsOf();
    await show(<ArticleScreen articleId="gone" />);
    expect(await screen.findByText("もう見られないみたい")).toBeTruthy();
  });
});

describe("the interests", () => {
  it("starts the recommendations over with the reads, as the account, after asking", async () => {
    const written = newsOf();
    const cache = await show(<InterestsScreen />);
    expect(await screen.findByTestId("news-interest-school")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("news-reset"));
    await fireEvent(await screen.findByTestId("news-reset-history"), "valueChange", true);
    expect(written).toHaveLength(0);
    await fireEvent.press(screen.getByTestId("news-reset-sheet-ok"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]).toMatchObject({
      client: "account",
      name: "reset",
      request: { clearHistory: true },
    });
    await waitFor(() => expect(said).toHaveBeenLastCalledWith("おすすめをリセットしたよ！"));
    expect(cache.getQueryState(newsKeys.tags)?.isInvalidated ?? true).toBe(true);
  });

  it("says nothing of a reset answered after the account switched", async () => {
    const written = newsOf({ switchOnWrite: true });
    await show(<InterestsScreen />);
    await fireEvent.press(await screen.findByTestId("news-reset"));
    await fireEvent.press(await screen.findByTestId("news-reset-sheet-ok"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(said).not.toHaveBeenCalled();
  });

  it("turns the training on as the account, and keeps the answer only while it is signed in", async () => {
    const written = newsOf();
    const cache = await show(<InterestsScreen />);
    await fireEvent(await screen.findByTestId("news-training"), "valueChange", true);
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]).toMatchObject({ client: "account", request: { enabled: true } });
    await waitFor(() =>
      expect(cache.getQueryData(newsKeys.training)).toMatchObject({ enabled: true }),
    );

    const late = newsOf({ switchOnWrite: true });
    const next = await show(<InterestsScreen />);
    await fireEvent(
      await screen.findAllByTestId("news-training").then((all) => all.at(-1)!),
      "valueChange",
      true,
    );
    await waitFor(() => expect(late).toHaveLength(1));
    expect(next.getQueryData(newsKeys.training)).toMatchObject({ enabled: false });
  });
});

describe("links", () => {
  it.each([
    ["/news", "/news"],
    ["/news?tag=school", "/news?tag=school"],
    ["/news/a1", "/news/a1"],
    ["/news/articles/a1", "/news/a1"],
    ["/news/sources", "/news/sources"],
  ])("opens %s at %s", (link, route) => {
    expect(screenFor(link)).toBe(route);
  });

  it("opens the interests here, and anything else on the web screen", () => {
    expect(screenFor("/news/interests")).toBe("/news/interests");
    expect(screenFor("/news/a1/comments")).toMatch(/^\/web\?/);
  });
});
