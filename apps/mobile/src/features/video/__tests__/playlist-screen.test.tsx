import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, video } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { PlaylistScreen } from "../playlist-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: jest.fn(() => true),
}));
jest.mock("expo-router", () => ({
  useLocalSearchParams: () => ({}),
  router: { push: jest.fn() },
  Stack: { Screen: () => null },
}));

const clip = (id: string, title: string) =>
  create(video.PlaylistItemSchema, { video: { id, shortId: id, title } });

/** A playlist of three videos, of `kind`, owned by the viewer or not; every move it was sent. */
function playlist(
  kind: video.PlaylistKind,
  isOwner: boolean,
  visibility = common.Visibility.PRIVATE,
) {
  const moves: Record<string, string>[] = [];
  const services = {
    getPlaylist: async () => ({
      playlist: {
        id: "pl1",
        shortId: "pl1",
        name: "おきにいり",
        kind,
        isOwner,
        itemCount: 3,
        visibility,
      },
    }),
    listComments: async () => ({ comments: [], commentsEnabled: true, page: {} }),
    listPlaylistItems: async () => ({
      items: [clip("a", "ひとつめ"), clip("b", "ふたつめ"), clip("c", "みっつめ")],
    }),
    movePlaylistItem: async (request: Record<string, string>) => {
      moves.push(request);
      return {};
    },
  };
  const object = { service: () => services };
  jest.mocked(api).mockReturnValue(object as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: object as never });
  return moves;
}

async function show() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <PlaylistScreen playlistId="pl1" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByText("みっつめ");
}

describe("PlaylistScreen order", () => {
  it("moves a video of the owner's own playlist after its new neighbour", async () => {
    const moves = playlist(video.PlaylistKind.CUSTOM, true);
    await show();
    fireEvent(screen.getByTestId("playlist-items-c"), "accessibilityAction", {
      nativeEvent: { actionName: "earlier" },
    });
    await waitFor(() =>
      expect(moves).toEqual([{ playlistId: "pl1", videoId: "c", afterVideoId: "a" }]),
    );
    // The new order is drawn once the cache's change reaches the screen.
    await waitFor(() =>
      expect(screen.getAllByText(/つめ$/).map((node) => node.props.children)).toEqual([
        "ひとつめ",
        "みっつめ",
        "ふたつめ",
      ]),
    );
  });

  it("moves a video to the front with no neighbour before it", async () => {
    const moves = playlist(video.PlaylistKind.CUSTOM, true);
    await show();
    fireEvent(screen.getByTestId("playlist-items-b"), "accessibilityAction", {
      nativeEvent: { actionName: "earlier" },
    });
    await waitFor(() =>
      expect(moves).toEqual([{ playlistId: "pl1", videoId: "b", afterVideoId: "" }]),
    );
  });

  it("does not reorder someone else's playlist, or the liked videos", async () => {
    playlist(video.PlaylistKind.CUSTOM, false);
    await show();
    expect(screen.queryByTestId("playlist-items-a")).toBeNull();
    playlist(video.PlaylistKind.LIKED, true);
    await show();
    expect(screen.queryByTestId("playlist-items-a")).toBeNull();
  });

  it("takes comments on a playlist others can see, as on the web", async () => {
    playlist(video.PlaylistKind.CUSTOM, false, common.Visibility.PUBLIC);
    await show();
    expect(await screen.findByTestId("comment-thread")).toBeOnTheScreen();
  });

  it("keeps a private playlist without comments", async () => {
    playlist(video.PlaylistKind.CUSTOM, false);
    await show();
    expect(screen.queryByTestId("comment-thread")).toBeNull();
  });
});
