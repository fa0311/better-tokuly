import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, video } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { EditChannelScreen, NewChannelScreen } from "../channel-form";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({
    sessionId: "s1",
    userId: "u1",
    api: jest.requireMock("#/lib/api").api(),
  }),
  isActive: () => true,
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
  usePreventRemove: jest.fn(),
}));
jest.mock("react-native-vision-camera", () => ({}));

const mine = (viewer = { isDefault: false }) =>
  create(video.ChannelSchema, {
    summary: { id: "c1", name: "Games", handle: "games" },
    description: "about",
    links: [{ title: "Site", url: "https://example.com/" }],
    viewer,
  });

function server({ channels = [mine()], maxChannels = 5, taken = "" } = {}) {
  const calls: [string, Record<string, unknown>][] = [];
  const record =
    (name: string, answer: unknown = {}) =>
    async (request: Record<string, unknown>) => {
      calls.push([name, JSON.parse(JSON.stringify(request))]);
      return answer;
    };
  const service = {
    listMyChannels: async () =>
      create(video.ListMyChannelsResponseSchema, { channels, maxChannels }),
    listChannelVideos: async () => ({
      videos: [
        { shortId: "v1", title: "Public one", visibility: common.Visibility.PUBLIC },
        { shortId: "v2", title: "Private one", visibility: common.Visibility.PRIVATE },
      ],
    }),
    checkChannelHandle: async ({ handle }: { handle: string }) =>
      handle === taken
        ? { available: false, reason: "HANDLE_TAKEN" }
        : { available: true, reason: "" },
    createChannel: async (request: Record<string, unknown>) => {
      calls.push(["create", request]);
      if (request.name === "refused") throw new ConnectError("no", Code.Unavailable);
      if (request.name === "gone")
        throw new ConnectError("no", Code.AlreadyExists, { "x-tokuly-error": "HANDLE_TAKEN" });
      return { channel: mine() };
    },
    updateChannel: record("update"),
    setDefaultChannel: record("default"),
    deleteChannel: record("delete"),
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  return calls;
}

const show = (children: ReactNode) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {children}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
const press = async (id: string) => {
  const target = await screen.findByTestId(id);
  await act(() => fireEvent.press(target));
};
const type = async (id: string, text: string) => {
  const field = await screen.findByTestId(id);
  await act(() => fireEvent.changeText(field, text));
};
const ready = () =>
  waitFor(() =>
    expect(screen.getByTestId("channel-save").props.accessibilityState?.disabled).toBeFalsy(),
  );

afterEach(() => jest.clearAllMocks());

it("creates a channel with a free handle and goes back to where it was asked for", async () => {
  const calls = server({ channels: [], taken: "cozy" });
  await show(<NewChannelScreen />);
  await type("channel-name", " Cozy ");
  await type("channel-handle", "Cozy!");
  expect(screen.getByTestId("channel-handle").props.value).toBe("cozy");
  await waitFor(() => expect(screen.getByText("このハンドルはもう使われているよ")).toBeTruthy());
  await type("channel-handle", "cozy_club");
  await ready();
  await press("channel-save");
  await waitFor(() => expect(router.back).toHaveBeenCalled());
  expect(calls).toEqual([
    ["create", expect.objectContaining({ name: "Cozy", handle: "cozy_club", links: [] })],
  ]);
});

it("keeps the form when creating fails", async () => {
  server({ channels: [] });
  await show(<NewChannelScreen />);
  await type("channel-name", "refused");
  await type("channel-handle", "cozy_club");
  await ready();
  await press("channel-save");
  expect(screen.getByTestId("channel-name").props.value).toBe("refused");
  expect(router.back).not.toHaveBeenCalled();
});

it("says a handle taken meanwhile under its field, with what was typed still there", async () => {
  const calls = server({ channels: [] });
  await show(<NewChannelScreen />);
  await type("channel-name", "gone");
  await type("channel-handle", "cozy_club");
  await ready();
  await press("channel-save");
  expect(await screen.findByText("このハンドルはもう使われているよ")).toBeTruthy();
  expect(screen.getByTestId("channel-handle").props.value).toBe("cozy_club");
  expect(router.back).not.toHaveBeenCalled();
  await type("channel-name", "Cozy");
  await type("channel-handle", "cozy_two");
  await ready();
  await press("channel-save");
  await waitFor(() => expect(router.back).toHaveBeenCalled());
  expect(calls).toHaveLength(2);
});

it("says when there is no room for another", async () => {
  server({ maxChannels: 1 });
  await show(<NewChannelScreen />);
  expect(await screen.findByTestId("channel-limit")).toBeTruthy();
});

it("sends only what was changed, and no half-filled link", async () => {
  const calls = server();
  await show(<EditChannelScreen channelId="games" />);
  await press("channel-link-add");
  await type("channel-link-url-1", "example.org");
  await press("channel-save");
  // The name is missing and the address has no scheme.
  expect(screen.getAllByText(/http\(s\)/)).toHaveLength(2);
  expect(calls).toEqual([]);
  await type("channel-link-title-1", "Site");
  await type("channel-link-url-1", "https://example.org");
  expect(screen.queryByText(/http\(s\)/)).toBeNull();
  await press("channel-link-remove-1");
  await type("channel-description", "new words");
  await ready();
  await press("channel-save");
  await waitFor(() =>
    expect(calls).toEqual([["update", { channelId: "c1", description: "new words" }]]),
  );
});

it("features a public video, and becomes the main channel", async () => {
  const calls = server();
  await show(<EditChannelScreen channelId="c1" />);
  await press("channel-make-default");
  await waitFor(() => expect(calls).toEqual([["default", { channelId: "c1" }]]));
  await press("channel-trailer");
  expect(await screen.findByTestId("channel-trailer-v1")).toBeTruthy();
  expect(screen.queryByTestId("channel-trailer-v2")).toBeNull();
});

it("is deleted only once its handle was typed", async () => {
  const calls = server();
  await show(<EditChannelScreen channelId="c1" />);
  await press("channel-delete");
  await press("channel-delete-confirm-ok");
  expect(calls).toEqual([]);
  await type("channel-delete-handle", "@Games");
  await press("channel-delete-confirm-ok");
  await waitFor(() => expect(calls).toEqual([["delete", { channelId: "c1" }]]));
  await waitFor(() => expect(router.back).toHaveBeenCalled());
});
