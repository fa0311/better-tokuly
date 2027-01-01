import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, video } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { openSaveSheet, SaveSheetHost } from "../save-sheet";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: jest.fn(() => true),
}));

it("starts a playlist with the video in it, private until another audience is chosen", async () => {
  const createPlaylist = jest.fn(async (request: { title: string }) => ({
    playlist: create(video.PlaylistSchema, { id: "pl1", title: request.title }),
  }));
  const services = {
    createPlaylist,
    listMyPlaylists: async () => ({ playlists: [] }),
    listMyChannels: async () => ({
      channels: [{ summary: { id: "c1", name: "ゆうきch" } }],
    }),
  };
  const object = { service: () => services };
  jest.mocked(api).mockReturnValue(object as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: object as never });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <SaveSheetHost />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await act(() => openSaveSheet(create(video.VideoSummarySchema, { id: "v1", title: "文化祭" })));

  await fireEvent.press(await screen.findByTestId("save-new"));
  await fireEvent.changeText(await screen.findByTestId("playlist-form-title"), " ぶんかさい ");
  // What the web asks here, and no more: the rest is the playlist's own page's.
  expect(screen.queryByTestId("playlist-form-description")).toBeNull();
  expect(screen.queryByTestId("playlist-form-channel")).toBeNull();
  await fireEvent.press(screen.getByTestId("playlist-form-save"));
  await waitFor(() =>
    expect(createPlaylist).toHaveBeenLastCalledWith(
      expect.objectContaining({
        title: "ぶんかさい",
        videoId: "v1",
        visibility: common.Visibility.PRIVATE,
      }),
    ),
  );
  // The list is there again, for another.
  await waitFor(() => expect(screen.queryByTestId("playlist-form-title")).toBeNull());

  await fireEvent.press(screen.getByTestId("save-new"));
  await fireEvent.changeText(await screen.findByTestId("playlist-form-title"), "みんなの");
  await fireEvent.press(screen.getByTestId("playlist-form-audience"));
  await fireEvent.press(await screen.findByTestId("playlist-form-audience-public"));
  await fireEvent.press(screen.getByTestId("playlist-form-save"));
  await waitFor(() =>
    expect(createPlaylist).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "みんなの", visibility: common.Visibility.PUBLIC }),
    ),
  );
});
