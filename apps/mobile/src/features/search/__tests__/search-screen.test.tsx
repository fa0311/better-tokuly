import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, notes, search, social } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { SearchScreen, type SearchStart } from "../search-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const K = search.SearchKind;

const hit = (kind: search.SearchKind, id: string, title: string, fields: object = {}) =>
  create(search.SearchHitSchema, { kind, id, title, extraJson: "{}", ...fields });

const user = create(common.UserSummarySchema, { id: "u2", handle: "momo", displayName: "もも" });

/** The search API as the server answers it, with what the screen asked. */
function server() {
  const asked: search.SearchRequest[] = [];
  const forgotten: string[] = [];
  const places: { query: string }[] = [];
  const history = { cleared: false };
  let recent = [
    create(search.RecentSearchSchema, { id: "r1", query: "カフェ" }),
    create(search.RecentSearchSchema, { id: "r2", query: "文化祭" }),
  ];
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listRecentSearches: async () => ({ searches: recent, historyPaused: false }),
      getTrending: async () => ({ queries: [{ query: "テスト", rank: 1 }] }),
      deleteRecentSearch: async ({ id }: { id: string }) => {
        forgotten.push(id);
        recent = recent.filter((item) => item.id !== id);
        return {};
      },
      clearRecentSearches: async () => {
        history.cleared = true;
        recent = [];
        return {};
      },
      searchPlaces: async (request: { query: string }) => {
        places.push(request);
        return { results: [{ place: { id: "p1", name: "カフェ" }, name: "カフェ", address: "" }] };
      },
      suggest: async () => ({ completions: [], hits: [] }),
      listTrendingHashtags: async () => ({
        hashtags: [create(notes.TrendingHashtagSchema, { hashtag: { tag: "さんぽ" } })],
      }),
      listSuggestions: async () => ({
        suggestions: [create(social.SuggestionSchema, { user, mutualFriendCount: 2 })],
      }),
      search: async (request: search.SearchRequest) => {
        asked.push(request);
        if (request.query === "なにもない") return { hits: [], counts: [] };
        const hits =
          request.kind === K.NOTE
            ? [hit(K.NOTE, "n1", "さくらのノート")]
            : [
                hit(K.USER, "u1", "さくら", { extraJson: '{"handle":"sakura"}' }),
                hit(K.HASHTAG, "h1", "#さくら", { extraJson: '{"tag":"さくら"}' }),
              ];
        return {
          hits,
          page: { nextCursor: "" },
          counts: [
            { kind: K.USER, count: 1n },
            { kind: K.NOTE, count: 1n },
            { kind: K.HASHTAG, count: 1n },
          ],
        };
      },
    }),
  } as never);
  return { asked, forgotten, history, places };
}

