import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, notes } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { ChannelNewScreen } from "../channels-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  useFocusEffect: () => {},
}));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ subscribe: () => ({ release: () => {} }), start: () => {} }),
}));

const channel = create(notes.NoteChannelSchema, {
  id: "ch1",
  name: "放課後ゲーム部",
  description: "ゲームの話",
  followerCount: 3n,
  noteCount: 2n,
  owner: { id: "u2", handle: "leader", displayName: "リーダー" },
});

function server() {
  const calls = { follow: [] as boolean[], create: [] as unknown[] };
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listChannels: async ({ query }: { query: string }) => ({
        channels: query === "ゲーム" ? [channel] : [],
        page: { nextCursor: "" },
      }),
      getChannel: async () => ({ channel }),
      followChannel: async () => {
        calls.follow.push(true);
        return { channel: create(notes.NoteChannelSchema, { ...channel, following: true }) };
      },
      unfollowChannel: async () => ({}),
      getChannelTimeline: async () => ({ entries: [], pinnedNotes: [], page: { nextCursor: "" } }),
      createChannel: async (request: unknown) => {
        calls.create.push(request);
        return { channel };
      },
    }),
  } as never);
  return calls;
}

async function show(children: React.ReactElement) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("creating a note channel", () => {
  it("creates a channel", async () => {
    const calls = server();
    await show(<ChannelNewScreen />);
    fireEvent.changeText(await screen.findByTestId("channel-form-name"), "放課後ゲーム部");
    fireEvent.changeText(screen.getByTestId("channel-form-description"), "ゲームの話");
    fireEvent.press(screen.getByTestId("channel-color-#4d9dff"));
    await waitFor(() =>
      expect(screen.getByTestId("channel-form-create").props.accessibilityState.disabled).toBe(
        false,
      ),
    );
    fireEvent.press(screen.getByTestId("channel-form-create"));
    await waitFor(() => expect(calls.create).toHaveLength(1));
    expect(calls.create[0]).toMatchObject({
      name: "放課後ゲーム部",
      description: "ゲームの話",
      color: "#4d9dff",
    });
    expect(jest.mocked(router.replace)).toHaveBeenCalledWith("/notes/channels/ch1");
  });
});
