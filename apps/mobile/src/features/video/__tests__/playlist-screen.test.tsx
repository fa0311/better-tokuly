import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, video } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, pendingConfirms } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { PlaylistScreen } from "../playlist-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: jest.fn(() => true),
}));
jest.mock("expo-router", () => ({
  useLocalSearchParams: () => ({}),
  router: { push: jest.fn(), dismissTo: jest.fn() },
  Stack: {
    Screen: ({ options }: { options: { headerRight?(): React.ReactNode } }) =>
      options.headerRight?.() ?? null,
  },
}));

const clip = (id: string, title: string) =>
  create(video.PlaylistItemSchema, { video: { id, shortId: id, title } });

/** A playlist of three videos, of `kind`, owned by the viewer or not; every move it was sent. */
function playlist(
  kind: video.PlaylistKind,
  isOwner: boolean,
  visibility = common.Visibility.PRIVATE,
  methods: Record<string, unknown> = {},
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
    listMyChannels: async () => ({ channels: [] }),
    batchGetEngagement: async () => ({ engagements: [] }),
    ...methods,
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

/** An entry of the page's own menu. */
async function choose(entry: "edit" | "delete") {
  await fireEvent.press(screen.getByTestId("playlist-menu"));
  await fireEvent.press(await screen.findByTestId(`sheet-${entry}`));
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

describe("PlaylistScreen of its owner", () => {
  it("sends what the form says, with its audience and channel as they were", async () => {
    const updatePlaylist = jest.fn(async () => ({}));
    playlist(video.PlaylistKind.CUSTOM, true, common.Visibility.UNLISTED, { updatePlaylist });
    await show();
    await choose("edit");
    await fireEvent.changeText(await screen.findByTestId("playlist-form-title"), " よる ");
    await fireEvent.press(screen.getByTestId("playlist-form-save"));
    await waitFor(() =>
      expect(updatePlaylist).toHaveBeenCalledWith({
        playlistId: "pl1",
        title: "よる",
        description: "",
        visibility: common.Visibility.UNLISTED,
        channelId: "",
      }),
    );
  });

  it("asks before another audience chosen for it is closed over, not over an untouched form", async () => {
    playlist(video.PlaylistKind.CUSTOM, true, common.Visibility.UNLISTED);
    await show();
    await choose("edit");
    await screen.findByTestId("playlist-form-title");
    await fireEvent.press(screen.getByTestId("sheet-outside"));
    expect(pendingConfirms()).toHaveLength(0);
    expect(screen.queryByTestId("playlist-form-title")).toBeNull();

    await choose("edit");
    await fireEvent.press(await screen.findByTestId("playlist-form-audience"));
    await fireEvent.press(await screen.findByTestId("playlist-form-audience-public"));
    await fireEvent.press(screen.getAllByTestId("sheet-outside").at(-1)!);
    await answerNextConfirm(true);
    expect(screen.queryByTestId("playlist-form-title")).toBeNull();
  });

  it("deletes it once that is confirmed, and offers neither on someone else's", async () => {
    const deletePlaylist = jest.fn(async () => ({}));
    playlist(video.PlaylistKind.CUSTOM, true, common.Visibility.PRIVATE, { deletePlaylist });
    await show();
    await choose("delete");
    await answerNextConfirm(true);
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith("/watch/library"));
    expect(deletePlaylist).toHaveBeenCalledWith({ playlistId: "pl1" });
    screen.unmount();
    playlist(video.PlaylistKind.CUSTOM, false);
    await show();
    expect(screen.queryByTestId("playlist-menu")).toBeNull();
  });
});