async function show(start: SearchStart = {}) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <SearchScreen start={start} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("SearchScreen", () => {
  it("shows recent searches and trends, and forgets one", async () => {
    const { forgotten } = server();
    await show();
    expect(await screen.findByText("カフェ")).toBeOnTheScreen();
    expect(await screen.findByText("テスト")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("search-recent:r1-forget"));
    await waitFor(() => expect(screen.queryByText("カフェ")).not.toBeOnTheScreen());
    expect(forgotten).toEqual(["r1"]);
  });

  it("clears the history of the account that tapped, even if another is signed in by the confirmation", async () => {
    const tapped = server();
    await show();
    await fireEvent.press(await screen.findByTestId("search-history-clear"));
    const other = server();
    await answerNextConfirm(true);
    await waitFor(() => expect(tapped.history.cleared).toBe(true));
    expect(other.history.cleared).toBe(false);
  });

  it("remembers what was typed, opens people and searches a tag", async () => {
    const { asked } = server();
    await show();
    await fireEvent.changeText(screen.getByTestId("search-input"), "さくら");
    await fireEvent(screen.getByTestId("search-input"), "submitEditing");
    expect(await screen.findByText("さくら")).toBeOnTheScreen();
    expect(asked[0]).toMatchObject({ query: "さくら", kind: K.UNSPECIFIED, skipHistory: false });

    // Only the kinds with matches get a tab.
    await fireEvent.press(screen.getByTestId("search-kind-notes"));
    expect(await screen.findByText("さくらのノート")).toBeOnTheScreen();
    expect(screen.queryByTestId("search-kind-videos")).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("search-kind-all"));

    await fireEvent.press(await screen.findByTestId("search-hit-u1"));
    expect(router.push).toHaveBeenCalledWith("/u/sakura");

    await fireEvent.press(screen.getByTestId("search-hit-h1"));
    await waitFor(() =>
      expect(asked.at(-1)).toMatchObject({ query: "#さくら", skipHistory: false }),
    );
  });

  it("shows areas and settings at once, and what the server finds in its own sections", async () => {
    server();
    await show();
    await fireEvent.changeText(screen.getByTestId("search-input"), "通知");
    // Before any answer of the server, and every section has its place already.
    expect(screen.getByTestId("search-app-settings-notifications")).toBeOnTheScreen();
    for (const id of ["app", "people", "places", "communities", "posts", "search"])
      expect(screen.getByTestId(`search-section-${id}`)).toBeOnTheScreen();
    expect(screen.getByTestId("search-submit")).toBeOnTheScreen();
  });

  it("asks for the places around where the map looks when it is opened from there", async () => {
    const { places } = server();
    await show({ near: { lat: 35.66, lng: 139.7 } });
    await fireEvent.changeText(screen.getByTestId("search-input"), "カフェ");
    await fireEvent.press(await screen.findByTestId("search-place-p1"));
    expect(places[0]).toMatchObject({ query: "カフェ", near: { lat: 35.66, lng: 139.7 } });
    expect(router.push).toHaveBeenLastCalledWith("/map?place=p1");
  });

  it("offers hot tags and people one may know before typing", async () => {
    server();
    await show();
    expect(await screen.findByTestId("explore-person-momo")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("explore-tag-さんぽ"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/notes/tag/[tag]",
      params: { tag: "さんぽ" },
    });
  });

  it("orders the results, keeps to one person's and to tags, and lifts each again", async () => {
    const { asked } = server();
    await show({ query: "さくら", owner: "u9" });
    await fireEvent.press(await screen.findByTestId("search-sort-newest"));
    await waitFor(() =>
      expect(asked.at(-1)).toMatchObject({ sort: search.SearchSort.NEWEST, ownerId: "u9" }),
    );
    await fireEvent.press(screen.getByTestId("search-tags-only"));
    await waitFor(() =>
      expect(asked.at(-1)).toMatchObject({
        query: "#さくら",
        sort: search.SearchSort.NEWEST,
        ownerId: "u9",
        skipHistory: true,
      }),
    );
    await fireEvent.press(screen.getByTestId("search-owner-clear"));
    await waitFor(() => expect(asked.at(-1)).toMatchObject({ query: "#さくら", ownerId: "" }));
  });

  it("offers other searches when nothing is found", async () => {
    const { asked } = server();
    await show({ query: "なにもない" });
    await fireEvent.press(await screen.findByTestId("search-idea-テスト"));
    await waitFor(() => expect(asked.at(-1)).toMatchObject({ query: "テスト" }));
  });

  it("does not remember a search opened from a link", async () => {
    const { asked } = server();
    await show({ query: "さくら", kind: K.NOTE });
    expect(await screen.findByText("さくらのノート")).toBeOnTheScreen();
    expect(asked.every((request) => request.skipHistory)).toBe(true);

    // Asked for by the person after all, the same query is sent again to be remembered.
    await fireEvent(screen.getByTestId("search-input"), "submitEditing");
    await waitFor(() =>
      expect(asked.at(-1)).toMatchObject({
        query: "さくら",
        kind: K.UNSPECIFIED,
        skipHistory: false,
      }),
    );
  });
});
